# Reading of the path with the new idea comic · Warum exponentiell?

| | |
|---|---|
| Block | Warum exponentiell? (`40d08abe-e486-5b74-a4fa-b62bbe7a70fe`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:c4efa915e8035f81a389a39ff08feb5c8f06d7272928f64ed2fa991b43e9c3c0` |
| comicsSha256 | `sha256:f55597d056d2f3e2111c41a57a5ce1b581079f659207699f1fe123994f9ac05a` |
| priorKnowledgeSha256 | `sha256:0f91626b369ceadcab6c1e7493873f03c913855b8c198556e40a0a192a36034c` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | An idea comic was added to the goal “Infer the exponential function from equal fractions for equal steps” (pull request #763: `p1-02-grosser-speicher-exponentialgesetz`) and corrected before this reading. The rest of the block has not changed since the [reading of 31 December 2026](why-exponential-path.md). |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the grading packet B, packet A in both languages, the full prior knowledge, the other texts of the comic, its package entry, and its page as a picture in both languages (comicsSha256 `sha256:7bcce48b2e524317e00943aa5c789fcba8a1beedd185daba2cca71d02d23dc4e`). Call 2 got that answer, what was done with each finding, and everything except the prior knowledge as it was then (the comicsSha256 above). |

The pictures the reader confirmed, in `comics/p1-boltzmann-faktor/`:

| Picture | SHA-256 |
|---|---|
| `p1-02-grosser-speicher-exponentialgesetz.de.png` | `sha256:01520b90a85f50b54ec01990c7c83caea4f0908c1d5ac0fac6344fdec1ffab71` |
| `p1-02-grosser-speicher-exponentialgesetz.en.png` | `sha256:42a6d0a5e5c26dd2a4f0da0e4e3d190e8ac17b838a796c517d2a88f81ec4e458` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comic

## 1. Pilot’s question

- w(2ε) = w(ε)·w(ε) = 0.81² = 0.6561 ≈ 0.66.
- w(ε/2)² = w(ε) = 0.81. A fraction is not negative, so w(ε/2) = 0.90. This needs a reservoir that can give off half of ε, such as a gas.
- The rule and w(E) describe only the reservoir's ways. The small system does not enter, so an atom and a molecule see the same β = −ln 0.81/ε ≈ 0.21/ε.

The answer on the page agrees in both languages.

## 2. What you recomputed

| Place | What stands there | My value | Verdict |
|---|---|---|---|
| Panel 1, both | 6000 atoms, 2000 givers, 4000 takers, “Model Data” | 2000 + 4000 = 6000 | correct |
| Panel 1 EN, texts | 2000/4001 ≈ ½; 1999/4002 ≈ ½ | 0.4999; 0.4995 | correct |
| Panel 1 EN | total ≈ ¼, not 0 | 0.2497 | correct |
| Panel 1 DE | per step about ½, “gesamt etwa 1/4” | ¼ only after two steps | step count missing |
| Panel 3, both | w(a+b)=w(a)w(b) ⇒ e^(−βE), β>0; EN: unit 1/J | βE is dimensionless; β = ln 2/ε | correct for an ideal, monotonic reservoir |
| Panel 3 EN | w(ε), w(2ε), w(3ε) = ½, ¼, ⅛; w(ε/2) ≈ 0.71 | same; 0.707 | correct as an example |
| DE table, exponential | 1.00; 0.71; 0.50; 0.25; 0.125 | same | correct |
| DE table, line | 1.00; 0.75; 0.50; 0.00; −0.50 | 1 − E/(2ε) gives the same | correct |
| EN table | 0, ε, 2ε: 1.00/1.00, 0.50/0.50, 0.25/0.00 | same | correct |
| DE graph | axes, blue and red points, straight dashed line | to scale; blue point at ε/2 about 0.70 | correct; −0.50 lies below the axis range |
| EN graph | five blue points, dashed line crossing zero at 2ε | to scale | correct |
| EN drawing | one atom beside a cloud of particles | schematic | acceptable |
| Panel 4, answer | 0.81; 0.66; 0.90 | 0.6561; 0.9 | correct |
| Panel 3 text | line fails “from 2ε on” | 0.75² = 0.5625 ≠ 0.50 at ε/2 | wrong |
| Panel 3 bubble | fractions multiply because one giver hardly matters | small reservoir: (5/10)(1/5) = 1/10, they multiply too | wrong reason |

## 3. The comic and the lesson

Nothing goes beyond what the learner has at this place. w, β and the exponential form are the content of this goal; Ω, givers and takers come from goals 1 and 2.

There are four conflicts with the lesson:
- The bubble makes the reservoir's size the reason for multiplying. In the lesson, size is why each equal step leaves the **same** fraction, whatever happened before. The bubble also names only givers, while the lesson names givers and takers.
- The lesson introduces half steps with “A reservoir such as a gas can also give off smaller amounts”. The comic drops this right after a reservoir of atoms that can give off only whole portions. Its texts even say “half-portion”, although a portion is what is given as a whole.
- The German page ties the rule to a “gewöhnlicher Speicher” and never says “ideal”.
- A text says the straight line fails only from 2ε.

## 4. Both editions

The core formulas, numbers, Pilot's question, its answer and the coach entry agree. The differences that matter are:
- English has “Ideal Ordinary Heat Reservoir” and “Ideal Heat-Reservoir Check”. German has neither “ideal”.
- English shows first and second portion. German gives a total without saying after how many steps.
- The English core idea loses the step to “every other energy”.

The differences in layout and selection are listed as a note below.

## 5. The closing task

- **1a:** The ways are 14, 11, 5 in case A and 5, 11, 14 in case B, each divided by 30.
- **1b:** Both statements are false. Before the step there are at least 4 givers, after it at most 2 takers, so 4Ω₅ ≤ 2Ω₄. A gas has no upper energy limit.
- **2a, b:** The factor is m(m−1)/[(N−m+2)(N−m+1)], which gives 2/7 = (4/6)(3/7).
- **2c:** (3m+1)/(2m(m+1)) ≤ 0.01 gives m ≈ 150 and N ≈ 450.
- **2d:** The occupied share is 3/8, and P(top) = 0.36/1.96 = 0.18.
- **3:** w(3 zJ) = 0.42, w(1 zJ) = 0.75, w = 0.75^(E/zJ), β = 2.9·10²⁰ J⁻¹. The proposal fails because 0.875² = 0.77 ≠ 0.75.

**No indispensable performance is handed over.**
- The comic does no counting of small-reservoir states and no two-sided count of transitions.
- It quotes the 6000-atom comparison but derives no minimum size.
- For task 3 it shows the rule, whole steps, a square root and a straight line. It does not derive the formula for every energy in the picture, and it does not test a piecewise linear proposal with the rule. The lesson already practises more of this than the picture does.

## 6. The path

The block can still be walked from the prior knowledge to the closing task. The comic is optional, and its graph helps to set the exponential against a line. The faults below could leave wrong ideas about why the rule holds, for which reservoirs it holds, and where a line fails.

## Findings

- **fix** · DE and EN, panel 3 bubble · “Weil dem riesigen Speicher ein Geber weniger kaum auffällt, multiplizieren sich die Anteile” / “the fractions multiply” · Successive fractions multiply for any reservoir. Because a huge one hardly changes (one giver fewer, one taker more), equal steps keep the same fraction, hence w(a+b)=w(a)w(b).
- **fix** · DE and EN, panels 2–4, Pilot's question and answer · half steps without their condition; “halben Portion” / “half-portion” · Say that this needs a reservoir that can give off smaller amounts, such as a gas, and call ε/2 a half step.
- **fix** · DE, panel 3 and whole page · “(gewöhnlicher Speicher: …)”, with “ideal” nowhere · The rule needs an ideal heat reservoir. An ordinary small one violates it.
- **fix** · DE, panel 1 board · “(gesamt etwa 1/4, nicht 0)” · It should read “nach zwei Schritten zusammen etwa 1/4”.
- **fix** · DE and EN, panel 3 description · “eine Gerade ab 2ε versagt” / “a straight line fails from 2ε on” · The line already breaks the rule at ε/2 (0.75 instead of 0.71). At 2ε it merely reaches zero.
- **fix** · EN, core idea · “whole steps … and fractional steps …, squeezed monotonically between arbitrarily close fractions, all follow” · Every **other** energy is squeezed between fractions. Whole and fractional steps follow from the rule alone.
- **note** · DE/EN, panels 1 and 3 · Only EN shows 2000/4001 and 1999/4002 (although the DE description cites them), “in 1/J, property of reservoir” and the atom drawing. Only DE tabulates ε/2 and 3ε.
- **note** · EN, panel 3 · w(ε)=½, the graph and the table are not marked as an example (“Let w(ε)=½”).
- **note** · DE, panel 1 · “Das einzelne Atom” is never introduced as a separate small system and could be read as one of the 6000.
- **note** · DE, panel 1 board · “Speicherzustände” should be the lesson's “Möglichkeiten des Speichers”.
- **note** · DE and EN, panels 2 and 3 · “sofort” and “direkt” understate the steps needed. “Halbe Schritte” is narrower than “fractional steps”.
- **note** · DE, graph · The point at −0.50 lies outside the y-axis, which ends at −0.25.
- **note** · DE, table · “Energiekennwert E” should be “Energie E”.
- **note** · DE, panel 3 · There is an empty band at the top and a slight jog in the frame.
- **note** · EN, panel 4 · “Use product rule” should be “Use the product rule”.

English edition: not equivalent
Verdict: not confirmed

## What was done after call 1

- **Bubble in panel 3, both editions:** it now says that losing one giver barely alters such a huge reservoir, so that equal steps leave equal fractions, and that in a gas half steps do so too.
- **Half steps without their condition:** the board in panel 4, Pilot's question and the answer now speak of a large gas as the reservoir and of a half step, no longer of half a portion.
- **German panel 3, “gewöhnlicher Speicher”:** the panel has the heading “Idealer Wärmespeicher: gleicher Schritt, gleicher Anteil”, and the small line now begins with “idealer Wärmespeicher:”.
- **German panel 1, “gesamt etwa 1/4”:** now “nach zwei Schritten etwa 1/4, nicht 0”.
- **Description of panel 3, both editions:** the straight line now “breaks the product rule (at 2ε it gives 0 instead of 1/4)”.
- **English core idea:** the rule alone fixes whole and fractional steps, and every other energy is squeezed between arbitrarily close fractions.
- Notes acted on: “Example:” stands before w(ε) = 1/2 in English panel 3; the German table head is “Energie E”; the English board says “Use the product rule to find”; the jog in the frame of German panel 3 is gone and its empty band carries the heading.
- The other notes were left as they are. The two editions show a different choice of numbers from the same lesson; none contradicts the other. The point at −0.50 lies just below the last tick of the axis, where the line has to be.

## Call 2 · after the corrections

## 1. The findings

| Earlier finding | State | What I see now |
|---|---|---|
| **fix**: bubble, panel 3 | settled | Both editions now argue that a huge reservoir hardly changes, so equal steps leave equal fractions. The gas condition for half steps is correct. |
| **fix**: half steps without condition | settled | Panel 3 bubble, panel 4 board, Pilot's question and the answer name a gas. "Half-portion" is gone from what I was given. |
| **fix**: German "gewöhnlicher Speicher" | settled | The heading and the small line say "idealer Wärmespeicher". The inequalities and "monoton fallend" stand beside it. |
| **fix**: "gesamt etwa 1/4" | settled | Now "nach zwei Schritten etwa 1/4". (2000/4001)·(1999/4002) = 0.2497. |
| **fix**: line "fails from 2ε" | settled | "Breaks the product rule (at 2ε it gives 0 instead of 1/4)" is correct: the line gives 1 − 2ε/(2ε) = 0, the rule (1/2)² = 1/4. |
| **fix**: English core idea | settled | Whole and fractional steps follow from the rule with w > 0, and other energies are squeezed in. The squeeze no longer repeats "monotonically", but the condition stands earlier in the same text. |
| Notes: "Example:", "Energie E", "Use the product rule", frame and heading | settled | All are visible on the pages. |

I found nothing newly wrong in the corrections. I agree that the notes left open are only notes.

## 2. The whole page once more

**Numbers.**
- 2000/4001 = 0.4999 and 1999/4002 = 0.4995.
- For w(ε) = 1/2: w(2ε) = 1/4, w(3ε) = 1/8, w(ε/2) = 0.707.
- The line 1 − E/(2ε) gives 1, 0.75, 0.50, 0 and −0.50, as tabulated.
- Pilot's question: 0.81² = 0.6561 and √0.81 = 0.90.
- β = ln 2/ε in the example, and about 0.21/ε for 0.81.

**Drawings.** In both graphs the energy axis is to scale. The blue points sit at 1, about 0.70, 0.50, 0.25 and about 0.12, which fits the curve within drawing accuracy. The dashed line passes through (ε, 0.5) and (2ε, 0). The English inset table covers no data. The atom and particle cloud are clearly schematic. The speech-bubble tails point to the right speakers.

**Comic and lesson.** The product rule, its justification, the halves and roots, the squeeze argument and the independence from the small system agree with the lesson. The conditions for the exponential form stand in the same panel or text.

**Editions.** They select different details: English shows the two exact fractions, German shows more table rows. The claims, conditions, task and answer agree.

## 3. The path and the closing task

The block can still be walked. The comic is optional and needs nothing the learner lacks at this goal.

The closing task still proves what it should:
- **Counting and transitions (1a, 1b, 2a, 2c):** the comic does no counting with a molecule, no two-sided count of a two-portion process and no size estimate.
- **Product rule (3):** the rule, its justification and the outline of the derivation are already in the lesson.
- **Refuting the proposal (3d):** the closest help is the German table, with 0.71 against 0.75 at ε/2. A mere comparison with the exponential value earns nothing under the criterion. The learner must still test the proposal with the rule, here 0.875² = 0.766 ≠ 0.75.

No indispensable performance is handed over.

## Findings

- **note** · EN, core idea · "every other energy is squeezed between arbitrarily close fractions" · Adding "by monotonicity" would match the German "wegen der Monotonie".
- **note** · DE, description of panel 1 · It cites "2000/4001" and "1999/4002", which the German picture does not show. · The values are correct; the picture gives only "etwa 1/2".
- **note** · DE, panel 1 · "Das einzelne Atom" is not introduced as a separate small system. · "Ein Atom am Speicher" would be clearer, as in the English heading.
- **note** · DE, panel 1 board · "Speicherzustände" · The lesson says "Möglichkeiten des Speichers".
- **note** · DE and EN, panel 3 bubble · Only "ein Geber weniger" / "Losing one giver" is named. · The lesson also mentions the one additional taker.
- **note** · DE, panels 2 and 3 · "sofort", "direkt" · The conclusion takes the intermediate steps through fractions and monotonicity.
- **note** · DE, graph in panel 3 · The point at −0.50 lies below the end of the vertical axis at −0.25. · Extending the axis to −0.50 would be cleaner.

English edition: equivalent
Verdict: confirmed
