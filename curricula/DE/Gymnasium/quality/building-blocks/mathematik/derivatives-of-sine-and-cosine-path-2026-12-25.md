Verdict: confirmed
Edition: sha256:1104fed1bf3694faabb9cc1af1797fa32a034ef193cf1ff4ebd5139c9a608501
Comics: sha256:b38e13a56b6f9257b83c7da23a24b9e87372dd3f8c0277306d33bcd53d5dfe3c
Prior knowledge: sha256:5f5c04083da54c554a08efc265a7c6fb0133b04c70430c59e4a5a9e92074adca

Scope: lessons, exercises, prior knowledge, closing task and rubric are word for word those confirmed on 23 December 2026; read again as a whole in German and English together with the new idea comic of goal 2 (page texts and 2K pictures in both languages) and its package entry (`math-e2-kurv-05-sinus-kosinus`).

Reviewed comic pictures:
- `e2-kurv-05-sinus-kosinus.de.png`: `sha256:110fc60a274e78c411c188c12c2880cfdfa70813c1220b29ff3d451f81c0f804`
- `e2-kurv-05-sinus-kosinus.en.png`: `sha256:607cf1efab088f3139a72f8aebbda5bd8838d05f83f6c31efd49d466c5bd4ed3`

Path:
- Goal 1: derives $(\cos x)'=-\sin x$ and $(\sin x)'=\cos x$ on the unit circle in radians using the explicitly stated chord-to-arc limit $1$ and the isosceles-triangle angle $(\pi-h)/2\to\pi/2$ (anticlockwise quarter turn $(\cos x,\sin x)\mapsto(-\sin x,\cos x)$, factor $\pi/180$ per degree); second-quadrant exercise $(-3/5,4/5)\mapsto(-4/5,-3/5)$ holds.
- Goal 2: graphical differentiation of $\cos x$ into $-\sin x$ and $\sin x$ into $\cos x$ in radians across $[0,2\pi]$, explicitly noting that reading the graph supports the rule while exact extremal slopes $\pm 1$ come from the unit circle; exercise on $[5\pi/2,9\pi/2]$ (negative on $(5\pi/2,7\pi/2)$ with minimum at $3\pi$, positive on $(7\pi/2,9\pi/2)$ with maximum at $4\pi$, zeros at the three turning points) holds.
- Goal 3: distinguishes height from slope at $x=\pi/3$ ($\sin(\pi/3)=\sqrt{3}/2$, $\cos(\pi/3)=1/2$, $-\sin(\pi/3)=-\sqrt{3}/2$) and answers the big question via $\cos x\le 1$ reaching $1$ at $x=2k\pi$; exercise comparing $x=\pi/4$ and $x=3\pi/4$ (equal heights $\sqrt{2}/2$, opposite slopes $\pm\sqrt{2}/2$) holds.
- Goal 4: differentiates $a\sin(x)+d\to a\cos(x)$ and $a\cos(x)+d\to -a\sin(x)$ (vertical shift $d$ cancels in height differences) and recovers $a$ and $d$ backwards; worked example $-4\cos(x)+7$ at $\pi/6$ (slope $2$) and exercise $8\sin(x)-13$ at $2\pi/3$ (slope $-4\,\mathrm{mm/rad}$) hold.

Comic & package entry (checked anew in DE & EN):
- Worked example (`e2-kurv-05-sinus-kosinus`, goal `2411b2e9-75d7-5e8f-8eb4-f37c4ac555c2`): visualises goal 2's radian comparison of $\sin x$ (climbing from $0$ with slope $+1$, flat at $\pi/2\to +\cos x$) and $\cos x$ stacked directly above $-\sin x$ on $[0,2\pi]$, paired with the four-step cycle $\sin x\to\cos x\to -\sin x\to -\cos x\to\sin x$. On Panel 3 of both 2K PNGs, the vertical grid lines at $0,\pi/2,\pi,3\pi/2,2\pi$ align accurately between $f(x)=\cos x$ (tangents $0$ at $(0,1)$, $-1$ at $(\pi/2,0)$, $0$ at $(\pi,-1)$, $+1$ at $(3\pi/2,0)$, $0$ at $(2\pi,1)$) and $f'(x)=-\sin x$ (negative trough $-1$ at $\pi/2$ across $(0,\pi)$, positive peak $+1$ at $3\pi/2$ across $(\pi,2\pi)$), and the summary card explicitly credits the unit circle for exact peak slopes $\pm 1$.
- Closing question & answer: for $f(x)=2\sin x+\cos x$ in radians, prior constant-multiple and sum rules with $(\sin x)'=\cos x$ and $(\cos x)'=-\sin x$ give $f'(x)=2\cos x-\sin x$, $f''(x)=-2\sin x-\cos x=-f(x)$ (two steps around the four-step cycle flip both signs), $f'(0)=2$ and $f'(\pi/2)=-1$.
- Hypotheses & equivalence: radian measure and the boundary between graphical plausibility and unit-circle proof of $\pm 1$ are stated consistently in both languages. German and English lessons, comic texts, 2K pictures and `package.json` `sections[0]` sentences are mathematically and pedagogically equivalent.
- Closing task untouched: no rotating fan blade, arrow inversion $(s,t)\mapsto(t,-s)$, shifted bottom-to-top sector, fourth-quadrant optimisation on $[5\pi/3,11\pi/6]$ for length $11\,\mathrm{cm}$, or parameter recovery at $x=7\pi/6$ (`A`–`D`) appears in the comic.

Closing task:
- A: goal 1; transfer is reversing the anticlockwise quarter turn from $(s,t)=(-\sin x,\cos x)$ to tip position $(t,-s)$ on the unit circle and scaling by $\pi/180$ per degree.
- B: goal 2; transfer is reconstructing the slope graph ($1\to 0\to -1$) across the shifted bottom-right-top window and identifying its zero at the horizontal tangent of the coordinate maximum.
- C: goals 3 and 4; transfer is justifying strict increase of $11\cos x$ across $5\pi/3\le x\le 11\pi/6$ so the unique maximum rate $11\sqrt{3}/2\,\mathrm{cm/rad}$ sits at the right endpoint $11\pi/6$.
- D: goal 4; transfer is recovering $a=12$ and $d=23$ from $H(7\pi/6)=17$ and $H'(7\pi/6)=-6\sqrt{3}$ and refuting the designer's claim that raising $d$ steepens the curve.

Must fix: none.

Should improve:
- Comic Panel 3 speech bubble ("fällt bis $\pi$. Darum liegt seine Steigung unter der Achse!" / "falls to $\pi$, so its slope sits below the axis!") leaves implicit that at the endpoints $0$ and $\pi$ the slope is $0$ on the axis while strictly negative on $(0,\pi)$ (shown explicitly on the aligned graphs, the comic page and `package.json`).
- Translate the four German goal-visualisation descriptions in the English packet (`4ab786bc.en-a.md`).
