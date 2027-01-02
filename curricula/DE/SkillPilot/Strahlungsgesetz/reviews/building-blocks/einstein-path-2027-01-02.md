# Reading of the path with the new idea comic · Einsteins Weg zum selben Gesetz

| | |
|---|---|
| Block | Einsteins Weg zum selben Gesetz (`a2600f1b-3e19-5d71-9b68-2b54c901574c`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:fbb48a42cfdcd249cb92c141c6c3e1f853a418b4f0979ed40dd0f1ee50f5cd18` |
| comicsSha256 | `sha256:e58f5461ef33d11c474397ee98b863e4a5b4f6f4a08122bea25bc1f7b6458668` |
| priorKnowledgeSha256 | `sha256:5492ff6e3251083f4306959126e311d05c07d95eefc14f78d3e059b5e415305a` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | An idea comic was added to the goal “Obtain Planck's law from the balance” (pull request #775: `p3-02-einstein-bilanz-und-laser`) and corrected before this reading. The rest of the block has not changed since the [reading of 31 December 2026](einstein-path.md). |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the grading packet B, packet A in both languages, the full prior knowledge, the other texts of the comic, its package entry, and its page as a picture in both languages (comicsSha256 `sha256:12870b49bf3d15d4339b6bfac1ab76715f4c23dc8a22f944634ffed3b25c68dc`). Call 2 got that answer, what was done with each finding, and everything except the prior knowledge as it was then (the comicsSha256 above). |

The pictures the reader confirmed, in `comics/p3-sonne-einstein-sehen/`:

| Picture | SHA-256 |
|---|---|
| `p3-02-einstein-bilanz-und-laser.de.png` | `sha256:4114d79fcdf969e5fe119888e1372c88a2c8855b47c56f7c039bd5ddc54ed8a5` |
| `p3-02-einstein-bilanz-und-laser.en.png` | `sha256:81c40ee3a6cfc003537c006c755360415b879ea46a0d20625a21bb9dac5b7bc4` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comic

## 1. Pilot's question

**Part 1.** In thermal radiation, stimulated/spontaneous = $Bu_f/A=\bar n=4$. So there are $4\cdot3000=12\,000$ stimulated emissions per second. Up equals down, so there are $3000+12\,000=15\,000$ absorptions per second.

**Part 2.** Amplification compares stimulated emission with absorption: $12\,000-15\,000=-3000$ per second, and $N_2/N_1=\bar n/(1+\bar n)=0.8<1$. The gas does not amplify. A bright beam is weakened.

The answer on the page agrees in both languages.

## 2. What you recomputed

| Place | What stands there | My value | Verdict |
|---|---|---|---|
| Panel 1, both | $B_{12}N_1u_f=AN_2$; $u_f=(A/B_{12})e^{-x}$; stays below $A/B_{12}$ | same | correct |
| Panel 2, both | stimulated emission gives the $-1$ and $8\pi hf^3/c^3$ | the prefactor comes from the classical limit | loose (note) |
| Panel 3, column 2 | $u_f=A/(B_{12}e^x-B_{21})$; $B_{12}=B_{21}$ | same, for one state per energy | correct |
| Panel 3, column 2 | $A/B=8\pi hf^3/c^3$ | same; unit J s/m³, as for $u_f$ | correct |
| Panel 3, column 2 | stimulated/spontaneous $=\bar n$ | $1/(e^x-1)$ | correct in equilibrium |
| Panel 3, column 3 | $Bu_f(N_2-N_1)$; "beam attenuates" | holds if spontaneous light in the beam is negligible | condition missing |
| Panel 3, column 3 | $\bar n=10$: 11 absorptions, 10 stimulated | 11 and 10 per spontaneous emission | correct ratio |
| German level diagram | one arrow up, two down; absorption 1 in; spontaneous 1 out; stimulated 1 in, 2 out | as labelled | correct |
| English level diagram | 4 upper and 5 lower atoms; two waves beside the spontaneous arrow | spontaneous emission gives one photon | misleading |
| English beam drawing | 3 excited and 6 ground-state atoms; beam grows more intense to the right | this gas must weaken the beam | wrong |
| Panel 4, both | $\bar n=4$, 3000/s, both bubbles | 12 000; 15 000; 4/5 | correct, marked as model data |
| Core idea, answer, printed-sheet prerequisites, both | formulas, limits, $e^x-1\approx x$, Boltzmann ratio, $\bar n$ | same | correct, apart from "bright" in the core idea |
| One sentence, alternative text, coach entry | summaries | consistent | no error |

## 3. The comic and the lesson

Panels 1 and 3 (columns 1 and 2) use what the learner has at this goal. The symbols, $x$, the balance and the hot and classical limits agree with lessons 1 and 2. "Same mode and phase" agrees with lesson 3.

Column 3, the laser question and part 2 of Pilot's question belong to goal 3, which comes next. This includes the beam balance, inversion, pumping and the $\bar n=10$ trap. The page states enough to follow them, so I count this as a note.

Lesson 3 says that equilibrium matter weakens a beam *provided* the beam is brighter than the light from an equally hot oven. A weaker beam can become brighter through the material's own glow. The page never says "bright" and never says that spontaneous emission is left out. Only the hidden answer and the question text beside the comic say "bright".

## 4. Both editions

The wording of boards, bubbles, texts and coach entry matches in substance. The drawings do not:

- Only the English page has a beam picture, and it shows the beam gaining strength.
- The German level diagram keeps the trigger photon clear of the spontaneous arrow. The English one does not.

The other differences (whiteboard or blackboard, posture, the English panel heading, the state labels) do not change the meaning.

## 5. The closing task

1. $Cu_f^2N_1=AN_2$ with $N_2/N_1=e^{-2x}$ gives $u_f=\sqrt{A/C}\,e^{-x}$. This is bounded, while Planck's $u_f$ is not.
2. a) $(\bar n/(1+\bar n))^2=(A/D)e^{-2x}$. The hot limit gives $D=A$, hence $\bar n=1/(e^x-1)$. b) Stimulated emission; without it only an exponential remains. c) 4500 down and 4500 up; $N_2/N_1=1/9$, so the upper share is 1/10.
3. a) $A/C=(8\pi hf^3/c^3)^2$, giving Planck's law. b) Equilibrium radiation does not depend on the wall material.
4. a) 0.46 %; never a gain. b) More than 80 %. c) A brighter beam brings more atoms down until gain equals loss.

The comic does not hand over any indispensable performance:

- **Balance:** it shows only the one-photon ceiling. The task needs $e^{-2x}$, the square root, and $(1+\bar n)^2$. Copying Pilot's linear method gives 3000 instead of 4500.
- **Mean photon number:** it does not set up the quadratic balance. It does state the cause of the $-1$, as the lesson also does, but that is only a 0.5-point step.
- **Prefactor:** it shows the comparison for $A/B$. The task needs $u_f=\sqrt{A/C}\,\bar n$ and then the square. Copying $A/C=8\pi hf^3/c^3$ earns nothing.
- **Amplification:** it has no mirror loss, no percentages, no 80 % and no steady state.

## 6. The path

The block can still be walked from the prior knowledge to the closing task. The comic is optional and helps with the derivation. It anticipates goal 3 without blocking it. Its column 3 and English drawings can leave wrong ideas, listed below.

## Findings

- **fix** · English, panel 3, column 3 drawing · The beam arrow runs from pale pink on the left to strong red on the right, through 3 excited and 6 ground-state atoms, above "→ beam attenuates!". It looks like amplification. · The beam should fade towards the right, or at least not grow stronger.
- **fix** · English, panel 3, level diagram · A red and a blue wave both start at the spontaneous arrow and point to the stimulated arrow. Spontaneous emission seems to emit two photons, or stimulated emission to receive two. · Show one outgoing photon for spontaneous emission, and set the single trigger photon clearly apart, as in the German drawing.
- **fix** · both, panel 3, column 3, and "Core idea" · "Im Gleichgewicht stets N₂ < N₁ … → Schwächung!" / "→ beam attenuates!" / "(net loss!)" · This holds for a bright beam, where spontaneous emission may be left out, as lesson 3 states. Add "bright beam" / "heller Strahl".
- **note** · both, panel 2 · "genau die Minus-Eins und den Vorfaktor" / "restore both the minus one and 8πhf³/c³" · Stimulated emission accounts for the $-1$; the prefactor comes from the classical limit, as panel 3 then shows.
- **note** · both, panel 3 and Pilot's question · Goal 3 content (beam, inversion, pumping) appears at goal 2.
- **note** · both, panel 3 · "one state per energy" is not written beside $B_{12}=B_{21}$. It is implied by $N_1/N_2=e^x$ and stated in panel 4.
- **note** · both, panel 3, column 3 · "11 absorptions … 10 stimulated" lacks "per spontaneous emission".
- **note** · both, panel 1 · "Wiensches Gesetz" / "Wien's law": only the temperature dependence is Wien's at this stage.
- **note** · German, panels 1–3 · The notebook is flat white with a ragged edge, the first bubble runs into the frame, the bubble type is small, and an unexplained second boy appears in panel 3.
- **note** · English, panel 1 and "In one sentence" · "hit a ceiling" and "cap radiation at Wien's law" are looser than "stay below a fixed value".

English edition: not equivalent
Verdict: not confirmed

## What was done after call 1

- **English panel 3, beam arrow:** it now starts strong on the left and fades to the right.
- **English panel 3, level diagram:** the incoming wave that triggers the stimulated emission no longer starts at the spontaneous arrow, and the photon of the spontaneous emission no longer ends at the stimulated arrow. A clear gap separates them.
- **Attenuation without condition, both editions:** the third column and the core idea now speak of a bright beam that fades.
- Note acted on: the damaged notebook in German panel 2 is redrawn.
- The other notes were left as they are. Panel 3 shows that the prefactor comes from the classical limit.

## Call 2 · after the corrections

## 1. The findings

| Finding from answer 1 | Status | What I see now |
|---|---|---|
| **fix**: English beam arrow grew stronger to the right | settled | It is strong on the left and fades to the right. The drawing has 3 excited and 6 ground-state atoms, so N₂ < N₁ and fading is right. |
| **fix**: English level diagram, waves running between the spontaneous and stimulated arrows | settled | Clear gaps separate them. Spontaneous emission now shows one outgoing photon. Stimulated emission shows one coming in and two going out. |
| **fix**: attenuation stated without condition | settled | Column 3 says "schwächt hellen Strahl" and "bright beam fades". The core idea says the same in both editions. This agrees with lesson 3. |
| Note acted on: German notebook in panel 2 | settled | The open notebook is clean, and I see no damage that hides anything. |

I find nothing new and wrong that the corrections brought in.

## 2. The whole page once more

**Recomputed**

- **Two processes only:** u_f = (A/B₁₂)e^(−x), which stays below A/B₁₂. This is correct.
- **Three processes:** dividing by N₂ gives B₁₂e^x u_f = A + B₂₁u_f, so u_f = A/(B₁₂e^x − B₂₁). Unbounded growth as e^x → 1 requires B₁₂ = B₂₁, given N₁/N₂ = e^x.
- **Classical limit:** A k_BT/(B hf) = 8πf²k_BT/c³ gives A/B = 8πhf³/c³.
- **n̄ = 10:** per spontaneous emission there are 10 stimulated emissions and 11 absorptions, and N₂/N₁ = 10/11.
- **Model data:** stimulated emissions 4 · 3000 = 12 000/s, absorptions 15 000/s, N₂/N₁ = 4/5. The answer on the page is right in both languages.

**Drawings.** Both level diagrams fit their labels. The atoms drawn on the levels are schematic and claim no populations. The English beam sketch fits "bright beam fades". In the strips I found no wrong letter and no hidden text.

**Comic and lesson.** The symbols, balance, limits, same mode and phase, inversion and pumping agree with lessons 1 to 3. The condition "one state per level" is built into N₁/N₂ = e^x and is written out in panel 4 and the core idea. Column 3 runs ahead into goal 3 but does not contradict it.

**Editions.** Boards, bubbles, side texts and coach entries carry the same meaning. The extra English panel heading, beam sketch and state labels change nothing. Neither do the different postures or the second boy in the German panel 3.

## 3. The path and the closing task

The block can still be walked. The comic is optional, and everything the closing task needs is still in the lessons and prior knowledge.

The task still proves what it should:

- **Balance:** the comic shows only the one-photon case. The task needs e^(−2x) and a square root.
- **Mean photon number:** the comic does not set up D n̄²N₁ = A(1+n̄)²N₂. Copying its linear relation gives 3000 in part 2c instead of 4500.
- **Prefactor:** the method of comparing with the classical limit is visible, as it is in the lesson. The task needs u_f = √(A/C) n̄, so A/C is the square of what the comic shows.
- **Amplification:** the comic gives the sign condition N₂ > N₁. It says nothing about the mirror loss, the 80 % threshold or why the beam levels off. N₂ > N₁ alone earns nothing in `net-count`.

The small items it does support, such as the cause of the −1 and the absence of gain in equilibrium, are already in the lessons.

## Findings

No blocking or fix findings are open. These notes remain:

- **note** · both, panel 2 bubble · "die Minus-Eins und den Vorfaktor" / "both the minus one and 8πhf³/c³" are credited to stimulated emission · The prefactor itself comes from the classical limit, as panel 3 shows.
- **note** · both, panel 3, column 3 and Pilot's question · Beam gain, inversion and pumping appear at goal 2 · The lesson develops them at goal 3.
- **note** · both, panel 3, column 2 · "B₁₂ = B₂₁ = B" has no "one state per level" beside it · Panel 4 states the condition.
- **note** · both, panel 3, column 3 · "10 + 1 = 11 Absorptionen" / "11 absorptions beat 10 stimulated" · These are counts per spontaneous emission.
- **note** · both, panel 3 and "Core idea" · "gleiche Mode & Takt" / "same mode & phase" · The lesson adds that this comes from quantum theory and not from the balance.
- **note** · both, panel 4 board · "das Gas verstärkt einen Strahl" / "this gas amplifies a beam" · The side text of Pilot's question says "bright beam", which is more precise.
- **note** · both, coach entry · the three transitions "erklären … Besetzungsinversion" / "explain … laser population inversion" · They explain why inversion is needed; pumping produces it.
- **note** · English, "In one sentence" · "cap radiation at Wien's law" · The German "ergäben ein gedeckeltes Wiensches Gesetz" is clearer.
- **note** · German, panels 1, 3 and 4 · The bubble type is small with tight lines, the first bubble runs slightly into the frame, and a second boy appears unexplained · These are cosmetic only.

English edition: equivalent
Verdict: confirmed
