Verdict: confirmed
Edition: sha256:9b8c8bae446223a065941623ef0b8bfb729b2dc414de8b01defc81d76d5cf266

Occasion: renewal of M9 acceptance after adding idea comic `e1-abl-06-potenzregel` (DE `sha256:64559e23aa4381cda0ff6a1b9ac7d79d5f1dde05681cd22622656491b70949af`, EN `sha256:d2f3975533f39d9faf31a79643b4f9674fb953a4fe52474a017b86d45a83d311`) and package entry `math-e1-abl-06-potenzregel` to goal `e9445479-c188-5c09-842d-faa5e8678099`. Block `contentSha256` is unchanged from 2026-12-23.

Checked:
- Path & comic (DE and EN): common-denominator derivation for 1/x = x⁻¹ (x ≠ 0, small h ≠ 0) to −1/x² = −1·x⁻², tangent slope f′(2) = −1/4, and closing-question derivations for p(x) = x³ → 3x² and k(x) = x⁻³ → −3/x⁴ with k′(2) = −3/16 all recompute in both pictures and page texts, and preserve the exemplar-proof boundary needed for Part B.
- Coach delivery: by default the coach receives nothing from the comics; when the optional package `"SkillPilot Ideen-Comics · Mathematik (Gymnasium)"` is selected, the coach receives only the title, public URL and `sections[0]` sentence for active goal `e9445479` during teaching—never for goals on offer and never during the closing task. Both DE and EN `sections[0]` sentences are verified accurate and spoiler-free.
- Level reading (`power-rule-level-2026-12-23.md`): still holds; the comic neither derives exponent −2 with squared denominators (54/b² in Part B) nor touches Parts A and C.

Remaining must fix: none.

Omission scripts:
- differentiate-profile (only H′(2) and results, no general term): 0+3+3+3 = 9, fails (pass mark 10).
- fit-setting: 3+0+3+3 = 9, fails.
- justify-power (rule quoted only): 3+3+0+3 = 9, fails.
- combine-changes (no change between two positions): 3+3+3+0 = 9, fails.

Fair pass: yes. A correct solution earns 12; all four cores without details earn 10. Cores ask only what the task asks; slips cost at most half a point.

Edition change of 2026-12-25: the exercise on the crane was rewritten and lesson 1 now explains negative exponents. An independent reader (Claude Sonnet 5.6) who had no part in the block or the changes compared the former edition sha256:7cc16ad2604333e24ac62dd1a299e32515b517dad42cfd90d0d21b8681230123 with this one. Recalculated s(1)=30, s(3)=38, s′=3t²−12t+15, s′(1)=s′(3)=6, s′(2)=3 and the mean 4 cm/s; no quadratic equation remains anywhere, the exercise still differentiates a cubic, and the English version matches. Path holds; level holds (independent comparison, plus a reverse question and a checked claim in the closing task); acceptance holds, since the lessons, solutions and rubric I checked are correct and complete. Rechecked after the changes: lesson 1 now states that x^-n means 1/x^n (with x^-2=1/x^2, German and English), and the crane exercise's first judging point now asks to differentiate each term correctly and simplify (both languages), matching the prompt.
