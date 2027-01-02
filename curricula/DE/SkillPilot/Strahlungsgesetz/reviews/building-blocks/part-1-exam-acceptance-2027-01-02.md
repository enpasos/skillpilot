# Acceptance with the new idea comic · Teil I verbinden

| | |
|---|---|
| Block | Teil I verbinden (`ac6db76c-2192-58c5-ba0b-fef096e0cb8a`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:cefd364a674019a91147cf08ab74f8abc2dbff68219b102423f405008eaf085f` |
| comicsSha256 | `sha256:d6ee2c06a98a117403794d69dd9a1b224e11fd29a5d1aaf8fda37f3d3b25738f` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | approved |
| Occasion | An idea comic was added to the goal “Build the speed distribution from geometry and the Boltzmann factor” (pull request #763: `p1-05-tempoverteilung-geometrie-boltzmann`) and corrected before this reading. |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call got the current packets A and B in both languages, the prior knowledge, the new comic as a picture in both languages, its other texts and its package entry, the exact facts on what the coach gets, the [reading of the path with the comic](part-1-exam-path-2027-01-02.md), the [level reading](part-1-exam-level.md) and the [approval of 31 December 2026](part-1-exam-acceptance.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `part-1-exam-path-2027-01-02.md` `sha256:4d0acf44a3d2fdad809c37319515622ddd625f4f958f91dd91d559039e4555a8`, `part-1-exam-level.md` `sha256:9a4af45d6d55d6d343fcb683fa9198245e2f0e9c2a32eed8dd36678cc7b73538`, `part-1-exam-acceptance.md` `sha256:35c31d6f1d594c6719eb062a9362c3118f5181956b0511b4f139ed0dcea4b94a` |

The reader’s answer follows unedited.

## Answer

## 1. One idea

Yes. The comic carries the one idea of goal 1: count the states in a thin velocity-space shell (∝ v²) and multiply by the Boltzmann factor. The peak value appears as a stated number one goal early, which does not add a second line of reasoning. The block still builds the product, finds its peak, then scales it.

My recomputation (m = 4.6·10⁻²⁶ kg, T = 300 K):

| Quantity | Value |
|---|---|
| m/(2k_BT) | 5.556·10⁻⁶ s²/m² |
| v_p | 424.3 m/s |
| 200 → 400 m/s | 4 · 0.513 = 2.05 |
| 400 → 800 m/s | 4 · 0.0695 = 0.278 |
| Curve height at 200, 400, 800 m/s, relative to peak | 0.48, 0.99, 0.28; the drawn graph fits |
| Pilot's question | 9 states ratio; p(3v₁)/p(v₁) = 9·e^(−8v₁²/v_p²) |

The ratio is below 1 for v₁ > 0.52 v_p, so "can contain far fewer" is correctly hedged. In the lesson beside it, 43 % below the peak (0.428), 353 m/s for argon and about 675 K for 530 m/s also check.

## 2. Today's reading of the path

The only **fix** was the German subtitle. It now reads "Die Maxwell-Boltzmann-Verteilung p(v)" on the page, so it is settled. No finding was labelled blocking.

I see no open finding that is more than a note. The closest case is the German Δv dimension mark, which does not sit across the shell wall. The drawing is schematic, and the formula and text say what Δv is.

## 3. The closing task

Results:
- **1:** p(z) = C z² e^(−Fz/k_BT); peak at 2k_BT/F = 1.97 mm; after heating 2.0·10⁻⁴ K, twice as wide, half as high; share 1 − 5e⁻² = 32.3 %; speed factor √2.
- **2:** 25 · 0.0173 = 0.43, so 2.3 in favour of the lower layer.
- **3:** 500 · 0.0080 = 3.99, about 4000 atoms; ΔS = −6.7·10⁻²³ J/K; equal numbers at 233 K.
- **4:** 4.14, 6.21 and 8.28·10⁻²¹ J.

The steps add to 20, and each ceiling without its core step is 16.75.

| Indispensable performance | What comic, question and answer give | What the core step still asks |
|---|---|---|
| Geometry × Boltzmann (`funnel-geometry`) | The pattern "state count × Boltzmann factor", with a spherical shell in velocity space | To see that places of equal height in a cone form a flat horizontal layer with radius ∝ z, so area ∝ z². Repeating the shell, or carrying over v², earns nothing. |
| Peak (`height-peak`) | The value 424 m/s and, in the core idea, √(2k_BT/m); no derivative | To differentiate z² e^(−Fz/k_BT), with a linear exponent, and find the zero. A carried-over speed formula earns nothing. |
| Scaling (`scaled-peak`) | Nothing on scaling | To find that z scales like T, show that the Boltzmann factor is unchanged, and conclude shape and width. |

So no core step can be earned by repeating practised work with other numbers. Pilot's question does rehearse the pattern of task 2 (ratio of geometry times ratio of Boltzmann factors). The lesson's band comparison already does this, and task 2 is not a core step: its factor 25 still needs the cone. The shell explanation of v² in 1f is also repeated from the lesson, and it is a small part step.

## 4. Level and conversations

The level reading still holds. The task, scoring and lessons are unchanged, and the comic brings none of the three core moves closer to recall.

Both conversations still describe the way through the block, since by default the coach gets nothing of a comic. With the optional package, the coach gets a title, a link and one sentence that agrees with goal 1, and nothing at the closing task. How a coach uses that entry has not been observed. I had only the approval's account of the two conversations, not their turns.

## 5. Both editions

They mean the same and fit their lesson editions: same conditions, numbers, question and answer, with *Tempo* and "speed" used consistently for p(v). The differences are a German-only subtitle, "T = 300 K" only in the English graph heading, and "starts flat" and v = |v⃗| only on the English board. None changes what a learner concludes.

## Remarks

- **note** · German, sphere drawing · the marks labelled "Δv" sit on the sphere below the cut face and look narrower than the shell wall · the drawing is schematic, and "≈ 4π v² · Δv" defines the thickness.
- **note** · both, panels 1 and 3 · "v_p ≈ 424 m/s" comes before goal 2, and the German page never says in words what v_p is · the value is right and marked at the peak, and no derivation is given away.
- **note** · German, panel 3 heading · "2. Maxwell-Boltzmann-Verteilung p(v)" has no "T = 300 K", unlike the English · temperature and mass stand in panel 1.
- **note** · both, panel 3 · "Zustandszahl wächst mit v²!" / "number of states grows as v²!" follows from the volume without saying that equal volumes hold equally many states · the lesson and the core idea say it.
- **note** · both, panel 3 bubble · "die Lichtmoden" / "modes of light" is not introduced · it is only an outlook.
- **note** · German, panel 4, Lena · "die quadratische Abhängigkeit der Kugelschale vom Tempo" should name the shell's volume or state count · the meaning is clear from panel 3.
- **note** · English, panel 4, Lena · "First I'll scale the shell's state count quadratically with speed" uses "scale", which goal 3 makes a technical term, loosely · wording only.
- **note** · both, description of panel 4 · "v_1 > 0 bei v_1 und v_2 = 3 v_1" / "v1 > 0 at v1 and v2 = 3 v1" is garbled · the question itself is clear.
- **note** · both, coach entry · shell volume "mal Boltzmann-Faktor ergibt p(v)" / "times Boltzmann factor gives p(v)" leaves out dividing by Δv · it is a one-line summary, and the lesson states that step.

Verdict: approved
