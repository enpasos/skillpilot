# Reading of the path with the corrected idea comics · Eigenvektoren, charakteristische Gleichung und Spur

| | |
|---|---|
| Block | Eigenvektoren, charakteristische Gleichung und Spur (`d344c5d1-365e-5852-84a1-8bab22af31d5`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:1154cdebedd742e90264237e0d5a0b00b743b196f99e3a8b1e5d38c1a449adbd` |
| comicsSha256 | `sha256:94525058fd20104eb44d21b6f1820d1bc76c418a404ea87d53915e252e80013a` |
| priorKnowledgeSha256 | `sha256:51c6ff7bfe7d7a06c890dfd7ccd97b8be40538abfd20f6b64ed193fea65bec97` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-24 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | The first reading of this block that included the pictures of its idea comics: u10-01-eigenvectors, u10-02-characteristic-equation, u10-03-trace-determinant, u10-04-shift. The rest of the block has not changed since the [reading of 21 December 2026](u10-eigenvalues-path-2026-12-21.md). |
| Method | Claude Code 2.1.356, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the full prior knowledge in both languages, the German grading packet B, the package entries of the comics, and every comic as a picture in both languages (the comicsSha256 above). Call 2 got that answer, what was done with each finding, the corrected packet A in both languages, the package entries and all pictures of the comics (the comicsSha256 above). |

The pictures the reader confirmed, all in `comics/u10/`:

| Picture | SHA-256 |
|---|---|
| `u10-01-eigenvectors.de.png` | `sha256:a1796e2c833613e9ae1160dbc5da1044a52007684f5b713893cd4530e426701e` |
| `u10-01-eigenvectors.en.png` | `sha256:f10760805ed6f2b691ab23f4279cc562865200fa7c1ced8343993cc390d20f20` |
| `u10-02-characteristic-equation.de.png` | `sha256:42b91e510432c2edf6fce723f50f3e8221ee612159c7d60222624441c3153537` |
| `u10-02-characteristic-equation.en.png` | `sha256:b2451a392d912749e6a1c120c34f1ccbc9cb451714c1f41fa4e79d14107e2a58` |
| `u10-03-trace-determinant.de.png` | `sha256:255ce9a55bea2af54015ebc8b10e1375aa6cb4904ffa6147622f41cf33937478` |
| `u10-03-trace-determinant.en.png` | `sha256:ecd1a4b3d4a132d2de55b43683f085358cdec9a0c237172f12eca6565e24e8ba` |
| `u10-04-shift.de.png` | `sha256:d7005f273e89b60523d920a20e013f782737316c25c429d9b3aeae03caba004e` |
| `u10-04-shift.en.png` | `sha256:7c9a5021b7682c1fd82c8117a9130a9baa50ffbd3aab6e17f4372c37fb1d64e5` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its comics

# Independent reading of block 24: eigenvectors, characteristic equation and trace, with comics

The path still holds with the comics in place. The computed examples are all correct. I found two small things to fix, both in comic 1, and otherwise only notes.

## Closing questions, answered before comparing

| Comic | My answer | Page |
|---|---|---|
| 1 | Ru = (vᵀu)u = 5u; 2 + c = 0, so c = −2 | same |
| 2 | λ² − 4λ − 5 = 0, so λ = 5, −1; −8 + 4c = 0, so c = 2 | same |
| 3 | trace 7, λ₂ = 8, product −8 = det M | same |
| 4 | −5, −2, 1 on v₁, v₂, v₃; M + N has 10 on v₃ | same |

## Recomputation

I checked the numbers and formulas in titles, sentences, alternative texts, core ideas, panel texts, pictures in both languages and package entries.

**Comic 1** (findings F1–F6)
- A = [[4,1],[2,3]] sends (0,1) to (1,3), (1,1) to (5,5) and (1,−2) to (2,−4). So λ = 5 and 2, matching trace 7 and determinant 10.
- P = ⅕[[4,2],[2,1]] keeps (2,1) and sends (1,−2) to 0.
- (1,2)(3,1)ᵀ = [[3,1],[6,2]], with vᵀu = 5 and M(1,−3) = 0.
- R(1,3) = (5,15) and R(1,−2) = 0.
- The statements on the zero vector, multiples, singularity and rank one agree with the lesson.

**Comic 2** (no finding)
- det(A − λI) = λ² − 3λ − 10 = (λ − 3/2)² − 49/4, so λ = 5, −2.
- A − 5I = [[−1,2],[3,−6]] kills (2,1). A + 2I = [[6,2],[3,1]] kills (1,−3).
- det(A − I) = −12.
- The triangular T has eigenvalues 3, −2, 4.
- M − 5I = [[−4,4],[2,−2]] kills (2,2).
- The statements on degree n, multiplicity, triangular matrices and singularity are correct. Both pictures show these values, with signs and subscripts correct.

**Comic 3** (findings F7–F9)
- A has trace 3, determinant −10 and eigenvalues 5, −2.
- For B: λ₃ = 8 − (2 − 3) = 9 and det B = 2·(−3)·9 = −54.
- For M: λ² − 7λ − 8 = (λ − 8)(λ + 1).
- The proof is right: λ = 0 gives the product, and every non-diagonal permutation term has degree at most n − 2. Exponents and subscripts in both pictures are correct.

**Comic 4** (findings F10–F14)
- A + 3I = [[7,2],[3,2]] has 8 on (2,1) and 1 on (1,−3).
- B = [[1,2],[1,2]] has 3 on (1,1) and 0 on (−2,1).
- D + B = [[4,2],[1,2]] has λ² − 6λ + 6 = 0, so λ = 3 ± √3, none of 0, 3, 6.
- D + D has 6 and 0.
- The page sentence with "exactly when Bx = αx" is true, since (A + B)x = λx + Bx.

## Fit, closing task, editions, path

- **Fit with the lessons:** notation, sign convention det(A − λI) and order match. The additions are "algebraic multiplicity" (F8) and λ(A + B) (F11). Neither stops a learner.
- **Closing task:** no comic uses a matrix of the task or states one of its answers, and none contradicts the scoring. Two examples run close to items 3 and 4 (F9, F14).
- **Editions:** the matrices, vectors, numbers and hypotheses agree. The differences in content I found are:
  - the drawing in comic 1 (F1, F3)
  - "Produktregel" against "product" (F7)
  - the wording in comic 4, panels 1 and 3 (F12, F13)
  - "(none shared!)", which appears only in the English picture of comic 4, although the German heading "Fremde Richtungen" carries the same point
  - "another 3×3 matrix N" in the English closing question of comic 4, where the German does not give the size, which M + N already fixes
  - "Genau, Mia!", only in the German picture of comic 3, with no mathematical content
- **Path:** the comics are optional, introduce no step that a lesson or the closing task depends on, and teach nothing wrong that a later step needs.

## Findings

**F1 · fix · Comic 1, German picture, panel 3, left drawing.**
- The box says "A · (0, 1) = (1, 3) kippt weg", but at this resolution I see no arrow for (0,1) along the y-axis.
- None of the arrows is labelled: one blue, two green on the rising diagonal, one green pointing down. A learner cannot see which vector turns into which.
- If the two diagonal arrows are (1,1) and its image, the longer one looks about 2.5 times as long, not 5 times.
- The English drawing labels (0,1), (1,3), (1,1) and (1,−2).

**F2 · fix · Comic 1, panel 1 speech bubble, both pictures.**
- The text is "Die meisten Vektoren drehen weg" / "Most vectors get knocked off their line".
- This needs A not to be a multiple of I. For A = 2I no vector leaves its line, and comic 4 itself says every nonzero vector is an eigenvector of I.
- The error is minor. The lesson's wording, that multiplication by A *can* change the direction, would repair it.

**F3 · note · Comic 1, English picture, panel 3.**
- The labelled arrows are not to scale. (1,1), (1,3) and (1,−2) should all end at the same x-position.
- Taking (1,1) as the unit, I estimate that "(1, 3)" ends near (0.75, 2.1) and "(1, −2)" near (0.8, −1.5). The directions are roughly right.

**F4 · note · Comic 1, panel 1 card, both pictures.**
- "λ = 0 ⇔ A ist singulär / A is singular" leaves out "is an eigenvalue".
- Read literally it fails: a singular projection also has λ = 1. The text fields state it correctly.

**F5 · note · Comic 1, panel 3, right box, both pictures.**
- "(λ = 0 in N(P))" puts the eigenvalue in the nullspace. It is the vector (1,−2) that lies in N(P).

**F6 · note · Comic 1, title, both languages and package entry.**
- "ganz ohne Formel" / "Without Any Formula", while the comic works with Ax = λx and λ = vᵀu. What is meant is "without a determinant".

**F7 · note · Comic 3, German picture, panel 3.**
- "det A = λ₁ · … · λₙ (Produktregel!)".
- In this course "Produktregel" already names det AB = (det A)(det B), which is not the reason here. The English says "(product!)".

**F8 · note · Comic 3, texts, pictures and package entry.**
- "algebraic multiplicity" is not defined in the lesson or the prior knowledge, which say "counted with repetition" / "so oft, wie er vorkommt". The context makes the meaning guessable.

**F9 · note · Comic 3, panel 3, matrix B, against closing item 3.**
- The comic has diagonal 4, −1, 5 with two known eigenvalues. The task has diagonal 2, −1, 5 with two known eigenvalues.
- It is a near-template for 0.5 points. The answers differ (9 and −54 against 2 and 6).

**F10 · note · Comic 4, package entry, both languages.**
- "addieren sich Eigenwerte nur entlang gemeinsamer Eigenvektoren" / "eigenvalues add only along shared eigenvectors".
- Read line by line, this agrees with the page sentence. Read as "a sum is an eigenvalue only if there is a shared eigenvector", it is false.
- Counterexample: A = diag(0,1,2), and B with rows (0,0,0), (1,0,1), (0,1,0). A, B and A + B all have eigenvalue 0 = 0 + 0, but Be₁, Be₂ and Be₃ are not multiples of e₁, e₂ and e₃, so there is no shared eigenvector.

**F11 · note · Comic 4, panel 1 card in both pictures, and package entry.**
- "λ(A + B) ≠ λ(A) + λ(B)" uses a notation the course never introduces, as if each matrix had one eigenvalue. "In general" keeps the claim from being wrong.

**F12 · note · Comic 4, panel 1 speech bubble.**
- "Eine andere Matrix B hat meist ganz andere Eigenrichtungen" follows a sentence about I only. No direction can differ from those of I; the comparison meant is with A.
- The English "a second matrix B usually points along totally different lines" also drops "eigen".

**F13 · note · Comic 4, English picture, panel 3.**
- "Zero determinant work" can be misread as "the determinant is zero". The German "Ohne neue Determinante" is clear.

**F14 · note · Comic 4, panel 3, D + B against D + D, and closing item 4.**
- Rescaling to F = D/3 + I and G = B/3 + I gives eigenvalues 1 and 2 each, and F + G has 3 ± √3/3.
- The lesson's own pair allows the same step, so the comic gives away nothing beyond the lesson.

Comics correct: no
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 1

- **F1 (fix)**: German picture, panel 3: the drawing is redrawn to scale and labelled. (0,1), (1,3), (1,1) and (1,−2) start at the origin with one common unit, and both eigenlines are dashed. The image (5,5) is not drawn; the line below states it.
- **F2 (fix)**: Both pictures, panel 1 bubble: "Vektoren können wegdrehen: Ein Eigenvektor …" / "Vectors can get knocked off their line. …".
- **F3 (note)**: English picture, panel 3: redrawn to scale in the same way.
- **F4 (note)**: Both pictures, panel 1 card: "Eigenwert 0 ⇔ A ist singulär" / "Some λ = 0 ⇔ A is singular".
- **F5 (note)**: Both pictures, panel 3 right: "(λ = 0: Nullraum)" / "(λ = 0: nullspace)".
- **F6 (note)**: Left. The title names the approach of the comic; the texts say "without a determinant".
- **F7 (note)**: German picture of comic 3, panel 3: "(Produkt!)".
- **F8 (note)**: Left. The context makes the meaning clear, as you say.
- **F9 (note)**: Left. The numbers and the answers differ.
- **F10 (note)**: Package sentence of comic 4, both languages: "Bei A + B addieren sich zwei Eigenwerte, wenn sie einen gemeinsamen Eigenvektor haben" / "For A + B, two eigenvalues add when they share an eigenvector".
- **F11 (note)**: Left. "In general" and the examples make the meaning clear.
- **F12 (note)**: Both pictures of comic 4, panel 1 bubble: "B hat aber meist andere Eigenrichtungen als A!" / "while a matrix B usually has other eigendirections than A!".
- **F13 (note)**: English picture of comic 4, panel 3: "No new determinant:".
- **F14 (note)**: Left. The comic gives away nothing beyond the lesson, as you say.

## Call 2 · the corrections

# Check of the corrections, block 24

All findings labelled *fix* are resolved, and I found no new mathematical error. There is one new cosmetic note.

## 1. Earlier findings

| Finding | Status | What the text and picture show now |
|---|---|---|
| **F1** (fix), German drawing | **resolved** | (0, 1), (1, 3), (1, 1) and (1, −2) are all labelled and start at the origin. By eye they share one unit on both axes. The dashed lines have slopes 1 and −2, so they are the two eigenlines. The blue pair shows the vector that turns, the green pair the eigenvectors. |
| **F2** (fix), "most vectors" | **resolved** | "Vektoren können wegdrehen" and "Vectors can get knocked off their line" no longer claim anything false for A = 2I. |
| **F3** (note), English drawing | **resolved** | (1, 1), (1, 3) and (1, −2) end at the same x-position, at heights 1, 3 and −2. |
| **F4** (note), "λ = 0 ⇔ singular" | **resolved** | "Eigenwert 0 ⇔ A ist singulär" and "Some λ = 0 ⇔ A is singular" say that 0 occurs as an eigenvalue. |
| **F5** (note), "λ = 0 in N(P)" | **resolved** | "(λ = 0: Nullraum)" and "(λ = 0: nullspace)" no longer put the eigenvalue in the nullspace. |
| **F6** (note), "without any formula" | **left as a note** | Acceptable. It is loose title wording, and the texts below say that no determinant is needed. |
| **F7** (note), "Produktregel" | **resolved** | The German picture now says "(Produkt!)". |
| **F8** (note), "algebraic multiplicity" | **left as a note** | Acceptable. The context makes the meaning guessable. |
| **F9** (note), matrix B near closing item 3 | **left as a note** | Acceptable. The numbers and answers differ (9 and −54 against 2 and 6). |
| **F10** (note), "add only along shared eigenvectors" | **resolved** | Both package sentences now state a sufficient condition ("wenn" / "when") without "only". This is true: Ax = λx and Bx = αx give (A + B)x = (λ + α)x. |
| **F11** (note), λ(A + B) notation | **left as a note** | Acceptable. "In general" keeps the claim from being wrong. |
| **F12** (note), comparison with I | **resolved** | Both bubbles now compare the eigendirections of B with those of A. |
| **F13** (note), "Zero determinant work" | **resolved** | The English picture says "No new determinant:". |
| **F14** (note), D + B and closing item 4 | **left as a note** | Acceptable. It gives away nothing beyond the lesson. |

## 2. New errors

I recomputed the content of the corrected pictures.

- **Comic 1:**
  - A(0, 1) = (1, 3), A(1, 1) = (5, 5) and A(1, −2) = (2, −4).
  - P(2, 1) = (2, 1) and P(1, −2) = 0.
  - M = [[3, 1], [6, 2]], Mu = (5, 10) = 5u and M(1, −3) = 0.
  - The transposes in u·vᵀ and vᵀu are in place.
- **Comic 3, German:**
  - The trace of A is 3 and det A = −10.
  - For B, λ₃ = 8 − (−1) = 9 and det B = 2·(−3)·9 = −54.
  - The exponents n−1 and n−2 and the subscripts are correct.
  - For M in panel 4, λ₂ = 7 − (−1) = 8 and the product is −8.
- **Comic 4:**
  - A + 3I = [[7, 2], [3, 2]] has eigenvalues 8 and 1 on (2, 1) and (1, −3).
  - det(D + B − λI) = (4 − λ)(2 − λ) − 2 = λ² − 6λ + 6, so λ = 3 ± √3.
  - D + D has eigenvalues 6 and 0.
  - M − 3I has eigenvalues −5, −2 and 1, and M + N has 10 on v₃.

**N1 · note · Comic 1, German picture, panel 3, right box, projection lines.** The first line ends in a separator "|" with nothing after it. A second, faint bar stands before "(λ = 0: Nullraum)" and looks like a leftover. No symbol or value is affected. The English picture has a clean two-column layout.

A matter of taste, not a finding: "Vektoren können sich wegdrehen" would be smoother German than "Vektoren können wegdrehen".

## 3. Two editions

The German and English comics state the same mathematics, with the same matrices, vectors, numbers and hypotheses, in text, pictures and package entries. The corrected places match: the comic 1 drawings, the singularity line, the nullspace remark, the comic 4 bubble about B and A, and the package sentence of comic 4.

The remaining differences I saw carry no mathematics: arrow colours, highlighting, name labels, and "(none shared!)", which the German heading "Fremde Richtungen" covers.

## 4. Path

The path can be walked with the comics as they are now. They are optional, add no step that a lesson or the closing task depends on, and teach nothing wrong. The corrections bring in no matrix or answer from the closing task.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed
