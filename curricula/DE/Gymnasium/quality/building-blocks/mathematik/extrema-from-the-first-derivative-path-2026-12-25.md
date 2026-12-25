Verdict: confirmed
Edition: sha256:b64293b87a8c018b472db758ffa11dc32bbacfc4a166dcc50d146c458ff95282
Comics: sha256:239ca55d475c15d2bafdb3289a499588a16957d5633a2c2299f9318eecee3414
Prior knowledge: sha256:e796c96c0dd3d9014555c2ce2efd2fe116165777a0490cd40dbde36db42a3281

Scope: lessons, exercises, prior knowledge, closing task and rubric are word for word those confirmed on 23 December 2026; read again as a whole in German and English together with the new idea comic of goal 1 (page texts and 2K pictures in both languages) and its package entry (`math-e2-kurv-01-globale-extrema`).

Reviewed comic pictures:
- `e2-kurv-01-globale-extrema.de.png`: `sha256:1b150c2ca3d2bf9fe90751cd1593da5723edaee2aebcb3cb3079d67a506436e4`
- `e2-kurv-01-globale-extrema.en.png`: `sha256:115b877db07fd30890d3de127f642c5692f88fc10196f86f01911b68ed6520ce`

Path:
- Goal 1 (`350fc8b1`): sign of $f'$ on an interval for strict monotonicity, interior local extrema by sign change (with $x^3$ at $0$ as counterexample against a horizontal tangent alone), largest stock vs. fastest increase on $B(t) = 80 + 15t - t^2$ over $[0, 9]$ ($B'(0) = 15\text{ kg/h}$ vs. peak at $t = 7.5\text{ h}$); water-tank exercise $r(t) = 6t - 0.5t^2$ (fastest increase $18\text{ L/min}$ at $t = 6\text{ min}$ from $r'(t) = 6 - t$, largest volume at $t = 12\text{ min}$ on $[0, 14]$ and at the right endpoint $t = 10\text{ min}$ on $[0, 10]$) holds in DE and EN.
- Goal 2 (`2850e8f6`): local vs. global extrema of a polynomial on a closed interval by comparing interior zeros of $f'$ with both endpoints, invariance of the ordering under a shifted zero mark, and absence of a global maximum on the open interval $(4, 6)$ for the cart $s(t) = t^2 - 8t + 23$ ($s(1) = 16, s(4) = 7, s(6) = 11$); graphing-window exercise $f(x) = 2x^3 - 6x^2$ on $[-1, 4]$ ($H(0\mid 0)$, $T(2\mid -8)$, global maximum $f(4) = 32$, tied global minimum $-8$ at $x = -1$ and $x = 2$) holds in DE and EN.

Comic & package entry (checked anew in DE & EN):
- Worked example (`e2-kurv-01-globale-extrema`, goal `350fc8b1-ead0-4239-b28a-217cbd3bd1c3`): visualises goal 1's wool-stock parabola $B(t) = 80 + 15t - t^2$ ($B'(t) = 15 - 2t$) on $[0, 9]$ and on the shortened shift $[0, 6]$. Recomputed values: $B(0) = 80\text{ kg}$ with initial tangent slope $B'(0) = +15\text{ kg/h}$, $B(3) = 116\text{ kg}$, $B(6) = 134\text{ kg}$ ($B'(6) = 3 > 0$, no horizontal tangent), interior vertex $B(7.5) = 136.25\text{ kg}$ where $B'$ flips $+ \to -$, and $B(9) = 134\text{ kg}$. On the Panel 3 grid in both 2K PNGs, all plotted points $(0, 80)$, $(3, 116)$, $(6, 134)$, $(7.5, 136.25)$ and $(9, 134)$, the orange initial tangent arrow $+15\text{ kg/h}$, the horizontal tangent at $7.5\text{ h}$ and the rising endpoint at $6\text{ h}$ match the scale and symmetry about $t = 7.5$.
- Closing question & answer: reuses goal 2's track cart $s(t) = t^2 - 8t + 23$ ($s'(t) = 2t - 8$) on $[1, 6]$; $s'(t) = 0$ gives $t = 4\text{ s}$ with sign flip $- \to +$ for the interior local (and global) minimum $s(4) = 7\text{ cm}$, and comparing both endpoints $s(1) = 16\text{ cm}$ and $s(6) = 11\text{ cm}$ identifies the farthest-right position at the left endpoint $t = 1\text{ s}$ ($16\text{ cm}$).
- Hypotheses & equivalence: the summary box, page texts and `package.json` `sections[0]` explicitly scope the candidate rule (interior zeros of $f'$ plus both endpoints $f(a), f(b)$) to a polynomial on a closed interval $[a, b]$, avoiding false generalisations to open intervals or non-differentiable curves. German and English lessons, comic texts, 2K pictures (including decimal comma vs. decimal point) and `package.json` `sections[0]` sentences are mathematically and pedagogically equivalent.
- Closing task untouched: no number, cubic model, parameter recovery, endpoint tie or velocity-parabola argument of the ant film task (`A`–`D`) appears in the comic or package entry.

Closing task:
- A: goals `350fc8b1` and `2850e8f6`; $s'(t) = 3t^2 - 12 = 3(t + 2)(t - 2)$ gives right-left-right motion on $[-3, 5]$ and reversals at $2\text{ s}$ before and $2\text{ s}$ after the signal.
- B: goal `2850e8f6`; comparing candidates $c + 9, c + 16, c - 16, c + 65$ places the global maximum at the right endpoint $s(5) = c + 65 = 90$, recovering $s(0) = c = 25\text{ mm}$.
- C: goals `350fc8b1` and `2850e8f6`; removing $1\text{ s}$ ties $s(4) = c + 16$ with $s(-2) = c + 16$, so at least $2\text{ s}$ must be cut ($s(3) = c - 9 < c + 16$), leaving mark $41\text{ mm}$ at $t = -2$.
- D: goal `350fc8b1` with prior quadratic functions; $s'(t) = 3t^2 - 12$ on $[-3, 3]$ peaks at both endpoints $t = \pm 3$ with $15\text{ mm/s}$ rather than at the outermost mark ($t = -2$, where $s'(-2) = 0$).

Must fix: none.

Should improve:
- In the DE Panel 3 graph label `(3, 116)`, a comma separates the integer coordinates whereas German lessons use `(3|116)` (unambiguous because both coordinates are integers and all decimal numbers use German commas `7,5` and `136,25`).
- Translate the German goal-visualisation titles and descriptions in the English packet.
