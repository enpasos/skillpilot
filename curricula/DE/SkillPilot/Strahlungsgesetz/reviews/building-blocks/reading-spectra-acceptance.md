# Acceptance · Was ein Spektrum zeigt

| | |
|---|---|
| Block | Was ein Spektrum zeigt (`c014ef0b-2ce4-5ac4-93ef-3d8acc97418a`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:d21d1e812cae8c644b0806c48342db808e3a85796716f24905aef6eab9fe139a` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 was the approval: it assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. After that, passages in earlier blocks changed, which are prior knowledge here. The block, the reading of its level and both conversations stayed exactly as they were. Call 2 got the approval, the changed passages in both languages, the answer of the path reader about them and the block, and gave the verdict again. |
| Inputs of call 1 | `reading-spectra-path.md` `sha256:f95a2ae2a89c24f9fda73e765d1999e0c3aa7b775084cac6b3db5d7338953cb2`, `reading-spectra-level.md` `sha256:9abd3a0e8448b012b69967e483fcb31dc19a6228d4c04abc805bd6bb62b4587d`, `reading-spectra-chat-manual.json` `sha256:0b933ad65d9a7b1fade1bb1a004838f3ac201d3113d51e6b5dd70e813022c4df`, `reading-spectra-chat-autopilot.json` `sha256:1513644d2ac16a090b1c904364bc30abc5255ab5e7ef8840c2446ef27080613c` |
| Inputs of call 2 | `reading-spectra-path.md` `sha256:97091d68819ef2f8b1cd14f1d9faf3e8778f75d2da169f608c2c91e5e61f878f`, `reading-spectra-level.md` `sha256:9abd3a0e8448b012b69967e483fcb31dc19a6228d4c04abc805bd6bb62b4587d`, `reading-spectra-chat-manual.json` `sha256:0b933ad65d9a7b1fade1bb1a004838f3ac201d3113d51e6b5dd70e813022c4df`, `reading-spectra-chat-autopilot.json` `sha256:1513644d2ac16a090b1c904364bc30abc5255ab5e7ef8840c2446ef27080613c` |

The answers follow unedited.

## Call 1 · the approval

## 1. One idea

The block holds together. A spectrum is one curve $u_f(f,T)$. Goal 1 reads it, goal 2 shows why there is only one per temperature, goal 3 names its standard emitter, and goal 4 splits it into factors. The big question names only the first of these. The path can be walked with the prior knowledge: the second law is stated where it is needed.

Recomputed from the Planck and mode formulas:

- **1000 K:** $u_f$ is 7.72, 7.91 and 7.94 at 50, 55 and 60 THz. The peak is at 58.8 THz.
- **1400 K:** $u_f$ is 18.40 at 55 THz.
- **Hole:** $0.9^{50}=0.0052$, and the escaping share is 0.20 %.
- **Three factors:** $8\pi f^2\Delta f/c^3=2.82\cdot10^{16}$, $\bar n=1/13.0=0.0769$, and the energy is 79 µJ/m³.

All agree with the text.

## 2. Both editions

I found no physical error in the goal texts or cards, and no difference in meaning that changes learning or grading. "The accepted reason is" (`leaky-hole`) sounds narrower than "Als Begründung zählt", but the next sentence admits the second route.

## 3. Closing task

- **Table:** all seven heights match Planck's law at 1200 K.
- **Item 1:** 40 and 80 THz; 513 µJ/m³ and 102.6 µJ; 87 and 131 µJ/m³; $3.75$ and $2.33\cdot10^{15}$ photons/m³; 6.8 and 17.4 µJ/m³.
- **Item 2:** $0.65^{10}=0.0135$ and $0.65^{11}=0.0088$; 1.96 % escapes in c) and 25.0 % in d).
- **Item 3:** $\bar n=0.30$; $1.5\cdot10^{-11}$ J/m². Both mode numbers fit a band of about 1.19 THz.
- **Points:** they sum to 12. All four ceilings are 9.75.

| Performance (core step) | Best script lacking the core | Another valid method | Slip, later work correct |
|---|---|---|---|
| Area (`strip-areas`) | adds heights without width: **9.75** | mean height × 40 THz × volume: **12** | 112.6 µJ: **11.75** (11.5 if 0.5 is taken) |
| Temperature (`black-cup`) | no contradiction, or ovens connected: **9.75** | "absorbs = emits, else it would heat or cool by itself": **12** | writes 1200 K throughout: at least **11.5** |
| Hole (`leaky-hole`) | 99.7 % comes back, or returned share taken as emission: **9.75** | balance inside the oven, 3/4, with the 1/4 stated: **12** | 1/3 back, so 2/3 emitted: **11.5** |
| Factors (`flat-cavity`) | accepts $1.2\cdot10^{-11}$: **9.75** | rescales by 1.25, naming both equal factors: **12** | $1.5\cdot10^{-10}$: **11.5** |

Every script lacking a core stays below 10, and the declared ceilings hold. The energy-per-mode route in 3b also ends at 9.75 although its value is right. The task demands the three factors one by one, and the criterion says so explicitly.

## 4. Level

I could not check the exam problems. On the reading's own account, about 8 of the 12 points have a counterpart (skills A, C, F, G). D, E and H have none, and B only a loose one. For F and G the described overlap supports "comparable". For A it is weaker, because the exam part needs an integral. There "comparable" rests on the reader's judgement that the reverse step and strip selection make up for it. The closing task asks for more written justification, so I accept the overall verdict.

## 5. Chat path

| Phase | Without AutoPilot | With AutoPilot |
|---|---|---|
| Entry | correct goal, clear first task | same |
| Instruction | four goals saved after learner work; goal 2 after an unaided argument | four saved; goal 2 after a guided one |
| Pause, resumption | two goals kept; resumed at goal 3 | same |
| Closing task | complete, no solution, no help before hand-in | same |
| Score | 11.75, correct for the planned slip | 12, correct |
| Feedback | numbers right; one reversed sentence not mentioned | numbers right |
| Next step | chosen and opened | follow-up answered correctly (0.2502); next goal opened |

**Saved goals.** No save is clearly unearned. The weakest are goals 2 and 3 with AutoPilot (see Remarks).

**Wrong statements by the coach.** One task could not be solved (four modes with $\bar n=0.20$), and the coach admitted it.

**Practice against the indispensable performances.** No core step could be earned by repeating practised work:

- `strip-areas` still needs the energy-to-frequency limits and the volume.
- `black-cup` needs one cup to compare two unconnected ovens. Neither conversation did that.
- `leaky-hole` needs the loss ratio and the emitted share together. One conversation practised the ratio, the other the emission rule, on a piece of metal.
- `flat-cavity` was not anticipated.

## 6. Items of the readings

| Item (reading) | State | My judgement |
|---|---|---|
| Hole independent of oven without condition (path) | corrected | settled |
| 99.7 % script passes (path) | corrected | settled |
| Zero clause against slip rule in `flat-cavity` (path, level) | corrected | settled |
| No rule for the escaping share (path) | corrected, "This ratio is the same on every path" | settled |
| "Emits what it absorbs" not concluded (path) | corrected | settled |
| Card 2 lacks condition (path) | corrected | settled |
| Short contradiction in `black-cup` undecided (path) | corrected | settled |
| Wrong share need not come from the loss ratio (path) | left | accept: only a self-contradicting script profits |
| Energy per mode earns nothing (path, level) | left | accept: the task asks for three factors |
| Short form drops "than the oven" (level) | left | accept: "by itself" at equal temperature suffices |
| Filter in model 2d not said to reflect (level) | left | accept: not needed for grading |
| 2a contrasts materials only (level) | left | accept: the cup argument ignores shape |
| 3c argues from one snapshot (level) | left | accept: a counterexample is all that is asked |

## Remarks

- **listed** · Without AutoPilot, turn 7 · The coach posed nearly the claim of 2a: „Schwarze Wände strahlen viel stärker als Spiegel. Deshalb ist im schwarzen Ofen die Energiedichte bei 30 THz größer“. · Reason for the label: the practised answer connects the ovens, which earns nothing in 2a.
- **listed** · With AutoPilot, turn 9 · The contradiction at a body in an oven, with filter, was practised: „Ein blankes Metallstück hängt in einem Ofen“. · Reason for the label: the core of 2a also needs the comparison of two ovens through one cup.
- **listed** · Both conversations · Smaller steps were rehearsed (single frequency in 1c, 2c, 3a, 3c, 3d), for example „10 Moden“ with 2 photons for 3c. · Reason for the label: none is a core step.
- **listed** · With AutoPilot, turns 4–5 · Goal 2 was saved after the coach supplied the apparatus and three guiding questions: „Nimm genau diese zwei Öfen“. · Reason for the label: the learner built the chain and later passed 2a unaided.
- **listed** · With AutoPilot, turns 7–10 · The coach never stated the condition on the hole, said „Das stimmt sogar dann, wenn die Innenwände ziemlich blank sind“, and saved goal 3 without any comparison of hole and wall. · Reason for the label: the goal text carries the condition, and the learner handled 2d correctly.
- **listed** · Without AutoPilot, turn 19 · The learner wrote „dass die Wand viel weniger verschlucken muss als das Loch entkommen lässt“, which is reversed. The coach gave full marks and did not mention it. · Reason for the label: the next sentence and the calculation are right; even a 0.5 deduction leaves a pass.
- **listed** · Scoring `leaky-hole` · No rule covers a script that gives 3/4 from the inside balance but omits the returned share asked for by „Überlege zuerst, welcher Anteil“. · Reason for the label: 3/4 implies 1/4, so the equivalent-method rule leads a careful grader to full points.
- **note** · Without AutoPilot, turn 15 · „aus vier Moden, das zu deinem n̄ passt“ is impossible. · Reason for the label: it was noticed and withdrawn.
- **note** · Without AutoPilot, turns 20–21 · The learner linked 2d to cavity size, and the coach answered „Super, dass dir 2d und 3b jetzt klarer sind!“ · Reason for the label: the earlier feedback on 2d was correct.
- **note** · Big question · „Was verrät die Höhe einer Spektralkurve, und was erst ihre Fläche?“ covers only goal 1. · Reason for the label: the title covers the rest.
- **note** · Both conversations · The coach wrote mathematics in Unicode outside TeX. · Reason for the label: it stayed readable.

Verdict: approved

## Call 2 · one question on the changed prior knowledge

**No, the approval does not have to change.**

## 1. The changed passages

I was given only the English before and now texts. There is no German version, so **I could not compare the editions directly**. Each English change keeps its meaning. If the German matched the old English and is unchanged or was edited equivalently, the editions still agree.

- **Exponential function.** Only the label "$j/k$" is gone, and "two such fractions of a step" still refers to the fractions just treated. The argument holds: $w(E)$ never increases with $E$, so it is squeezed between its values at the neighbouring fractions, which both approach $(1/2)^{E/\varepsilon}$. Goal 4 uses only the result, the Boltzmann factor.
- **Speed distribution, weighting.** "Lie less densely" became "are packed less densely". States are uniformly dense in velocity space, while the particle density there falls as $e^{-mv^2/2k_BT}$. Shell count times this factor gives $p(v)\propto v^2e^{-mv^2/2k_BT}$. Goal 1's distinction between height as density and area as share still rests on this.
- **How it is built.** "To count" became "for this kind of counting". The peak follows from $2v-mv^3/k_BT=0$, so $v^2=2k_BT/m$. The comparison with the Sun agrees with this block: Planck's law has a factor $f^3$ and, at high frequency, a factor $e^{-hf/k_BT}$.

Nothing this block relies on is lost, and I see no new contradiction. None of the three passages works through the strip areas with volume, the cup comparison, the leaky hole or the flat cavity.

## 2. The answer about the path

It raises nothing against the approval. It finds the three earlier blocking points removed, and its ceilings of 9.75 match my subtraction.

Its two listed findings do not change the result:

- **Energy per mode in `flat-cavity`:** the approval already judged this. The task asks for the three factors one by one, and the rule is explicit.
- **Positive wording in `black-cup`:** the approval's remarks do not list this. I add it below as listed.

It also mentions "höchstens die Hälfte" and a generalisation to $q$. Those passages are not among the three shown to me, so I have not checked them.

## 3. Everything else

I see no reason to doubt it. I spot-checked these:

- The table value at 35 THz for 1200 K is 8.68, which agrees with 8.7.
- The sensor band is 40 to 80 THz, and the energy is 102.6 µJ.
- The returned shares in 2c and 2d are 1.96 % and 25.0 %.
- The flat cavity's $2.5\cdot10^9$ modes/m² fits the oven's $10^{15}$ modes/m³ for one polarization and a band of about 1.19 THz. The result is $1.5\cdot10^{-11}$ J/m².

On the practice question, goal 3 teaches both tools for 2d (loss ratio to share, and absorbed share to emitted share). It does not work through a hole that fails to be black. Goal 3 also shows a filtered contradiction on a body in an oven, but not one cup comparing two unconnected ovens. I therefore agree that neither core step is a mere repetition with new numbers.

I did not have the conversations or the level reading. I cannot verify what the approval says about them, and nothing shown to me casts doubt on it.

## Remarks

- **listed** · Scoring `black-cup` · "wenn als Grund dasteht, dass er sonst von selbst wärmer oder kälter würde" does not expressly cover "the cup stays at 1250 K, so it absorbs what it emits" · Reason for the label: constant temperature is the same reason stated positively, so the rule for equivalent methods leads a careful grader to accept it.
- **note** · Answer about the path · "**Yes, the earlier verdict has to change.**" stands beside "Verdict: confirmed" · Reason for the label: the body shows that the change is the removal of earlier blocking findings, so the substance is clear.

Verdict: approved
