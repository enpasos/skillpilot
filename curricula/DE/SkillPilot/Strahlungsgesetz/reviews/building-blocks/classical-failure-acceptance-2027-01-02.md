# Acceptance with the new idea comic · Faktor 2 · Energie in Portionen

| | |
|---|---|
| Block | Faktor 2 · Energie in Portionen (`10c78a0f-202a-516f-8b29-8e2b5a4d5b90`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:076e96663baec2dd07b181e982a46e7fce45d4ce5351c9cffb4e6bae06800046` |
| comicsSha256 | `sha256:c7e560661a3b59492b402c22fcdb25eee90c31019c77a6e6858b4a6e1b8ebaad` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | approved |
| Occasion | An idea comic was added to the goal “Compare the energy steps of a mode with the thermal energy” (pull request #772: `p2-03-uv-katastrophe-und-energieportionen`) and corrected before this reading. |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call got the current packets A and B in both languages, the prior knowledge, the new comic as a picture in both languages, its other texts and its package entry, the exact facts on what the coach gets, the [reading of the path with the comic](classical-failure-path-2027-01-02.md), the [level reading](classical-failure-level.md) and the [approval of 31 December 2026](classical-failure-acceptance.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `classical-failure-path-2027-01-02.md` `sha256:6ded8b3bfad50ca02e682ba1dac7069b289bae436b32a7ef564c1fcb2381904d`, `classical-failure-level.md` `sha256:9e59b62b9bc0f3a4647efea296e2dc01da3b9cccfd0703b9124d2698b646b9d9`, `classical-failure-acceptance.md` `sha256:ea68052c30384120906f99d90509582aa83e8f76e9c55bd32c4b120263af67c9` |

The reader’s answer follows unedited.

## Answer

## 1. One idea

The comic serves its goal. Panel 1 recalls the problem from goal 2, panel 2 asks which assumption fails, and panels 3 and 4 compare $hf$ with $k_BT$. The block still teaches one idea: equal energy per mode leads to a contradiction, and whole portions remove it.

My recomputation, with $k_BT/h = 20.84$ THz at 1000 K:

- **Ladders:** 1 THz gives $x=0.048$, about 21 steps per $k_BT$; 62.5 THz gives $x=3.00$ and $e^{-3}=0.050$; 208 THz gives $x=9.98$ and $e^{-10}=4.5\cdot10^{-5}$.
- **Chart:** classical $0.0129f^2$. The real curve is 3.1, 6.8, 5.1 and 4.7 at 20, 40, 100 and 105 THz. The peak is 7.9 at 58.8 THz, and the classical value at 100 THz is 129. The drawn curves fit.
- **Pilot's question:** $x_A=0.10$, $x_B=4.0$, $e^{-4}=0.018$. With the unrounded scale these are 0.096, 3.84 and 0.021.
- **Lesson:** 0.0129 at 1 THz; $4\cdot2=8$; red light $x=20.6$ to 23.0, about $9.7\cdot10^{18}$ modes per m³ and about $3\cdot10^9$ photons per m³. All hold.

I could not count the rungs of the dense ladder exactly; nothing I see contradicts its label.

## 2. Today's reading of the path

Its only **fix**, the chart box across Amina's face in the English panel 1, is settled: the box now starts just right of her profile, and title, labels and ticks are complete. I see no open item that is more than a note.

## 3. The closing task

- **1a:** $u_f=8\pi f^2k_BT/v^3$, factor $1.5^3=3.375$.
- **1b:** half lies above $1000\cdot0.5^{1/3}=794$ THz; doubling gives 8 times; the total diverges.
- **1c:** about 713 µJ/(m³ THz) at 430 THz and 300 K, so the room would glow.
- **2:** $x=0.240$ and 4.32; ratio 0.0133; 16.7 K.
- **3b:** $16e^{-10}=7.3\cdot10^{-4}$.

| Performance | What the comic and its answer give | What the core step still asks |
|---|---|---|
| classical-law | Electric and magnetic terms, $k_BT$, the empty-oven law, as in the lesson | Why the mode density changes in glass (shorter wavelength), applied to $v$. Without a reason, no points. |
| classical-disaster | Factor 8 per doubling, divergence, rising curve | Ranges from zero, growth as $F^3$, and the half-energy frequency solved backwards. The comic has none of the last. |
| judge-mode | $x$ and verdicts for two light modes from a rounded scale; a ratio $e^{-4}$ | $x$ from constants for two crystals at 300 K, and what **warming** does to diamond's vibrations. Warming appears nowhere in the comic. |
| steps-against-kt | Why a mode with a large portion is nearly always empty | The imagined world of equal portions $\varepsilon$, and why equal tiny means over infinitely many modes still diverge. Without that second half, no points. 3b's two bands do not appear. |

No core step can be earned by repeating practised work with other numbers. Pilot's question rehearses the opening moves of 2a and 2b, which lessons and conversations had already practised in similar form. Nothing indispensable is handed over.

## 4. Level and conversations

The level reading holds. The task and scoring are unchanged, and the comic is optional and adds neither a prerequisite nor a worked version of any demanding part.

Both conversations still describe the way through the block. By default the coach gets nothing of the comic. With the package it gets a title, a link and one sentence on the goal's own topic, and nothing about the closing task. No recorded conversation shows that case, so how such a coach behaves is untested.

## 5. Both editions

The two comics mean the same: same curves, numbers, ladders, question and answer. The small differences are listed below, and none changes an answer. Both fit their lessons. The English one sometimes says "quanta" or "quantization" where the course says "portions", but its title and panel 3 heading use "Portions".

## Remarks

- **note** · both, title · "Warum kein Ofen explodiert!" / "Why Ovens Don't Explode!"; classical theory predicts infinite energy and no equilibrium, not an explosion · a rhetorical hook.
- **note** · both, "In one sentence" · "ob sie klassisch ($x \ll 1$) oder eingefroren ($x \gg 1$) ist" leaves out "in between" · panel 3 shows the crossover.
- **note** · both, "In one sentence" · "sodass jede weitere Frequenzverdopplung achtmal so viel Energie brächte" also needs mode density $\propto f^2$ · true for the oven light meant here.
- **note** · both, panel 1 bubble · "selbst ein warmer Ofen" / "even a warm oven"; the lesson says even a cold one · weaker, not false.
- **note** · both, panel 1 chart · "Messung" / "Experiment" labels a curve calculated from Planck's law · it matches measurements.
- **note** · both, panels 3 and 4 · $x=1$ at 20.8 THz, then "x = 1,0" at 20 THz under "Modelldaten", although this is a rounding rather than invented data · the board declares the approximation.
- **note** · German, subtitle · "Portionen $E = h \cdot f$ bei $T$ = 1000 K" can suggest that the portion depends on $T$ · panel 3 makes clear that only the ratio does.
- **note** · German, panel 3 · "Eingefroren: Gewicht e⁻³" lacks the English "1-photon" · the line above refers to the first step.
- **note** · English, panel 4 board · "save up partial k_B T amounts" drops "the energy for a photon"; "which is frozen out?" drops "weitgehend" · the answer is the same.
- **note** · English, panel 3 and core idea · "energy quantization", "whole quanta" · wording against the course's "portion".
- **note** · both, core idea · "verdoppelte Oktaven" / "doubling octaves", and the curve is called "doppelt so breit" / "twice as wide" · it is the range that is wider, and an octave is already a doubling.
- **note** · both, panel 4 bubbles · "Ich teile jede Frequenz durch die 20-THz-Marke" gives the method before the learner tries · weaker as a self-check only.
- **note** · German, panel borders · some stretches are thicker than others · tiny blemish, nothing hidden.

Verdict: approved
