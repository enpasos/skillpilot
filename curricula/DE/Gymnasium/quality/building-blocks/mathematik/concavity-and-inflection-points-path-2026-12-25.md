Verdict: confirmed
Edition: sha256:38c477106c78a8a5582e6fa505450302dbf477b990a820e5788cef407543ef42
Comics: sha256:ad14b509e19f4e10b19304e6c40c78f59d03479bc348899ba23177ab6c681c7e
Prior knowledge: sha256:1d30d1e6a70e89b1373b2ef65ee21e613ee1ac7405ba857f7580f48d1ba02c19

Scope: lessons, exercises, prior knowledge, closing task and rubric are word for word those confirmed on 23 December 2026; read again as a whole in German and English together with the new idea comic of goal 2 (page texts and 2K pictures in both languages) and its package entry (`math-e2-kurv-03-kruemmung-wendepunkt`).

Reviewed comic pictures:
- `e2-kurv-03-kruemmung-wendepunkt.de.png`: `sha256:f6b157593a1dc24319745e912e4d3910793ee9e17db53f5fff503c69c3f87fd7`
- `e2-kurv-03-kruemmung-wendepunkt.en.png`: `sha256:4618bd89f18783a10921aa11d498f14d4accf9528c593f96bee2edfdc64359f0`

Path:
- Goal 1 (`ad66009f`): concavity in the direction of increasing $x$ from the sign of $f''$ ($f'' > 0$ concave up / increasing slope, $f'' < 0$ concave down / decreasing slope), inflection point by sign change of $f''$ on $f(x) = x^3 + 12x^2 + 60x$ ($x = -4$, while at $x = -5$ $f''(-5) = -6 < 0$ and $f'(-5) = 15 > 0$ shows concave down while climbing); exercise $f''(x) = x^2(x - 2)$ on $(-1, 3)$ (concave down on $(-1, 0)$ and $(0, 2)$, concave up on $(2, 3)$, inflection only at $x = 2$) holds in DE and EN.
- Goal 2 (`b3604df4`): $f''$ as rate of change of slope, both coordinates and contextual meaning of an inflection point on the vase model $h(t) = 18 + 5t - t^3/3$ over $[-2, 2]$ ($W(0\mid 18)$, locally greatest rise rate $h'(0) = 5\text{ cm/min}$, continued rise to $t = 2$ with $h'(2) = 1\text{ cm/min}$), local vs. global steepness, and stationary point of inflection ($g(t) = 18 - t^3/3$); oven exercise $T(t) = -t^3 + 9t^2 + 2t + 15$ on $[0, 6]$ ($W(3\mid 75)$, fastest heating $29\,^\circ\mathrm{C}/\mathrm{min}$ at $t = 3\text{ min}$, hottest at $t = 6\text{ min}$, comparison with $y = x^3$ at the origin) holds in DE and EN.

Comic & package entry (checked anew in DE & EN):
- Worked example (`e2-kurv-03-kruemmung-wendepunkt`, goal `b3604df4-15a8-41c8-a8b0-50dadd698bd3`): visualises goal 2's waisted-vase filling curve $h(t) = 18 + 5t - \frac{1}{3}t^3$ on $[-2, 2]$ ($h'(t) = 5 - t^2 > 0$, $h''(t) = -2t$). Recomputed grid coordinates: $h(-2) = 10\frac{2}{3}$, $h(-1) = 13\frac{1}{3}$, $W(0\mid 18)$, $h(1) = 22\frac{2}{3}$, $h(2) = 25\frac{1}{3}$, and inflection tangent $y = 18 + 5t$ passing through $(-2, 8)$, $(-1, 13)$, $(0, 18)$, $(1, 23)$ and $(2, 28)$. On the Panel 3 grid in both 2K PNGs, the orange inflection tangent hits all five grid intersections cleanly, the blue S-curve lies above the tangent on the turquoise concave-up half ($t < 0, h'' > 0$) and below it on the orange concave-down half ($t > 0, h'' < 0$), and the summary box qualifies the extremal slope at an inflection point as local (`lokal maximal` / `lokal minimal`, `locally largest` / `locally smallest`) and notes the stationary case $f'(x_0) = 0$.
- Closing question & answer: for $f(x) = x^3 - 3x^2 + 4x$ with $f'(x) = 3x^2 - 6x + 4$ and $f''(x) = 6x - 6$, $f''(x) = 0$ gives $x = 1$ with $f'' < 0$ on $x < 1$ (concave down) and $f'' > 0$ on $x > 1$ (concave up); the $- \to +$ flip establishes inflection point $W(1\mid 2)$, where slope $f'(1) = 1 > 0$ is locally (and globally) smallest.
- Hypotheses & equivalence: local vs. global slope extrema at inflection points, sign change of $f''$ (rather than $f''(x_0) = 0$ alone) and stationary inflection points ($f'(x_0) = 0$) are stated accurately in both languages across comic panels, page texts and `package.json` `sections[0]`. German and English editions are mathematically and pedagogically equivalent.
- Closing task untouched: no rising-dough cubic, starting-height recovery from $52\text{ mm}$, $40\text{ mm}$ vs. $35\text{ mm}$ tin headroom check, linear subtraction $h(t) - kt$ with $k = 24$ or non-switching $3(t - 5)^2$ test appears in the comic or package entry.

Closing task:
- A: goal `b3604df4`; $h''(t) = 12 - 6t$ flips $+ \to -$ at $t = 2\text{ h}$, recovering $c = 12\text{ mm}$ from $h(2) = c + 40 = 52$ for $W(2\mid 52)$, where the dough rises fastest ($h'(2) = 24\text{ mm/h}$).
- B: goal `ad66009f` and prior monotonicity; $h'(t)$ decreases on $[2, 4]$ only to $h'(4) = 12 > 0$, so the dough keeps rising to $h(4) = 92\text{ mm}$ and needs $40\text{ mm} > 35\text{ mm}$ above the mark.
- C: goal `b3604df4`; subtracting $kt$ leaves $d''(t) = h''(t) = 12 - 6t$ (same concavity flip at $t = 2$) while $d'(2) = h'(2) - k = 0$ fixes $k = 24$ and displayed height $52 - 48 = 4\text{ mm}$.
- D: goal `ad66009f`; $3(t - 5)^2$ vanishes at $t = 5$ but stays positive on both sides (concave up on both sides, no inflection), and deciding whether height rises at $t = 5$ requires the missing sign of the first derivative (tangent slope) there.

Must fix: none.

Should improve:
- In Panel 4 of the EN PNG, Pilot's speech bubble shortens `"locally largest or smallest"` to `"largest or smallest"`, whereas the DE speech bubble (`"lokal am größten oder am kleinsten"`) and the EN comic page (`openQuestion` and `openQuestionAnswer`) include `"locally"` explicitly (for $f'(x) = 3(x - 1)^2 + 1$, $f'(1) = 1$ is both locally and globally smallest).
- DE page `summary` adds the parenthetical `(und die Tangente die Kurve durchquert)`, which EN `summary` omits while showing the crossing tangent in Panel 3 and `altText`.
- Translate the German goal-visualisation alt-texts in the English packet, and switch `W(3\mid75)` in the English oven exercise solution to `(3, 75)` to match `(0, 18)` in the lesson.
