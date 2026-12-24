# Acceptance with the corrected idea comics · $d\mathbf{u}/dt = A\mathbf{u}$ lösen

| | |
|---|---|
| Block | $d\mathbf{u}/dt = A\mathbf{u}$ lösen (`59134b59-0941-5d10-b1be-d343c6ba8b77`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:e6eacdd2ba57367b8f4ff490c6175ad27149b73a212850f265d846507218518e` |
| comicsSha256 | `sha256:1693008dfd9a30042150611f48db621cb6a6325d87039961035ba4835f4bfcc3` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-24 |
| Verdict | approved |
| Occasion | The idea comics of its goals were read with their pictures for the first time and corrected: u11-01-exponential, u11-02-solve-system, u11-03-matrix-exponential, u11-04-second-order. |
| Method | Claude Code 2.1.356, effort high, no tools. One fresh call got the current packets A and B in both languages, the comics as pictures, their package entries, the exact facts on what the coach gets, the [reading of the path](u11-differential-equations-path-2026-12-24.md), the [level reading](u11-differential-equations-level-2026-12-21.md) and the [approval of 21 December 2026](u11-differential-equations-acceptance-2026-12-21.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `u11-differential-equations-path-2026-12-24.md` `sha256:6632e89b3766acafbaffc97b0b66da0e15ec1155c599bfc6c400ec4c2275c9a3`, `u11-differential-equations-level-2026-12-21.md` `sha256:ebd988417d17741cac626d7992dd9dfa3d20914741ea251b60a8af3b466b4140`, `u11-differential-equations-acceptance-2026-12-21.md` `sha256:14c1b97004a0bb550acc2bdfb1a8d1143d9ec80b1fe8bece0a717c20394e9d8a` |

The reader’s answer follows unedited.

## Answer

I found no blocking or fix finding. I looked at all eight comic pictures and their page and package texts, and recomputed their worked examples and closing questions. The numbers, signs, matrices and exponents agree in both languages.

## 1. One idea
Each comic serves its goal. None contradicts its lesson or teaches something false that a learner needs.

- **note** · comic 1, both languages, title, panel 2 and stumbling block: the hook contrasts e^(λt) with powers λᵏ and |λ| < 1. The goal 1 lesson does not use this, and the secured prior knowledge does not include it. It is only a comparison.
- **note** · comic 1, panel 3 ("e⁰ = 1 puts the cutoff right at λ = 0") and core idea ("because e⁰ = 1"): this is only part of the reason. e⁰ = 1 shows that λ = 0 gives a constant. The split also needs e^λ > 1 for λ > 0 and e^λ < 1 for λ < 0, with e^(λt) = (e^λ)ᵗ.
- **note** · comic 3, panel 3, "det C = 0 → λ = 0, −2": the determinant gives only the eigenvalue 0. The −2 comes from the trace, 2 − 4 = −2. C is shown right there and both values are correct, so I read this as a skipped step, not a false claim.
- **note** · comic 3, panel 1 and core idea: vᵢ denotes eigenvectors. In the goal 3 lesson, vᵢ are the components of v = S⁻¹u, and the eigenvectors are xᵢ.

## 2. The path reading
Its four fix findings are settled in the pictures and package texts as they stand. I agree that what it left open are notes. Two further points:

- **note** · comic 2, package sentence, both languages: "expanding u(0) = … uncouples du/dt = A·u". The eigenvectors (u = Sv) uncouple the system; expanding the initial state only fixes the weights. The German "genau für λᵢ < 0" would also be clearer with "alle".
- **note** · comic 3, German panel 4 bubble: it omits "ohne 2×2-Inversion", which the German page text and the English bubble have. The answer is the same.

## 3. The level
The reading still holds. No comic shows a signal, matrix, equation or result of the closing task.

The closest overlap is comic 4, panel 3: y″ + 3y′ + ky = 0 with eigenvector (4, 1) gives k = −28. This has the same structure as `ode-backward`. The goal 4 lesson already works this pattern with (2, 1), and the level reading had counted it. The steady-state and exponential-to-matrix examples in comics 2 and 3 also repeat patterns from the lessons.

## 4. The chats
They still show what criterion 4 asks. The argument against them is that both ran without the comic package, so neither shows the coach offering a comic, and the comics changed afterwards.

This does not affect the criterion here. By default the coach receives nothing from a comic, and lessons, task and scoring are unchanged. With the package selected, it gets only a title, a link and one sentence, and never for the closing task.

## 5. The approval
Nothing keeps the block from M9. I found no blocking problem in the parts unchanged since 21 December.

Level reading still holds: yes
Chats still hold: yes
Verdict: approved
