# Acceptance with the new idea comic · Was Wärme bewegt

| | |
|---|---|
| Block | Was Wärme bewegt (`017dd9b9-b2d6-5e0f-8bba-41c6e95fe8b2`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:bdc9e7d482e7539d3dd0f1bb902f91cf291eaf2e52f19cd6868d24d216636817` |
| comicsSha256 | `sha256:7334eb44e5157a5c016b3e360013ca19eecf79d19157abf589261a74269785d8` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | approved |
| Occasion | An idea comic was added to the goal “Assign $k_BT/2$ on average to each quadratic energy term” (pull request #763: `p1-04-thermische-bewegung-gleichverteilung`) and corrected before this reading. |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call got the current packets A and B in both languages, the prior knowledge, the new comic as a picture in both languages, its other texts and its package entry, the exact facts on what the coach gets, the [reading of the path with the comic](thermal-motion-path-2027-01-02.md), the [level reading](thermal-motion-level.md) and the [approval of 31 December 2026](thermal-motion-acceptance.md), which assessed both chats turn by turn. The two chats were not repeated. An earlier approval was withheld; the comic was corrected and the path read again before this call. |
| Inputs | `thermal-motion-path-2027-01-02.md` `sha256:43e7aa1b4e0606345688df28e4b5b26d9a369ba1b2d8fdc95a1aef3ac98e6239`, `thermal-motion-level.md` `sha256:cc53b8ac5043b591951afbe98035656bc163be936b2746601b7e389675782fa8`, `thermal-motion-acceptance.md` `sha256:e065d14d26df6467534c44342b003a70b3f9a1730a0ac8d5ae765225b24a01f5` |

The reader’s answer follows unedited.

## Answer

## 1. One idea

Yes. The comic says that an independent quadratic term averages $\tfrac12k_BT$, whatever its coefficient. It shows this for $m$ and for $D$, and the counts $\tfrac32k_BT$ and $k_BT$ follow from it. The block still runs from the width of the Boltzmann Gaussian to the mean energy.

**Comic, recomputed**
- With a quarter of the mass, $\sigma_x$ doubles and the peak of the normalised curve halves. The drawn peak ratio is about 1.9 to 2.0.
- The two curves should cross at $\pm0.68\,\sigma_x$ of the light particle, at about 0.79 of its peak height. The drawing agrees.
- $k_BT=4.14\cdot10^{-21}$ J. With $D=10^{-6}$ N/m, $\sigma=64.3$ nm. At $4D$, $\sigma=32$ nm, and the mean energy stays $2.07\cdot10^{-21}$ J.
- Both sets of velocity axes are right-handed.

**Lesson, recomputed:** $\sigma_x=300$ m/s at 300 K, 600 m/s at 1200 K, $T=599$ K from 424 m/s, and $\overline{x^2}=4.14\cdot10^{-15}$ m². All agree.

## 2. Today's reading of the path

All six **fix** findings are settled in what I see:

| Finding | What stands there now |
|---|---|
| English bracket "D" from wall to wall | No bracket |
| English inset with resting particles | Removed |
| Missing condition for the rule | Box beside Pilot's bubble, both pages |
| 64 nm without $D$ | $D$ is given on the pages and in the texts |
| "Vorfaktor" / "prefactors" | The texts say $m$ or $D$ cancels |
| German title | "gleiche mittlere Energie!" |

The range condition and "intervals of this quantity" in the core idea are also in place. None of the points left open is more than a note. No blocking finding was raised.

## 3. The closing task

**Results**
- Task 1: $T=48.0$ K; 300 to 700 m/s; $9.9\cdot10^{-22}$ J; $100\,e^{-3/2}=22$ atoms.
- Task 2: $T=290$ K.
- Task 3: $3.45\cdot10^{-21}$ J per system, 0.345 J in total; width factor $1/\sqrt2$.
- Each missing core leaves at most 7.75 points, below the pass mark of 8.

**What each core step still asks beyond the comic**

| Performance | The comic shows | The learner must still |
|---|---|---|
| Width and temperature (`gauss-reason`) | Gas at rest, $\sigma_x^2=k_BT/m$ | Put $v_x-500$ m/s into the Boltzmann factor and obtain a Gaussian peaked at 500 m/s |
| Derived mean energy (`dish-idea`) | One coordinate with $\tfrac12Dx^2$ | Turn the dish geometry into $\frac{G}{2R}(x^2+y^2)$, identify $G/R$ as the stiffness, treat two directions and add them to $k_BT$ |
| Counting (`count-terms`) | One atom with three velocities, one oscillator with two terms | Set up a coupled chain with three velocities and two extensions, and see that a common shift adds no term |

**Pilot's question and answer** (32 nm, unchanged energy) rehearse a scaling close to 3b: a coefficient changes, the width changes and the mean energy stays. This touches only small steps (`double-mass`, `same-energy`), which the lesson already prepares. The $3\cdot\tfrac12k_BT$ for 1c is also in the lesson.

The comic works through no shifted curve, no potential in two coordinates, no trap in the variable $s$ and no dependent extensions. So no core step can be earned by repeating practised work with other numbers. This holds even if the page is open during the task.

## 4. Level and conversations

The level reading still holds: **comparable**. Task, scoring and lessons are unchanged, and the comic adds no practice on any of the demands judged there as new or "above".

Both conversations still describe the way through for a coach without comics, which is the default. They are no evidence about a coach with the optional package. That coach gets only a title, a link and one sentence for the active goal. I find nothing in the package entry or the summary sentence that is wrong or that hands over a closing-task step.

## 5. Both editions

They mean the same. The conditions, formulas, data, questions and answers agree. "Teilchen" against "atom", the position of "T = 300 K", the axis label, the trap sketch and the room change nothing.

Each edition fits its lesson: "stufenlos"/"continuous", the trap example, the counts and "portions" match. The only difference in terms is noted below.

## Remarks

- **note** · both, panel 3 condition box · "gleich schmale Abschnitte enthalten gleich viele Zustände" / "equally narrow intervals hold equally many states" does not say intervals of what. · The lesson's paragraph on conditions uses the same short form, and the core idea names the quantity.
- **note** · both, panel 3 middle drawing · "Feder / Lichtfalle" / "Spring / Optical Trap" shows a mechanical spring and a laser beam on the same bead, and in German the bead sits slightly beside the focus. · It is a schematic analogy; the heading offers both, and the lesson says "as if by a very soft spring".
- **note** · both, panel 3 left and middle columns · "(1/2) m · (k_BT / m) = (1/2) k_BT" does not say that the mean square equals the variance because the mean is zero. · Panel 1 shows a gas at rest, and the lesson and core idea supply the step.
- **note** · both, core idea · "Weil sich $v_x$ stufenlos … ändert … folgt die Verteilung der Gaußkurve" / "velocities follow a Gaussian" does not name the Boltzmann factor as the reason, and the English says "velocities" where the values of $v_x$ are meant. · The formula beside it is the Boltzmann factor, and the summary sentence names it.
- **note** · comic against lesson · "Federhärte" / "stiffness" stands where the lesson says "Federkonstante" / "spring constant". · These are clear synonyms, and Pilot's question in German also uses "Federkonstante".
- **note** · German page, panel 4 · The tail of Noah's bubble ends at his arm. · The speaker is still unambiguous.
- **note** · panel 4 · The lettering in some bubbles is slightly smaller and tighter than in panel 1, mostly in Pilot's and in Noah's German one. · It is a tiny blemish and fully legible.

Verdict: approved
