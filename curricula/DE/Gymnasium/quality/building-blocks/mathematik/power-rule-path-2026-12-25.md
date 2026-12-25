Verdict: confirmed
Edition: sha256:b2dacb953d02a80d5596d8c78adc3004d95039186251e42f5ee7ef42215f6cff
Prior knowledge: sha256:94d48125bda6b0fe0dba9baf6c6355d8f61343a7152668896bb13ce941f3a854

Path:
1. Power rule by example (`e9445479` / goal 1): reciprocal derivation (1/(x + h) − 1/x)/h = −1/(x(x + h)) → −1/x² = −1·x⁻² with domain x ≠ 0 and scope limits stated; cases 2 and 3 in the cube exercise.
2. Constant multiple and sum rules (`dde9ae98` / goal 2): mosaic difference-quotient argument with the grouped difference A(x + h) − A(x) written out and plate exercise (3x² − 5x → 6x − 5) correct.
3. Polynomials (`fbef0202` / goal 3): 2x⁴ − x³ + 5x − 8 → 8x³ − 3x² + 5 and crane exercise (s′(1) = s′(3) = 6 cm/s, s′(2) = 3 cm/s, average 4 cm/s) correct.
4. Elementary terms (`9f2fc0d1` / goal 4): 7 + 2x + 8/x → 2 − 8/x² (rate 1.5 s/m at x = 4) and drops exercise (V(2) = W(2) = 40, V′(1) = 11 and W′(4) = 1.5 drops per minute) correct.
- Idea comic `e1-abl-06-potenzregel` (DE `sha256:64559e23aa4381cda0ff6a1b9ac7d79d5f1dde05681cd22622656491b70949af`, EN `sha256:d2f3975533f39d9faf31a79643b4f9674fb953a4fe52474a017b86d45a83d311`) and package entry `math-e1-abl-06-potenzregel`:
  - Panel 1 and page texts pair (x²)′ = 2x¹ and (1)′ = 0 with the domain restriction x ≠ 0 for negative integer exponents, and explicitly note that each difference-quotient calculation justifies its exponent by example.
  - Panel 3 derives f′(x) = −1/x² = −1·x⁻² for x ≠ 0 via common denominator x(x + h) for small h ≠ 0 (−h/(x(x + h)) divided by h gives −1/(x(x + h)) → −1/x² as h → 0; −1 − 1 = −2) and shows f(2) = 1/2, f′(2) = −1/4 on the 1 m² garden-bed hyperbola.
  - Closing question: (1) p(x) = x³ via ((x + h)³ − x³)/h = (3x²h + 3xh² + h³)/h = 3x² + 3xh + h² → 3x² as h → 0; (2) power rule on k(x) = 1/x³ = x⁻³ (x ≠ 0) gives k′(x) = −3x⁻⁴ = −3/x⁴ and k′(2) = −3/16. Recomputes in both languages.
  - Package `sections[0]` (DE and EN) states the integer-exponent scope (x ≠ 0 for n < 0; constant 1 with slope 0) and the common-denominator derivation accurately.
  - Editions: German and English lessons, comic pictures, page texts and package entries are mathematically and pedagogically equivalent.

Closing task:
- A: goals 3 and 2, prior linear equations; H′(x) = 3x² + 2ax − 4, H′(2) = 0 ⇒ a = −2, H(3) = 7 mm, H′(3) = 11 mm/cm.
- B: goal 1 (common denominator, cancelling), goal 2 (factor), prior binomials and fraction terms; D(b) = 54/b² ⇒ D′(b) = −108/b³ from nearby values with squared denominators b²(b + h)², D′(3) = −4, restricted to exponent −2.
- C: goal 2; G(x) = 3F(x) − 2x ⇒ G′(x) = 3F′(x) − 2 from difference quotients, refuting the pure-shift claim.
- No comic image, page text or package sentence discloses Part A's parameter problem, Part B's squared-denominator difference quotient for exponent −2 (54/b²) or Part C's linear-combination refutation.

Must fix:
None.

Should improve:
1. Goal 4's exercise had no negative exponent. (solved, W(t) = 52 − 24/t gives W′(4) = 1.5)
2. Goal 2's image uses h(x) although h is the step.
3. English packet: goal-image titles and descriptions were German. (solved)
4. Notes on the comic: on panel 1's blackboard and in `package.json`, `(x^n)' = n·x^(n-1)` for integer n restricts `x ≠ 0` explicitly to `n < 0` alongside `(1)' = 0` (at n = 0, x = 0 the formal product `0·0^(-1)` has an undefined factor, which the page summary and core idea already avoid by separating n ≥ 1, n < 0 and constant 1); in DE panel 3 the drawn orange tangent at (2, 1/2) is slightly steeper than −1/4 (while staying on the convex underside of 1/x, whereas EN draws the exact line through (0, 1) and (2, 1/2)), and Pilot's DE bubble phrases `1/x² = x⁻²` elliptically (`steht unten sofort x², also x⁻²!`), clarified on the card beside it.

Edition change of 2026-12-25: the exercise on the crane was rewritten and lesson 1 now explains negative exponents. An independent reader (Claude Sonnet 5.6) who had no part in the block or the changes compared the former edition sha256:7cc16ad2604333e24ac62dd1a299e32515b517dad42cfd90d0d21b8681230123 with this one. Recalculated s(1)=30, s(3)=38, s′=3t²−12t+15, s′(1)=s′(3)=6, s′(2)=3 and the mean 4 cm/s; no quadratic equation remains anywhere, the exercise still differentiates a cubic, and the English version matches. Path holds; level holds (independent comparison, plus a reverse question and a checked claim in the closing task); acceptance holds, since the lessons, solutions and rubric I checked are correct and complete. Rechecked after the changes: lesson 1 now states that x^-n means 1/x^n (with x^-2=1/x^2, German and English), and the crane exercise's first judging point now asks to differentiate each term correctly and simplify (both languages), matching the prompt.

Last reading of 25 December 2026, edition sha256:41e206963ec7c4b0dfee72c38095e3bbf9686c37d2edca5919fe725d6ef25a33: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I read the four lessons, four exercises, the comic and both editions and recomputed the mosaic (A'(x) = 4x+1, 13 at x = 3), the decorative line (8x^3-3x^2+5, slope 10, height -2), the crane (s(1) = 30, s(3) = 38, 6 cm/s at both signals, 4 cm/s on average, 3 cm/s halfway) and the strip (T'(4) = 1.5 s/m). The new drops exercise is correct: V(2) = W(2) = 40, so the amount does not jump, V'(1) = 11 and W'(t) = 24/t^2 gives 1.5 after four minutes, and the new grouped difference for A(x+h)-A(x) is exact in both languages. My solution of the closing task agrees with the model: H'(x) = 3x^2+2ax-4, a = -2, height 7 mm and slope 11 mm/cm; D'(b) = -108/b^3 from b^2(b+h)^2 and D'(3) = -4; G'(x) = 3F'(x)-2. Every scored core is asked, 12 points with pass mark 10 leave 9 when one core is missing, and the task is unchanged, so the level record holds. The four pictures show the terms that their English texts name (2x; 6x+3x^2; 12x^3+10x-7; 12x^3-4x).

Edition sha256:b2dacb953d02a80d5596d8c78adc3004d95039186251e42f5ee7ef42215f6cff: an editor decided about the findings of that reading (0 to be fixed, 2 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. The exercise with the drops, the added request in A and the widened scoring of A were checked in both languages. H′(x) = 3x² + 2ax − 4 with H′(2) = 0 gives a = −2, H(3) = 7 mm and H′(3) = 11 mm/cm, and 3x² − 4x − 4, the same expression with the setting found, now counts as well. V and W both give 40 drops after two minutes, V′(1) = 11 and W′(4) = 1.5 drops per minute, and it is now clear that t still runs from the start. The level and acceptance records hold, while the path record still described the old crane exercise, a missing negative exponent, a missing grouped difference and German picture texts, which are corrected below.
