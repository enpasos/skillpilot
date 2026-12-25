Verdict: confirmed
Edition: sha256:71bc9b1a21152b0f59812dcb39e3551fe6e81f91955fbe081246960c092c6f89
Comics: sha256:1e4af71b57784815b69d7d59ef0e94d3d96920ec7ed3cb886eb3dabc1a8e83d0
Prior knowledge: sha256:ef7017d0ea4a6dd17c721b802b7e8e47cec94c8f9b45ae833bbc0c8aae8124f0

Scope: lessons, exercises, prior knowledge, closing task and rubric are word for word those confirmed on 23 December 2026; read again as a whole in German and English together with the new idea comic of goal 3 (page texts and 2K pictures in both languages) and its package entry (`math-e2-kurv-04-notwendig-hinreichend`).

Reviewed comic pictures:
- `e2-kurv-04-notwendig-hinreichend.de.png`: `sha256:9cfffdc8271ab6bdd5cf1805811b5137100ad7ccf857ff162954020262cb6d4a`
- `e2-kurv-04-notwendig-hinreichend.en.png`: `sha256:ae97e255194d9f552c9b459fd0f565c526644418e4ee4267e74d4c7ad13c54ef`

Path:
- Goal 1: auditing reasoning chains line by line for invalid converse inferences (`horizontal tangent -> local maximum`), refuting with $g(x)=2x^2+8x+11$ ($g'(-2)=0$, strict minimum at $x=-2$), shifting every slope by adding a linear term ($x^4\to x^4+3x$), and retaining valid steps; Mira's parallel-tangents exercise ($g(x)=x^5/5-x$ with $g'(\pm 3)=80$ and $g'(0)=-1$) and the perimeter/area counterexample ($5\times 5$ vs. $8\times 2$, perimeter $20$, areas $25$ and $16$) hold.
- Goal 2: constructing direct proofs ($u(x)=2x^3+9x$, $u'(x)=6x^2+9\ge 9>0$), exhaustive case distinctions on a parameter ($v(x)=x^3+cx$ at $0$ for $c>0$, $c<0$, $c=0$), and complete counterexamples ($w(x)=7x-x^2$ at $x=1$ with $w'(1)=5>0$, $w''(1)=-2<0$); parameter exercise on $m(x)=d-x^2$ ($d<0$, $d=0$, $d>0$ with local maximum at $x=\sqrt{d}$ iff $d>0$) and the even-square proof image hold.
- Goal 3: reading necessary and sufficient conditions at an interior point $x_0$ of a polynomial as if-then arrows ($f'(x_0)=0$ necessary for extremum, sufficient with $f''(x_0)\neq 0$, refuted alone by $4x^3+7$; $f''(x_0)=0$ necessary for inflection, refuted alone by $p(x)=3x^6+8x$ with $p''(x)=90x^4$; $f''(x_0)=0$ with $f'''(x_0)\neq 0$ sufficient via nonzero slope of $f''$, not necessary as shown by $q(x)=x^7+8x$ with $q''(x)=42x^5$ and $q'''(0)=0$), plus proving "if and only if" in both directions; exercise comparing $x^3$, $x^4$ and $x^5$ at $0$ holds.

Comic & package entry (checked anew in DE & EN):
- Worked example (`e2-kurv-04-notwendig-hinreichend`, goal `d5feba00-4336-4f26-8dba-0537a797eddb`): contrasts $g(x)=x^4$ ($g'(x)=4x^3$ changes $-\to +$ while $g''(x)=12x^2\ge 0$ does not change sign: minimum at $(0\mid 0)$, no inflection despite $g'(0)=g''(0)=0$) with $k(x)=x^3$ ($k'(x)=3x^2\ge 0$ does not change sign while $k''(x)=6x$ changes $-\to +$: stationary inflection at $(0\mid 0)$, no extremum). On the Panel 3 coordinate grids in both 2K PNGs, $g(x)=x^4$ passes through $(-1,1)$, flat-bottomed $(0,0)$ and $(1,1)$, and $k(x)=x^3$ passes through $(-1,-1)$, horizontal $(0,0)$ and $(1,1)$.
- Closing question & answer: compares $p(x)=x^6+2x$ ($p''(x)=30x^4\ge 0$, $+\to 0\to +$, no concavity change and no inflection at $x=0$) with $q(x)=x^7+2x$ ($q''(x)=42x^5$ changes $-\to +$, $q'''(x)=210x^4$ with $q'''(0)=0$: genuine inflection point $(0\mid 0)$ of slope $q'(0)=2$, left open by the sufficient $f'''(0)\neq 0$ test because $f'''(0)\neq 0$ is not necessary).
- Hypotheses & equivalence: restriction to polynomials at interior points $x_0$, the distinction between necessary candidate filters and sufficient derivative tests, and the decisive role of sign change are stated without false generalisation on the Panel 1 board, Panel 3 summary note and page text. German and English lessons, comic texts, 2K pictures and `package.json` `sections[0]` sentences are mathematically and pedagogically equivalent.
- Closing task untouched: no parameter family, shifted quartic at $x=2$, curve-card framing or scored step of $F(x)=x^5+bx^3+ax^2+7x+11$ (`A`, `B`) or $G(x)=x^4-8x^3+24x^2-26x+13$ (`C`, `D`) appears in the comic.

Closing task:
- A: goal 3; transfer is inferring the forced parameter $a=0$ ($F''(0)=2a=0$) in the valid if-then direction and reading height $F(0)=11$.
- B: goals 2 and 3; transfer is proving by cases across all $b\in\mathbb{R}$ that $b\neq 0$ ($F'''(0)=6b\neq 0$) and the exceptional case $b=0$ ($F''(x)=20x^3$ changes $-\to +$) all yield an inflection at $x=0$.
- C: goals 1 and 3; transfer is locating the invalid step from axis contact to axis crossing on $G''(x)=12x^2-48x+48=12(x-2)^2\ge 0$ while retaining $G''(2)=0$.
- D: goals 1, 2 and 3 with prior polynomial-extremum goals; transfer is proving in both directions that linear coefficient $d=-32$ is necessary ($G_d'(2)=32+d=0$) and sufficient ($G_{-32}'(x)=4(x-2)^3$ changes $-\to +$ where $G_{-32}''(2)=0$ is inconclusive) for a strict minimum at $(2\mid -3)$.

Must fix: none.

Should improve:
- Package entry `math-e2-kurv-04-notwendig-hinreichend`: add "an einer inneren Stelle $x_0$" / "at an interior point $x_0$" explicitly in `sections[0]` (as Panel 1, Panel 3 and the comic page already state), so the necessity of $f'(x_0)=0$ stays self-contained even for polynomials restricted to a closed interval.
- Comic Panel 3 speech bubble says "$g'' = 12x^2$ bleibt positiv" / "stays positive" without adding "beidseits von $0$" / "away from $0$", though Panel 2 explicitly states $g''(0)=0$ and the Panel 3 caption writes $g''(x)=12x^2\ge 0$.
- Translate the three German goal-visualisation descriptions in the English packet (`b6f5040b.en-a.md`).
