# Reading of the path with the new idea comic · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`ac6db76c-2192-58c5-ba0b-fef096e0cb8a`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:cefd364a674019a91147cf08ab74f8abc2dbff68219b102423f405008eaf085f` |
| comicsSha256 | `sha256:d6ee2c06a98a117403794d69dd9a1b224e11fd29a5d1aaf8fda37f3d3b25738f` |
| priorKnowledgeSha256 | `sha256:1f01474a78d09f7bd8e079990701c792a60a9c4fa3e40a80c4e1c149372ded31` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | An idea comic was added to the goal “Build the speed distribution from geometry and the Boltzmann factor” (pull request #763: `p1-05-tempoverteilung-geometrie-boltzmann`) and corrected before this reading. The rest of the block has not changed since the [reading of 31 December 2026](part-1-exam-path.md). |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the grading packet B, packet A in both languages, the full prior knowledge, the other texts of the comic, its package entry, and its page as a picture in both languages (comicsSha256 `sha256:bffb62f9a5f7fc7694976c43e91ffda0a3e541358ed52ca9e0354d7f8d95da3a`). Call 2 got that answer, what was done with each finding, and everything except the prior knowledge as it was then (the comicsSha256 above). |

The pictures the reader confirmed, in `comics/p1-boltzmann-faktor/`:

| Picture | SHA-256 |
|---|---|
| `p1-05-tempoverteilung-geometrie-boltzmann.de.png` | `sha256:ea49e31443b9969af4f01ba28e85cbef2d25c8d8ba84b39ca42c84023b575f21` |
| `p1-05-tempoverteilung-geometrie-boltzmann.en.png` | `sha256:1436541fc7fdf0b363a7b4ca4cfa169c39c2fdc1776ab631dcb98eba88b42d4a` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comic

## 1. Pilot's question

1. At equal small width Δv, the shell volume 4πv²Δv gives (3v₁/v₁)² = **9** times as many states.
2. p(3v₁)/p(v₁) = 9·exp[−m(9v₁² − v₁²)/(2k_BT)] = **9·exp(−4mv₁²/(k_BT))**. Band 2 holds fewer particles if 4mv₁²/(k_BT) > ln 9, that is, if v₁ > 0.52 v_p. It holds far fewer if v₁ is well above this. For small v₁ it holds more, so "can" is the right word.

The answer on the page agrees in both languages.

## 2. What I recomputed

These hold for both editions unless stated otherwise.

| Place | What stands there | My value | Verdict |
|---|---|---|---|
| m/(2k_BT) (lesson values used by the comic) | 5.56·10⁻⁶ s²/m² | 5.556·10⁻⁶ | correct |
| Panels 1, 3; texts | v_p ≈ 424 m/s | 424.3 m/s | correct |
| Panel 3, 200→400 | ×4, ×0.51, about 2× | 4, 0.513, 2.05 | correct |
| Panel 3, 400→800 | ×0.28 | 4·0.0695 = 0.278 | correct |
| Panel 3, graph heights relative to peak at 200, 400, 800 | read from drawing: 0.49, 0.99, 0.28 | 0.48, 0.99, 0.28 | fits |
| Panel 3, peak position on axis | about 422–424 m/s | 424 | fits |
| Panel 3, example | (0, 0, 500 m/s), v = 500 m/s | 500 m/s | correct |
| Formula box | p = C v² e^(−mv²/2k_BT); leader lines to v² and exponential | same | correct |
| Shell | 4πv²Δv, Δv ≪ v | same | correct |
| Panel 1, v_x bell | symmetric, peak at 0, no scale | Gaussian | fine as a sketch |
| Panel 1, speed curve | starts at 0, peak at v_p, tail to about 2.4 v_p | v² e^(−v²/v_p²) | fits |
| Sphere drawing | three axes, v arrow reaching the shell, point on v_z axis | consistent | fine; German Δv marks, see findings |
| Question and answer | 9; ΔE = 8·½mv₁²; ln 9 | same | correct |
| Printed prerequisites | g·e^(−E/k_BT); 4πr² | same | correct |

## 3. The comic and the lesson

The idea, the order (components, velocity space, shell, Boltzmann factor), the numbers and the symbols match goal 1. The tools used are all known: the Gaussian for v_x, the rule for states of equal energy, the sphere surface and ln. The forward look to Part II matches the lesson.

There are three departures:
- The German subtitle calls p(v) a *Geschwindigkeitsverteilung*. The lessons separate Geschwindigkeit from Tempo. The preceding block uses "Geschwindigkeitsverteilung" for the bell curve peaked at zero, which is exactly the curve the comic contrasts with p(v).
- The peak value and formula come one goal early.
- "Moden" has not been introduced.

## 4. Both editions

Panels, numbers, conditions, question, answer, descriptive texts and coach entry carry the same meaning.

The differences are small:
- Only the German page has a subtitle, and only the German page names the Maxwell-Boltzmann distribution.
- The English panel 3 heading adds T = 300 K.
- The English panel 1 adds "starts flat" and v = |v⃗|.
- The German core idea says "dann" where the English says "this time".

## 5. The closing task

- **1a:** p(z) = C z² e^(−Fz/k_BT). z² comes from the layer area of the cone.
- **1b, c:** p′ = 0 gives z = 2k_BT/F = 1.97 mm ≈ 2.0 mm. There is little room at the tip.
- **1d, e:** T = 2.0·10⁻⁴ K, twice as wide, half as high. The share stays 32 % (check: 1 − 5e⁻² = 0.323).
- **1f:** In the tube p ∝ e^(−Fz/k_BT). The v² from velocity space is unchanged, and v_p grows by √2.
- **2:** 25·e^(−4.06) = 0.43, so the lower layer holds 2.3 times as many atoms.
- **3:** About 4000 atoms; ΔS = −6.7·10⁻²³ J/K, ratio 0.0080 per state; T = 233 K.
- **4:** k_BT = 4.1·10⁻²¹ J against (3/2)k_BT = 6.2·10⁻²¹ J. The surface atom has 2k_BT = 8.3·10⁻²¹ J.

**The comic does not hand over any indispensable performance.**
- *New distribution:* Pilot's question practises "geometry factor times Boltzmann ratio", the pattern of task 2. The decisive step, z² from the cone's horizontal layers, is absent. The rubric rejects both a z² copied from the speed distribution and a shell around the tip. Without `funnel-geometry` the ceiling is 16.75.
- *Peak:* The comic states the result for speed but differentiates nothing.
- *Scaling:* The comic does not do it.
- The v² explanation in 1f (0.5 P) is repeated from the lesson and comic, but it is not the core of its performance.

## 6. The path

The block can still be walked from the prior knowledge to the closing task. The comic is optional and mostly helps: the cut-open shell and the graph with true proportions support goal 1. It gives away goal 2's peak value, but not its derivation. Apart from the German subtitle, nothing on it should mislead.

## Findings

- **fix** · German, page subtitle · "Die Maxwell-Boltzmann-Geschwindigkeitsverteilung p(v)" names the speed distribution with the course's word for the other curve · it should read "Maxwell-Boltzmann-Tempoverteilung p(v)" or "Maxwell-Boltzmann-Verteilung p(v)".
- **note** · both, panels 1 and 3 and core idea · v_p ≈ 424 m/s and, in the core idea, √(2k_BT/m) appear at goal 1, while the lesson says the peak is determined in the next goal · mark them as a preview.
- **note** · German, panel 1 board · "Gesamttempo p(v)" is not a course term · "Tempo v".
- **note** · both, panel 3 bubble and core idea · "Lichtmoden" / "modes of light" is not introduced · "Schwingungsmuster des Lichts" / "vibration patterns of light".
- **note** · German, core idea · "…mit einer Kugelschale, dann die Moden des Lichts" is garbled · "diesmal die…".
- **note** · German, sphere drawing · the Δv dimension marks sit below the cut-away, not clearly across the shell wall, and look narrower than the wall at the top · place them across a cut face.
- **note** · both, panel 3 · the page goes from shell volume to number of states without saying that equal volumes hold equally many states (the core idea does say it) · add that half sentence.
- **note** · both, coach entry · "mal Boltzmann-Faktor p(v) = C · v² · …" / "times Boltzmann factor p(v) = …" can be read as if p(v) were the Boltzmann factor · put "ergibt" / "gives" before p(v).
- **note** · both, alternative text · "bei 300 K einen Gipfel bei 424 m/s" omits that this holds for the stated particle mass · add the mass.
- **note** · English page · the name "Maxwell-Boltzmann distribution" appears nowhere on the picture · add it to the panel 3 heading.

English edition: equivalent

Verdict: not confirmed

## What was done after call 1

- **German subtitle:** now “Die Maxwell-Boltzmann-Verteilung p(v)”.
- Notes acted on: the right graph on the German board in panel 1 is now titled “Tempo v”; the core idea says “diesmal die Moden (Schwingungsmuster) des Lichts” / “this time the modes (vibration patterns) of light”; the coach's entry has “ergibt” / “gives” before p(v); the alternative text names the mass of the particles; the heading of the right half of English panel 3 is now “2. Maxwell-Boltzmann Distribution (T = 300 K)”. The damaged open book in panel 2 is redrawn in both editions.
- The other notes were left as they are. The peak speed stands on the page as a number that the next goal derives. The core idea says that equal volumes hold equally many states.

## Call 2 · after the corrections

## 1. The findings

| Finding from answer 1 | Status | What I see now |
|---|---|---|
| **fix**: German subtitle used "Geschwindigkeitsverteilung" for p(v) | **settled** | "Die Maxwell-Boltzmann-Verteilung p(v)" matches the lesson. |
| note: "Gesamttempo" on the German board | settled | The graph title reads "Tempo v". |
| note: garbled sentence and unexplained "modes" in the core idea | settled there | "diesmal die Moden (Schwingungsmuster) des Lichts" / "this time the modes (vibration patterns) of light". The panel 3 bubbles are unchanged. |
| note: coach entry could read p(v) as the Boltzmann factor | settled | "ergibt" / "gives" removes that reading. Strictly, shell volume times Boltzmann factor gives p(v)·Δv up to a constant. As a one-line summary with C this is acceptable. |
| note: alternative text lacked the mass | settled | Both editions give 4.6·10⁻²⁶ kg with 300 K. |
| note: English page never named the distribution | settled | "2. Maxwell-Boltzmann Distribution (T = 300 K)". |
| Damaged book in panel 2 (listed under what was done) | settled | Both books look intact; I see no new damage. |

No correction introduced an error. The other notes were deliberately left.

## 2. The whole page once more

**Numbers** (m = 4.6·10⁻²⁶ kg, T = 300 K):
- m/(2k_BT) = 5.56·10⁻⁶ s²/m², and v_p = 424.3 m/s.
- From 200 to 400 m/s: 4 × 0.513 = 2.05.
- From 400 to 800 m/s: 4 × 0.0695 = 0.278.
- Pilot's question: the state ratio is 9, and p(3v₁)/p(v₁) = 9·exp(−4mv₁²/(k_BT)). This equals the printed 9·exp(−8mv₁²/(2k_BT)). The ratio is below 1 for v₁ > 0.52 v_p, so "can" is correct.

**Drawings:**
- In panel 3 the theoretical heights relative to the peak at 200, 400, 600, 800 and 1000 m/s are 0.48, 0.99, 0.74, 0.28 and 0.06. Both graphs agree within reading accuracy, and the peak dot sits at 424 m/s.
- The small curves in panel 1 are sound: a symmetric bell, and a speed curve starting at zero with a tail to about 2.4 v_p.
- In both sphere drawings the v arrow and the point (0, 0, 500 m/s) reach the same surface, consistently.
- The leader lines of the formula point to v² and to the exponential.

**Lesson:** The order of ideas (components, velocity space, shell, Boltzmann factor), the example particle, the three bands and the outlook to Part II agree with goal 1. The peak value appears one goal early, as a stated result without derivation. The "dünne Kugelschale" condition and Δv ≪ v₁ are present where needed.

**Editions:** Conditions, numbers, question and answer agree. The differences (a German subtitle only; "starts flat", v = |v⃗| and T = 300 K in the English heading only) change no meaning.

## 3. The path and the closing task

The block can still be walked. The comic is optional, uses the lesson's reasoning and gives a learner no wrong route.

I rechecked the closing task values:
- Most probable height: 1.97 mm.
- Share below it: 1 − 5e⁻² = 0.323.
- Layer ratio: 0.43, so 2.3 in favour of the lower layer.
- Atoms on the surface: about 4000.
- Balance temperature: 233 K.
- Mean energies: 6.2·10⁻²¹ J and 8.3·10⁻²¹ J.

The comic hands over no indispensable performance:
- **Geometry times Boltzmann:** it models the pattern, but not z² from the layers of a cone. A spherical shell or a borrowed v² earns nothing there.
- **Peak:** it states v_p but shows no differentiation, and the rubric rejects a borrowed speed formula.
- **Scaling:** it does not appear.

The shell explanation of v², used in 1f, is also in the lesson and is not the core of its performance. Each ceiling stays at 16.75, below the pass mark of 17.

## Findings

- **note** · both, panels 1 and 3, core idea · "v_p ≈ 424 m/s", and √(2k_BT/m) in the core idea, come before goal 2 derives them · could be marked as a preview.
- **note** · both, panel 3 · the step from "4π v² · Δv" to a state count growing as v² lacks its reason on the page (the core idea gives it) · "equal volumes hold equally many states".
- **note** · German, sphere drawing · the Δv dimension marks sit below the cut face · they would be clearer directly across the shell wall.
- **note** · German, panel 4, Lena · "die quadratische Abhängigkeit der Kugelschale vom Tempo" · it is the shell's volume or state count that depends quadratically, as the English says.
- **note** · German, panel 3 heading · no "T = 300 K", unlike the English; the value stands only in panel 1 · add it.
- **note** · both, panel 3 bubble · "Lichtmoden" / "modes of light" has no gloss there · "Schwingungsmuster des Lichts" / "vibration patterns of light".
- **note** · both, description of panel 4 · "v_1 > 0 bei v_1 und v_2 = 3 v_1" / "v1 > 0 at v1 and v2 = 3 v1" is garbled · "bands at v₁ > 0 and at v₂ = 3v₁".
- **note** · German, core idea · "Niveau-Regel" does not match the lesson's wording (I cannot tell whether an earlier block introduced it) · "Regel für Zustände gleicher Energie".

English edition: equivalent

Verdict: confirmed
