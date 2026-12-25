Verdict: confirmed
Edition: sha256:7b5838f7d14ef48d8b24ed91a4af07e769b60000b590dd84d0bec94b62c6bf72
Comics: sha256:66885b4259c5d0bbcdd2ebcb83e8376f716d133ac1270aeae80cdd8a141766f5
Prior knowledge: sha256:aff07d1d97d57fc2a83a00823389d5962258feff058a50a5c4a9eedd73d5da9e

Scope: lessons, exercises, prior knowledge, closing task and rubric are word for word those confirmed on 23 December 2026; read again as a whole in German and English together with the new idea comic of goal 1 (page texts and 2K pictures in both languages) and its package entry (`math-e2-kurv-06-tangente-normale`).

Reviewed comic pictures:
- `e2-kurv-06-tangente-normale.de.png`: `sha256:e5282c476c123161cdb8a5103a9963238e4719a93a08d0f6b9e97dbd23a0eb1f`
- `e2-kurv-06-tangente-normale.en.png`: `sha256:6e4e50766c29ae2a5f5969aa05aed56dd306770b7be8f57a3c58a41bacf10ba7`

Path:
- Goal 1: secant slope $(8-2)/(4-2)=3$ vs. tangent slope $f'(2)=2$ on $f(x)=x^2/2$, quarter-turn rotation $(1,m)\mapsto(-m,1)$ on equal-scale axes giving $m_{\mathrm{N}}=-1/m$ with $m\cdot m_{\mathrm{N}}=-1$ for $m\neq 0$, and vertical normal parallel to the $y$-axis with no numeric slope when $m=0$; exercise on $u(x)=18-x^2/2$ across $[-4,-2]$ (secant $3$, tangent $2$, normal $-1/2$) holds.
- Goal 2: tangent equation and signed slope angle $\alpha=\arctan(m)$ on equal-scale axes ($f(x)=9-x^2/4$ at $x=6$: $y=-3(x-6)$, $\alpha\approx -71.6^\circ$); exercise on $s(x)=20-x^2/10$ at $x=5$ (slope $-1$, angle $-45^\circ$) holds.
- Goal 3: comparing signed slope angles of secant, tangent and normal ($p(x)=x^2/8$ on $[4,12]$: $63.4^\circ$, $45^\circ$ and $-45^\circ$, difference $18.4^\circ$); ordering exercise on $q(x)=x^2/3-7$ over $[-3,3]$ ($-63.4^\circ < 0^\circ < 26.6^\circ$) holds.
- Goal 4: point-slope form $y=m(x-x_0)+f(x_0)$ for tangent and normal ($f(x)=x^2+2x$ at $x_0=-3$: $y=-4(x+3)+3$ with $y$-intercept $-9$, $y=(x+3)/4+3$) and $x=x_0$ for vertical normals; vertex exercise on $p(x)=x^2-14x+60$ at $x=7$ ($y=11$, $x=7$) holds.
- Goal 5: recovering contact points from prescribed slopes ($f(x)=x^2/6+4$ with slope $2\to(6\mid 10)$, normal $y=10-(x-6)/2$ hitting $x=14$ at $(14\mid 6)$ and $y=0$ at $x=26$) and tangents from an external point $(0\mid -2)$ ($u=\pm 6$, $y=\pm 2x-2$); exercise on $k(x)=12-x^2/8$ with slope $-2$ ($(8\mid 4)$, normal through $(0\mid 0)$) holds.
- Goal 6: intersection angle ($\le 90^\circ$) as the smaller angle between tangents at a shared point ($f(x)=x^2-6$ and $g(x)=-x$ at $(2\mid -2)$: $76.0^\circ$ vs. $-45^\circ$, turn $121.0^\circ\to 59.0^\circ$) and perpendicularity criterion $m_1 m_2=-1$; exercise on $u(x)=x^2/2$ and $v(x)=x^2/2-3x+9$ at $(3\mid 9/2)$ ($\approx 71.6^\circ$) holds.

Comic & package entry (checked anew in DE & EN):
- Worked example (`e2-kurv-06-tangente-normale`, goal `7c0dee9b-a827-456d-9f88-b196fc4e9a13`): visualises goal 1's parabola $f(x)=\frac{1}{2}x^2$ at $P(2\mid 2)$ (secant to $Q(4\mid 8)$ slope $3$, tangent slope $m=2$, normal slope $m_{\mathrm{N}}=-1/2$). On the Panel 3 square $1\colon 1$ coordinate grid in both 2K PNGs, $f(x)=\frac{1}{2}x^2$ passes through $(0,0)$, $(1,0.5)$ and $(2,2)$, the orange tangent passes through $(1,0)$, $(2,2)$ and $(3,4)$ with slope triangle $(+1,+2)$, the teal normal passes through $(0,3)$, $(2,2)$ and $(4,1)$ with $90^\circ$-rotated slope triangle $(-2,+1)$ and right-angle mark at $P(2,2)$, and the summary card states equal axis scales, $m\neq 0\implies m_{\mathrm{N}}=-1/m$ ($m\cdot m_{\mathrm{N}}=-1$), why $-2$ merely reflects across the horizontal, and $m=0\implies$ vertical line $x=x_0$.
- Closing question & answer: on $g(x)=x^2-2x+2$ ($g'(x)=2x-2$, equal axis scales) with vertex $S(1\mid 1)$ and $A(3\mid 5)$, secant $SA$ has slope $(5-1)/(3-1)=2$, tangent at $A(3\mid 5)$ has slope $g'(3)=4$, normal at $A(3\mid 5)$ has slope $-1/4$ ($4\cdot(-1/4)=-1$), and at vertex $S(1\mid 1)$ ($g'(1)=0$, horizontal tangent $y=1$) the normal runs vertically parallel to the $y$-axis ($x=1$, no numeric slope).
- Hypotheses & equivalence: equal axis scales, $m\neq 0$ for $-1/m$, and the vertical-normal case $m=0$ are stated explicitly without false generalisation. German and English lessons, comic texts, 2K pictures and `package.json` `sections[0]` sentences are mathematically and pedagogically equivalent.
- Closing task untouched: no embroidery curve $f(x)=(x-5)^2/2+6$ on $[5,9]$ or $g(x)=(x-8)^2/4+31/4$, no $\arctan$ angle turn ($12.5^\circ$, $-14.0^\circ$), no border evaluation at $x=13$ ($30$ and $13$), no inverse stitch audit $f'(x)=-1/3$ vs. $f'(x)=3$ at $(8\mid 21/2)$, and no two-curve crossing $(7\mid 8)$ (`A`–`D`) appears in the comic.

Closing task:
- A: goals 1 to 3 with prior binomial expansion; transfer is expanding $f(x)=(x-5)^2/2+6$ to $f'(x)=x-5$, refuting equality of thread secant slope $2$ ($\approx 63.4^\circ$) and local tangent slope $4$ ($\approx 76.0^\circ$) at $(9\mid 14)$, finding the $\approx 12.5^\circ$ anticlockwise turn and normal angle $\approx -14.0^\circ$.
- B: goals 1, 4 and 5; transfer is projecting tangent $y=14+4(x-9)$ and normal $y=14-(x-9)/4$ from $(9\mid 14)$ to the border $x=13$ (heights $30$ and $13$, higher mark on the tangent).
- C: goals 1 and 5; transfer is rejecting $f'(x)=-1/3$ (which sets the tangent rather than the normal to $-1/3$ and lands at $x=14/3<5$) and solving $f'(x)=3$ for stitch $(8\mid 21/2)$ with tangent $y=21/2+3(x-8)$.
- D: goal 6 with prior quadratic solving; transfer is finding the in-range intersection $(7\mid 8)$ (discarding $x=-3<5$) and proving $90^\circ$ crossing from $f'(7)\cdot g'(7)=2\cdot(-1/2)=-1$.

Must fix: none.

Should improve:
- Comic Panel 3 sticky note and page answer on goal 1 include the vertical-line equation $x=x_0$ ($x=1$) alongside the geometric description ("parallel zur $y$-Achse" / "parallel to the $y$-axis"), slightly anticipating goal 4's formal equation notation (harmless given lower-secondary coordinate geometry).
- Package entry `math-e2-kurv-06-tangente-normale`: EN `translations[0].sections[0]` states "with no numeric slope" for $m=0$ explicitly, whereas DE `sections[0]` leaves that implicit in "senkrechte Gerade $x = x_0$".
- Translate the six German goal-visualisation descriptions in the English packet (`4d5e034c.en-a.md`).
