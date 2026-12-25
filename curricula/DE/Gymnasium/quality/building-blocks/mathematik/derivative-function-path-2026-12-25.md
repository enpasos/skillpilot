Verdict: confirmed
Edition: sha256:0108fdf30d5cdb761d079e91c3dfec60eb24ab38166fa360f36eba240a165db9
Comics: sha256:53cce435e247efc00671aef215a3098bb8b4976417f2be4feb325aa738fba668
Prior knowledge: sha256:62e5101529c7b4196438ec527f0a31eff07ee019b012c9729ef071547db38b0f

Scope: lessons, exercises, prior knowledge, closing task and rubric are word for word those confirmed on 23 December 2026; read again as a whole in German and English together with the two new idea comics of goals 4 and 5 (page texts and 2K pictures in both languages) and their package entries (`math-e1-abl-02-differenzierbarkeit`, `math-e1-abl-03-ableitungsfunktion`).

Reviewed comic pictures:
- `e1-abl-02-differenzierbarkeit.de.png`: `sha256:9f20dc6051ddb74661c99608cf48680469b6cd564641d40a5f2d243a3ae52d9b`
- `e1-abl-02-differenzierbarkeit.en.png`: `sha256:bef497c25475fff4ad904fca71d4b49493f0b4163825759985db5c7cbeb2bbd9`
- `e1-abl-03-ableitungsfunktion.de.png`: `sha256:7dbc08e0934562cf8e3cd7b63bbfe3d37ae9091b942b2ad13b360b3e9be6e15d`
- `e1-abl-03-ableitungsfunktion.en.png`: `sha256:71c0f4ac76a6245ba8861cefa18acdf327d3d4375f9b56c0d69f4e998890657a`

Path:
- Goal 1: secant slopes on $H(x)=12-x^2$ to $-2-h$ ($h\ne 0$) and $\lim_{h\to 0} = -2$; balloon exercise $H(t)=3+8t-t^2$ ($1\text{ m/s}$ vs. $2\text{ m/s}$) holds.
- Goal 2: derivative as tangent slope and local rate ($p'(6)=-3\text{ kPa/s}$; birdseed $-60\text{ g/min}$); tangent points are not curve readings.
- Goal 3: $h$-method table and algebraic simplification for $h\ne 0$ ($s(t)=2+(t+1)^2 \to 6+h \to 6$; cart $1+3t^2 \to 6+3h \to 6$).
- Goal 4: interior-point differentiability; corner, jump and vertical tangent.
- Goal 5: derivative function $f'$ from stacked graphs and at a variable position $x$ from a quadratic term ($3x^2+1 \to 6x$; $t^2-4t+7 \to 2t-4$).

Comics & package entries (checked anew in DE & EN):
- Comic 2 (`e1-abl-02-differenzierbarkeit`, goal `7e613c02-b0e9-4eb3-8bc0-93c37c30bf44`): reuses goal 4's poster-paper tariff $(0,0)\to(3,6)\to(5,8)$. On the Panel 3 grid in both PNGs, all vertices sit accurately on the coordinate grid; left slope $+2\text{ €/m}$ ($+2\text{ €}/+1\text{ m}$) and right slope $+1\text{ €/m}$ (drawn as $+2\text{ €}/+2\text{ m}$ in DE and $+1\text{ €}/+1\text{ m}$ in EN) clash at $(3\mid 6)$ ($2\ne 1$), alongside accurate mini-graphs for corner, jump and vertical tangent. Closing question (hiking trail $(0,200)\to(4,320)\to(8,280)$): unbroken at $4\text{ km}$ ($320\text{ m}$), left slope $+120/4 = +30\text{ m/km}$, right slope $-40/4 = -10\text{ m/km}$, $+30\ne -10 \implies$ corner and no derivative at $4\text{ km}$. The interior-point and finite-limit hypotheses are stated explicitly in DE and EN page texts and `package.json` `sections[0]`.
- Comic 3 (`e1-abl-03-ableitungsfunktion`, goal `01acfcc8-7204-5c22-8774-13f6383f4fd4`): reuses goal 5's cycle-track profile ($H(4)=16\text{ cm}$ with tangent rise $6\text{ cm}$ over $2\text{ m} \implies H'(4)=3$; rounded crest $H(7)=21\text{ cm}$ with horizontal tangent $\implies H'(7)=0$, compatible with average slope $5/3 \in (0,3)$ on $[4,7]$; isolated points not joined blindly; corner on $H \implies$ open gap on $H'$) and algebraic derivation $g(x)=3x^2+1 \implies (6xh+3h^2)/h = 6x+3h$ for $h\ne 0 \implies g'(x)=6x$, $g'(2)=12$. Panel 4's remark that $h$ cancels out of the denominator for polynomials holds for every polynomial ($h$ divides $p(x+h)-p(x)$ in $\mathbb{R}[x,h]$, including constant polynomials where the numerator is $0$). Closing question ($f(x)=4x^2-5$): for $h\ne 0$, $(f(x+h)-f(x))/h = (8xh+4h^2)/h = 8x+4h \to f'(x)=8x$, $f'(0)=0$, $f'(3)=24$, distinguishing vertex height $f(0)=-5$ from horizontal tangent slope $0$.
- Equivalence & closing task untouched: German and English lessons, comic texts, 2K pictures and both `package.json` `sections[0]` entries are mathematically and pedagogically equivalent. Neither comic discloses the closing task's piecewise function ($y(t)=6+2t^2$ joined to $(5,20)$), numbers ($8, 14$, mean rate $6$, $y'(1)=4$, $4t$ and $-2$, join height $24$, repaired height $48$, $L'(4)=-5\text{ dB/s}$) or scored steps beyond the general methods already taught in goals 4 and 5.

Closing task:
- A1: goals 1 and 3; mean velocity $6\text{ mm/s}$ on $[1,2]$ and two-sided limit $\lim_{h\to 0}(4+2h)=4\text{ mm/s}$ at $t=1$.
- A2: goals 4 and 5; piecewise velocity graph $4t$ on $(0,3)$ and $-2$ on $(3,5)$ with a gap at $t=3$ ($12 \ne -2$) and join height $24\text{ mm}$.
- B: goal 4; inverse step requiring right-hand slope $12\text{ mm/s}$ from $(3\mid 24)$ to unique final height $24 + 2\cdot 12 = 48\text{ mm}$.
- C: goal 2; $L'(4)=-5\text{ dB/s}$ as instantaneous rate/tangent slope vs. undetermined total change since $t=0$.

Must fix: none.

Should improve:
- Comic 3, Panel 4 speech bubble mentions "bei Polynomen" / "for polynomials" (true as stated), whereas general polynomials beyond quadratics are introduced as a named class in a later block.
- Comic 3, Panel 3 lower graph (`H'(x)`) labels `(Steigung)` / `(slope)` without repeating the vertical unit `cm/m` named in goal 5's lesson.
- Former wishes on the unchanged block remain: Exercise 3 reads $\lim_{u\to 4} p(u)=9$ without a worked $u\to a$ example in the lesson; goal 2's exercise title names a "Waage" / "scale" not in its prompt; goal 5's exercise hint covers only the first part; English goal-visualisation alt-texts are still German.

Edition change of 25 December 2026: 5 goal pictures received English texts. A first reading earlier that day found no error, and single passages it had named were then made clearer. An independent reader (Claude Sonnet 5.6) who had no part in the block had the three reports, every changed passage, the goal pictures and the complete new edition in both languages, and compared it with the former edition sha256:822f55c3a4b9d1991ad6fada3c6288c4b57b5259394fbd8c943072c084f2baa5. The additions are correct, support the lessons and exercises, and resolve its wishes about the u→a example, the scale, the hint and the English picture descriptions. Changed passages: I recomputed (s(u)−s(2))/(u−2) = u+4 → 6, the birdseed tangent (−60 g/min, 780 g at minute 3), M′(t) = 2t−4, and the picture-text values (slopes 5, 4 and 2.5; D(h) = 2+h; y = 2x−1; slopes −2, 0, 2). German and English say the same, the added statements on discontinuity and the vertical tangent are correct, and the English picture texts match their drawings.

Edition change of 25 December 2026: After the reading above, the English text beside the picture of the first goal was taken out again. A change of that goal entry needs two new reviews of the goal, and they have not been made. Until then the English edition shows the German picture text at this one place. An independent reader (Claude Sonnet 5.6) who had no part in the block had the three reports, every changed passage, the goal pictures and the complete new edition in both languages, and compared it with the former edition sha256:953962c31d4f5e53afe2374fcc4afa8e5e22f4709c2b8d7c67885e5ff27802ae. The one changed passage leaves lessons, exercises and their order intact, and my read-through found no blocking error (I could check the comics only as text, since their drawings were not included). Changed passages: For f(x)=x², A=(2,4) and B=(3,9) are correct, the secant slope is (9−4)/1=5 and the tangent slope at A is 4; the drawn red and green lines match these values. The text now shown in English is the German one, so its content agrees with the German edition, but **the matter is not settled**: an English learner still gets this title and description in German.

Prior knowledge of 2026-12-25: read with the former edition sha256:822f55c3a4b9d1991ad6fada3c6288c4b57b5259394fbd8c943072c084f2baa5. The later edition changes wording inside the block and leaves this finding untouched. Goals before it in the course were reworded, or gained or lost prerequisites. An independent reader (Claude Sonnet 5.6) who had no part in the block or the changes checked whether the path still holds. Checked lessons, exercises and closing task for uses of the dropped W1-W7: there is no quadratic equation, root or integer power law, only h-quotients covered by the binomial and factoring priors; W6 is replaced by the proportional-assignment goal.
