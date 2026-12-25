Verdict: confirmed
Edition: sha256:802d65d0267f23a2c47fa3269c09d7a8436991306a779be0bff26c1319bb0e6c
Comics: sha256:7982dd4da44ef69418eee772a9e1d2f603d6651e141539c379f621511d81bd94
Prior knowledge: sha256:92d5e1193d7d3b9c7c37f290f3e78e279f6150b88d2738d118149ba8a74bb659

Scope: lesson, exercise, cards, prior knowledge, closing task and rubric are word for word those confirmed on 23 December 2026; read again as a whole in German and English together with the new idea comic of goal 1 (page texts and 2K pictures in both languages) and its package entry (`math-e2-kurv-02-zweite-ableitung`).

Reviewed comic pictures:
- `e2-kurv-02-zweite-ableitung.de.png`: `sha256:94fd46f4d117fc1e1d0ee9e542f9f8c3453d3551e82410666e6a267eed3a93b8`
- `e2-kurv-02-zweite-ableitung.en.png`: `sha256:c2d39527fa41f984dcdf7fa331ab39b7aa79488272abe19e2028c25aa490e62b`

Path:
- Goal 1 (`d2b8f4e7`): necessary condition $f'(x_0) = 0$ for interior polynomial extrema, justification of $f''(x_0) > 0$ (local minimum) and $f''(x_0) < 0$ (local maximum) by reading $f''(x_0)$ as the slope of the graph of $f'$ at its zero, coefficient recovery ($3x^2 + bx + 81$ at $x = 5 \implies b = -30$), and the inconclusive case $f''(x_0) = 0$ settled by the sign change of $f'$ ($f'(x) = -8x^3$); worked cubic $f(x) = x^3 - 3x^2 - 9x + 12$ ($H(-1\mid 17)$, $T(3\mid -15)$), exercise on $p(x) = 2 - x^6$ (local maximum $(0\mid 2)$) vs. $q(x) = 2x^5 - 1$ (no extremum at $0$) and all three flashcards hold in DE and EN.

Comic & package entry (checked anew in DE & EN):
- Worked example (`e2-kurv-02-zweite-ableitung`, goal `d2b8f4e7-2418-412b-881f-917f04d26fca`): visualises goal 1's cubic $f(x) = x^3 - 3x^2 - 9x + 12$ stacked directly above its derivative parabola $f'(x) = 3x^2 - 6x - 9 = 3(x - 3)(x + 1)$ with $f''(x) = 6x - 6$. Recomputed points: horizontal tangents at $(-1, 17)$ and $(3, -15)$, $y$-intercept $(0, 12)$, derivative zeros at $x = -1$ (orange tangent arrow of slope $f''(-1) = -12 < 0$, $f'$ falling $+ \to -$ for the maximum) and $x = 3$ (teal tangent arrow of slope $f''(3) = +12 > 0$, $f'$ rising $- \to +$ for the minimum), and derivative vertex $(1, -12)$. In Panel 3 of both 2K PNGs, the $x$-axes of $f$ and $f'$ align vertically at $x = -1$ and $x = 3$, all three real zeros of $f$ lie in their true intervals $(-\infty, -2)$, $(1, 2)$ and $(4, \infty)$, and the summary box explicitly marks $f''(x_0) = 0$ as open.
- Closing question & answer: for $g(x) = x^3 - 6x^2 + 9x + 2$ with $g'(x) = 3(x - 1)(x - 3)$ and $g''(x) = 6x - 12$, $g''(1) = -6 < 0$ gives local maximum $(1\mid 6)$ and $g''(3) = +6 > 0$ gives local minimum $(3\mid 2)$; for $h(x) = -2x^4$ ($h'(x) = -8x^3, h''(x) = -24x^2$), $h'(0) = h''(0) = 0$ leaves the $f''$ test open, and the direct sign check on $h'(x) = -8x^3$ ($+ \to -$) establishes local maximum $(0\mid 0)$.
- Hypotheses & equivalence: the prerequisite $f'(x_0) = 0$ at an interior point of a polynomial and the non-necessity of $f''(x_0) \ne 0$ (open case $f''(x_0) = 0$) are stated cleanly across the comic panels, page texts and `package.json` `sections[0]`, with no false converse. German and English editions are mathematically and pedagogically equivalent.
- Closing task untouched: no wedge-subtraction model, parameter setting $a = 17$, thickness $D(6) = 42$, faulty machine rule "$D''(x) < 0 \implies$ local minimum" at $x = 1, 2$ or factored slope $m(x) = (7 - x)^3(x + 1)$ at $x = 7$ appears in the comic or package entry.

Closing task:
- A: prior differentiation and goal `d2b8f4e7`; subtracting the wedge $5x + 8$ yields $D(x) = x^3/3 - 4x^2 + (a - 5)x + 42$, and $D'(6) = 36 - 48 + a - 5 = 0$ gives $a = 17$ and $D(6) = 42$ tenths of a millimetre.
- B: goal `d2b8f4e7`; $D'(6) = 0$ and $D''(6) = 4 > 0$ suffice alone because $D'$ rises through zero at $x = 6$, turning thickness slope from negative to positive.
- C: goal `d2b8f4e7`; refutes the device rule at $x = 1$ ($D''(1) = -6$ but $D'(1) = 5 \ne 0$, no extremum) and at $x = 2$ ($D'(2) = 0$ and $D''(2) = -4 < 0$, local maximum thickness rather than minimum).
- D: goal `d2b8f4e7` with prior sign-change reasoning (`350fc8b1`); $m(x) = (7 - x)^3(x + 1)$ has $m'(7) = 0$ (open under $f''$) and flips from $m > 0$ left of $7$ to $m < 0$ right of $7$ (local maximum thickness).

Must fix: none.

Should improve:
- Former wish on the unchanged block remains: add the prior requirement on quadratic equations so learners can find stationary candidates when $f'$ is not pre-factored.
- Translate the German goal-visualisation title and description in the English packet.
