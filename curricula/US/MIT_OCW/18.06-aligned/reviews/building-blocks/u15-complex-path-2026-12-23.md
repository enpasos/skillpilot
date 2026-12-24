# Reading of the path with the new idea comics · Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen

| | |
|---|---|
| Block | Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen (`864ba1c6-4412-5295-a85c-6e57f4e05006`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:aecf107d3cc7e32dadb061e5208b4475fd208477018b6bd86936e4e365ffef3e` |
| comicsSha256 | `sha256:cbba4b3838bcab22de002216fb69210e3c792682b2dd2fc39f58b24e90fc34c1` |
| priorKnowledgeSha256 | `sha256:f1ff525f54a3de0271529dec06329d2bfd1de84f61c299d34ab1af851fec04fc` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | Idea comics were added to all three goals (pull request #625): u15-01-complex-numbers, u15-02-complex-vectors and u15-03-hermitian-matrices. The rest of the block has not changed since the [reading of 21 December 2026](u15-complex-path-2026-12-21.md). |
| Method | Claude Code 2.1.356, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the full prior knowledge in both languages, the German grading packet B, the package entries of the comics, and every new comic as a picture in both languages (comicsSha256 `sha256:8018a37156fb57faa1925d81a12d086bdc5fcb0d94c4ebf5b18448baf284b146`). Call 2 got that answer, what was done with each finding, the corrected packet A in both languages, the package entries and all pictures of the comics (the comicsSha256 above). |

The pictures the reader confirmed, all in `comics/u15/`:

| Picture | SHA-256 |
|---|---|
| `u15-01-complex-numbers.de.png` | `sha256:4d6bdabe82bd930ea8f03fb00ac4c1f951317e60743e3cb642ea3dd06c13c89d` |
| `u15-01-complex-numbers.en.png` | `sha256:8036f006b8058e2c5ee069eec310549d67c0f7ea186c7da9a5ad094e9939ec0e` |
| `u15-02-complex-vectors.de.png` | `sha256:989029e8ffc471d8890a84cae60ece77d941ed7c7d294d96e8803e135251da57` |
| `u15-02-complex-vectors.en.png` | `sha256:2b40137ca852c647ac6cd33694060a192ffeb7bd59ba34acd3b72325c207e5b3` |
| `u15-03-hermitian-matrices.de.png` | `sha256:717421335bda58718fb129849147bc986af0155050911ee18689a1296983cf37` |
| `u15-03-hermitian-matrices.en.png` | `sha256:8b243ba631d20369498d74f3f7613d352eaacff2746ed651f728ce5f42ffc4ef` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comics

# Review: idea comics for building block 36, complex numbers, vectors and Hermitian matrices

**Result:** the path can still be walked, but the comics are not yet correct. I found no blocking defect. I found seven items to fix: false or misreadable statements in pictures and package entries.

The closing-question answers are printed beside the questions in the packet, so my solutions were independent recomputations, not blind attempts. I did not check links, licences or the printed sheet the package mentions.

## Comic 1: complex numbers

**Recomputed, all correct** (apart from the findings below):

| Item | Result |
|---|---|
| (4+3i)/(2−i) | (5+10i)/5 = 1+2i; back-product (2−i)(1+2i) = 4+3i |
| (4+3i)(2−i) | 11+2i; squared modulus 125 = 25·5 |
| λ²−2λ+10 = 0 | (λ−1)² = −9, so λ = 1±3i |
| Fourth roots | w = i; powers 1, i, −1, −i; conjugate of w is −i = i³ = 1/i |
| Cube roots | w² = (−1−i√3)/2 = w̄; squared modulus 1/4+3/4 = 1 |
| z³ = −8 | −2, −2w = 1−i√3, −2w² = 1+i√3 |
| Closing question | \|z₁\| = 5√2; z₁/z₂ = (15−5i)/5 = 3−i; back-product 7+i; λ = −2±5i; z = 3, 3i, −3, −3i |

The general claims in the sentence, core idea and alternative text (conjugation rules, division, completing the square, roots of unity) match the lesson.

**Findings**

- **F1 (fix), package entry, both languages.** "w = exp(2πi/n) dreht z₀ⁿ = c ≠ 0 zu allen n Lösungen z₀wᵏ" / "rotates z₀ⁿ = c ≠ 0 into all n roots". w rotates a solution z₀, not the equation or the number c. Read literally with c = −8, rotating c gives −8, 4−4i√3 and 4+4i√3, none of which solves z³ = −8. It should read "rotates one solution z₀ of zⁿ = c ≠ 0 into …". This is the sentence the coach receives.
- **F2 (fix), English picture, panel 1, "Real quadratic".** It shows "λ = r ± s-i". The mark between s and i looks like a hyphen, not a multiplication dot, so it reads r ± s − i. The German picture has a clear "d·i".
- **F3 (fix), English picture, panel 4, student bubble.** "putting ū on top and |u|² below clears every i". This is false as written: the comic's own quotient 1+2i still contains i. The German says "jedes i **im Nenner**".
- **F4 (note), panel 1, box zⁿ = 1.** English says "n equally spaced points". German says only "n Punkte … auf dem Einheitskreis" and drops the equal spacing.
- **F5 (note), panel 1, quadratic.** German writes (λ+p/2)² = −d². English writes (λ−r)² = −s² with "r, s real". The two are mathematically equivalent. The English form departs from its own core idea and from the lesson, where s denotes the sum of a conjugate pair.
- **F6 (note), both pictures, panel 1.** "a, b real" is missing, and zz̄ = a²+b² needs it. The sentence under the picture states it.
- **F7 (note), both pictures, panel 3.** "|w₃|² = 1 ⇒ w₃³ = w₃·w̄₃ = 1". The step relies on w₃² = w̄₃ from the line above. The arrow suggests that lying on the unit circle is enough, but |i| = 1 and i³ ≠ 1.
- **F8 (note), German picture, wording.**
  - Panel 4: "löse λ² + … = 0 und alle vier Lösungen von z⁴ = 81" lacks a verb such as "bestimme".
  - Panels 1 and 3: "gegen Uhrzeigersinn" should be "gegen den Uhrzeigersinn".
  - Panel 2: Mia is never named, although the text says "Mias Denkanstoß" and the English picture labels her.

## Comic 2: complex vectors and unitary matrices

**Recomputed, all correct** (apart from the findings below):

| Item | Result |
|---|---|
| x = (1−2i, 2), y = (2i, 2−i) | both squared lengths 9; xᴴy = (−4+2i)+(4−2i) = 0 |
| Sum and plain product | x+y = (1, 4−i), squared length 18; xᵀy = 8 |
| A = [[2,−2],[1,4]] | trace 6, det 10, λ = 3±i; A(2, −1−i) = (6+2i, −2−4i) = (3+i)(2, −1−i); conjugate pair correct |
| U = ⅓[[2+i, 2i],[2i, 2−i]] | column norms 1, inner product 0; Uᴴ = ⅓[[2−i, −2i],[−2i, 2+i]] |
| Uz = (3, 0) | z = (2−i, −2i); Uz gives (3, 0); squared length 9 |
| Closing question | squared lengths of a and b are 6; aᴴb = (2−2i)+(−2+2i) = 0; U⁻¹ = (1/√2)[[1,−i],[−i,1]]; z = (1, −i) |

The sentence, alternative text, package entry and core idea agree with the lesson.

**Findings**

- **F9 (fix), both pictures, panel 1, robot bubble.** "Erst Konjugieren macht x̄ₖxₖ = |xₖ|² positiv" / "Conjugating makes … positive". This is false for xₖ = 0, for example in x = (0, 1). The lesson correctly says "never negative". Only the whole sum is positive, and only for x ≠ 0.
- **F10 (fix), English picture, panel 3.** "(xᵀy = 8 is wrong!)". In fact xᵀy is 8. What is wrong is using it as the inner product. The German "wäre falsch" conveys this better. A wording such as "xᵀy = 8 would wrongly say: not orthogonal" fixes it.
- **F11 (note), panel 3, "Pythagoras check ✓".** In ℂⁿ this does not test orthogonality, because ‖x+y‖² = ‖x‖²+‖y‖²+2 Re(xᴴy). With x = 1 and y = i it holds (2 = 1+1), yet xᴴy = i. The prior knowledge teaches an "exactly when" for real vectors, so "consequence" would be safer than "check".
- **F12 (note), panel 1, unitary box.** English says "Preserves lengths & angles". German mentions only ‖Ux‖ = ‖x‖. The lesson speaks of inner products and defines no angle between complex vectors.
- **F13 (note), panel 1.**
  - "Ax = (p+qi)x ⇒ Ax̄ = (p−qi)x̄" does not say that p and q are real, and it replaces the lesson's λ and λ̄.
  - In German, the parenthesis opened at "(ohne Elimination!" also encloses ‖Ux‖ = ‖x‖ and |λ| = 1, which have nothing to do with elimination.
- **F14 (note), core idea, both languages.** The projection p = (aᴴb/aᴴa)a appears without "a ≠ 0".

## Comic 3: Hermitian matrices

**Recomputed, all correct** (apart from the findings below):

| Item | Result |
|---|---|
| H = [[6, 1−2i],[1+2i, 2]], z = (1, i) | Hz = (8+i, 1+4i); zᴴHz = 12 |
| Eigenvalues | λ²−8λ+7 = (λ−7)(λ−1) |
| Eigenvectors | Hx₁ = 7x₁, Hx₂ = x₂, x₁ᴴx₂ = 0, both squared lengths 6 |
| Factorisation | 7u₁u₁ᴴ + u₂u₂ᴴ = ⅙[[36, 6−12i],[6+12i, 12]] = H |
| S = [[1,i],[i,1]] | Sᵀ = S, Sᴴ ≠ S, eigenvalues 1±i |
| Closing question | Mz = (2+2i, 2−2i); zᴴMz = 0; λ = 4, −2; eigenvectors (2+i, 1) and (−1, 2−i) are orthogonal; 4u₁u₁ᴴ − 2u₂u₂ᴴ = M |

The proofs in panel 1 and the core idea, the statement on Bᴴ = −B and the package entry are correct.

**Findings**

- **F15 (fix), both pictures, panel 3, right box.** "Sᴴ ≠ S ⇒ Eigenwerte 1±i ∉ ℝ", followed by "Erst Aᴴ = A garantiert reelle λ" / "Only Aᴴ = A guarantees real λ".
  - The implication is false. [[i,1],[1,−i]] is symmetric and not Hermitian, with trace 0 and det 0, so both eigenvalues are 0.
  - [[6,1],[−12,−1]] from the prior knowledge is not Hermitian and has eigenvalues 3 and 2.
  - "Only" is also too strong: a triangular matrix with real diagonal is guaranteed real eigenvalues without being Hermitian.
  - The right statement is that Sᵀ = S alone does not guarantee real eigenvalues; here they are 1±i.
  - I rate this fix, not blocking, because the lesson claims only one direction and the learner already knows counterexamples.
- **F16 (fix), both pictures, panel 3, robot bubble.** "|1−2i|² = 5 cancels every i from the eigenvalues **and inner product**." It does explain the eigenvalues. It plays no part in the inner product: x₁ᴴx₂ = −(1+2i)+(1+2i) = 0.
- **F17 (note), panel 2 and panel 4 wording.**
  - S appears in panel 2 before panel 3 defines it, and the prior knowledge uses S for the eigenvector matrix.
  - The question does not say that 1−2i and 1+2i sit in mirrored positions beside a real diagonal.
  - "unitary eigenbasis U" mixes a basis with a matrix.
  - The name "skew-Hermitian" is not in the lesson, but the panel defines it, so it is harmless.

## Legibility

- **F18 (note).** I cannot read these characters with certainty; please check them at full resolution.
  - Comic 3, English, panel 3: the subscript on the first x in "Orthogonal: x₁ᴴx₂" may look like "i" instead of "1". If it is an i, treat this as a fix.
  - Comic 1, English, panel 1: the π in exp(2πi/n) looks slightly irregular.
  - Comic 2, English, panel 4: the dot in "(1/√2)·U₀" in the robot bubble looks irregular.
  - Comic 2, German, panel 4: there may be a stray mark at the √2 on the sign.

## Closing task, editions and path

**Closing task.** No comic contradicts the task or its scoring, and none reuses its matrices or numbers.

- **F19 (note).** Comic 3 shows both general proofs that step `he-orth` asks for. The lesson and card already contain them, so nothing new is given away.

**Editions.** The numbers in the worked examples and questions agree. The content differences are F2, F3, F4, F5, F10 and F12. There are also two small ones in comic 1:
- In the panel 3 bubble, German says w₃ rotates z₀, while English says the cube roots of unity do.
- In the panel 4 bubble, English adds "without missing one".

**Path.** The comics are optional and introduce no step that the lessons do not support. Nothing in them leaves a learner stuck.

- **F20 (note).** Each comic is a dense summary of several ideas rather than one idea. For example, comic 3 has three proofs, the spectral theorem, the case Bᴴ = −B and a counterexample. A learner can follow it, but the main point is harder to pick out.

## All findings

| No. | Label | Place | Short description |
|---|---|---|---|
| F1 | fix | Comic 1, package, DE and EN | w "rotates z₀ⁿ = c" instead of a solution z₀ |
| F2 | fix | Comic 1, EN picture, panel 1 | "s-i" reads as s − i |
| F3 | fix | Comic 1, EN picture, panel 4 | "clears every i" lacks "in the denominator" |
| F4 | note | Comic 1, DE picture, panel 1 | equal spacing missing |
| F5 | note | Comic 1, panel 1 | different quadratic notation in the two editions |
| F6 | note | Comic 1, pictures, panel 1 | "a, b real" missing |
| F7 | note | Comic 1, pictures, panel 3 | ⇒ hides the premise w₃² = w̄₃ |
| F8 | note | Comic 1, DE picture | missing verb and article; Mia unnamed |
| F9 | fix | Comic 2, pictures, panel 1 | \|xₖ\|² called positive, false for xₖ = 0 |
| F10 | fix | Comic 2, EN picture, panel 3 | "xᵀy = 8 is wrong" |
| F11 | note | Comic 2, panel 3 | Pythagoras is no orthogonality check in ℂⁿ |
| F12 | note | Comic 2, panel 1 | "angles" only in English |
| F13 | note | Comic 2, panel 1 | p, q not declared real; German parenthesis |
| F14 | note | Comic 2, core idea | a ≠ 0 missing |
| F15 | fix | Comic 3, pictures, panel 3 | false implication "Sᴴ ≠ S ⇒ nonreal"; overstated "only" |
| F16 | fix | Comic 3, pictures, panel 3 | \|1−2i\|² does not act in the inner product |
| F17 | note | Comic 3, panels 2 and 4 | S used before definition; wording |
| F18 | note | Several pictures | characters to check at full resolution |
| F19 | note | Comic 3, closing task | proofs repeated from the lesson |
| F20 | note | All comics | several ideas per comic |

Comics correct: no
Editions of the comics: not equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 1

- **F1 (fix)**: Package sentence of comic 1, both languages: "dreht eine Lösung z₀ von zⁿ = c ≠ 0 zu allen n Lösungen z₀wᵏ" / "rotates one root z₀ of zⁿ = c ≠ 0 into all n roots z₀wᵏ".
- **F2 (fix)**: English picture, panel 1: the mark between s and i was a malformed dot. It is now a multiplication dot: "λ = r ± s·i".
- **F3 (fix)**: English picture, panel 4, Mia's bubble: "Nice: ū on top, |u|² below: a real denominator, and z₀·wᵏ lists all n roots without missing one!"
- **F4 (note)**: Left. The page text and the drawing show the equal spacing.
- **F5 (note)**: Left. Both forms are correct, and each picture uses one form throughout.
- **F6 (note)**: Left. The sentence under the picture states a, b real.
- **F7 (note)**: Left. The needed line w₃² = w̄₃ stands directly above.
- **F8 (note)**: German picture: Pilot's bubble in panel 4 now ends "… löse λ² + 4λ + 29 = 0 und bestimme alle vier Lösungen von z⁴ = 81!", and both places read "gegen den Uhrzeigersinn". Mia stays without a name plate.
- **F9 (fix)**: Both pictures, panel 1, robot bubble: "Erst Konjugieren liefert x̄ₖxₖ = |xₖ|² ≥ 0" / "Conjugating gives x̄ₖxₖ = |xₖ|² ≥ 0".
- **F10 (fix)**: English picture, panel 3: "(xᵀy = 8 would be wrong!)", as in German.
- **F11 (note)**: Left. The orthogonality itself is computed in the line above with xᴴy = 0; the line shows the consequence for the lengths.
- **F12 (note)**: English picture, panel 1: "Preserves all lengths :" instead of "lengths & angles".
- **F13 (note)**: German picture, panel 1: the parenthesis now closes after "(ohne Elimination!)", and the line on length and |λ| = 1 stands outside it. p, q real is left; λ = p + qi names real and imaginary part.
- **F14 (note)**: Core idea of comic 2, both languages: "($\mathbf{a} \neq \mathbf{0}$)" added to the projection formula.
- **F15 (fix)**: Both pictures, panel 3, right box: the arrow is gone ("Sᴴ ≠ S:  Eigenwerte 1 ± i ∉ ℝ!" / "Sᴴ ≠ S:  eigenvalues 1 ± i ∉ ℝ!"), and the last line now says "(Sᵀ = S allein garantiert keine reellen λ!)" / "(Sᵀ = S alone does not guarantee real λ!)".
- **F16 (fix)**: Both pictures, panel 3, robot bubble: "Links hält |1 − 2i|² = 5 beide Eigenwerte reell, und es ist x₁ᴴx₂ = 0; rechts zerlegt unitäres U die Matrix H in UΛUᴴ!" / "On the left, |1 − 2i|² = 5 keeps both eigenvalues real, and x₁ᴴx₂ = 0. On the right, unitary U factors H as UΛUᴴ!"
- **F17 (note)**: Left.
- **F18 (note)**: All four places were checked at full resolution and set anew: the subscript 1 in x₁ᴴx₂ (comic 3, English), the π (comic 1, English), the dot in (1/√2)·U₀ (comic 2, English), and the stray gray mark above √2 on the sign (comic 2, German).
- **F19 (note)**: Left. The lesson contains both proofs, as you say.
- **F20 (note)**: Left.

## Call 2 · the corrections

# Check of the corrections: block 36, idea comics

**Result:** all seven *fix* findings are resolved. I found no new blocking or fix item, only some cosmetic points.

## 1. My findings

| No. | Verdict | Why |
|---|---|---|
| F1 (fix) | **resolved** | Both package sentences now rotate "eine Lösung z₀" / "one root z₀" of zⁿ = c ≠ 0 into z₀wᵏ. The page sentences say the same. |
| F2 (fix) | **resolved** | The English panel 1 reads "λ = r ± s·i (r, s real)", with a clear multiplication dot. |
| F3 (fix) | **resolved** | The English bubble now says "a real denominator". It no longer claims that every i disappears. |
| F4 (note) | **left as a note**, acceptable | The German picture's claim is true, and the core idea on the page states the equal spacing. One reason given for leaving it is wrong: neither edition has a drawing of the unit circle, so no drawing shows the spacing. |
| F5 (note) | **left as a note**, acceptable | (λ+p/2)² = −d² and (λ−r)² = −s² say the same thing, with r = −p/2 and s = d. |
| F6 (note) | **left as a note**, acceptable | "a, b ∈ R" is in the sentence, core idea and package entry. |
| F7 (note) | **left as a note**, acceptable | w₃² = w̄₃ stands directly above, so w₃³ = w₃·w₃² = w₃·w̄₃ = 1 is justified. |
| F8 (note) | **resolved** (verb, article); the name is **left as a note**, acceptable | The German picture has "bestimme alle vier Lösungen" and "gegen den Uhrzeigersinn" in panels 1 and 3. Mia still has no name plate, which hinders no one. |
| F9 (fix) | **resolved** | Both bubbles show x̄ₖxₖ = \|xₖ\|² ≥ 0, with the bar on the first factor. |
| F10 (fix) | **resolved** | The English panel reads "(xᵀy = 8 would be wrong!)", matching the German. |
| F11 (note) | **left as a note**, acceptable | Orthogonality is established by xᴴy = 0 in the line above. The Pythagoras line is a true consistency check there. |
| F12 (note) | **resolved** | The English box says "Preserves all lengths". "Angles" is gone. |
| F13 (note) | parenthesis **resolved**; p, q **left as a note**, acceptable | The German parenthesis closes after "ohne Elimination!". The picture does not contain "λ = p + qi", contrary to the reason given; it shows only (p+qi). The usual convention for p+qi and the general λ, λ̄ form in the core idea make this tolerable. |
| F14 (note) | **resolved** | Both core ideas now add (a ≠ 0). |
| F15 (fix) | **resolved** | The arrow and "Only Aᴴ = A" are gone. "Sᵀ = S alone does not guarantee real λ" is true, and det(S−λI) = (1−λ)² + 1 = 0 gives 1 ± i. |
| F16 (fix) | **resolved** | \|1−2i\|² is now tied only to the eigenvalues, and x₁ᴴx₂ = 0 is stated separately, in both editions. |
| F17 (note) | **left as a note**, acceptable | These are matters of order and wording. None makes a computation or proof wrong. |
| F18 (note) | **resolved** | The subscript 1, the π, the dot in (1/√2)·U₀ and the area above √2 all read cleanly in the pictures shown. |
| F19 (note) | **left as a note**, acceptable | The lesson already contains both proofs. |
| F20 (note) | **left as a note**, acceptable | This concerns density, not correctness. |

## 2. New errors

I found none in the mathematics. I rechecked these in the current pictures:

| Comic | Rechecked | Result |
|---|---|---|
| 1 | (4+3i)(2−i) = 11+2i; (4+3i)/(2−i) = 1+2i; λ = 1±3i; −2w₃ = 1−i√3; −2w₃² = 1+i√3 | correct |
| 1, question | 5√2; 3−i; −2±5i; ±3, ±3i | correct |
| 2 | xᴴy = (−4+2i)+(4−2i) = 0; ‖x+y‖² = 1+17 = 18; xᵀy = 8; λ = 3±i; Uz = (3,0) solved by (2−i, −2i) | correct |
| 3 | zᴴHz = 12; λ = 7, 1; x₁ᴴx₂ = 0; eigenvalues of S = 1±i | correct |
| 3, question | zᴴMz = 0; λ = 4, −2; eigenvectors (2+i, 1) and (−1, 2−i) | correct |

**N1 (note), layout and punctuation only.** I cannot tell whether these are new.
- Comic 1, panel 2, both editions: the right edge of Mia's speech bubble is cut off. The text is complete.
- Comic 2, English, panel 4 card: there is a stray colon after "b = (2, −1 − i)".
- Comic 3, English, panel 3: there is a superfluous comma after the matrix H, before "has real diagonal".

## 3. Two editions

The numbers, results and hypotheses now agree in pictures, page texts and package entries. The differences that remain do not change the mathematics:
- The quadratic is written with p, d in German and r, s in English (F5).
- "Equally spaced" appears in the English picture but not the German one; both pages state it (F4).
- In comic 1, the panel 3 and 4 bubbles are worded slightly differently.
- Only the English picture names Mia.

## 4. Path

The path can be walked with the comics as they are. They are optional, and I found nothing in them that would teach something wrong or leave a learner stuck. The closing task is unaffected: the comics reuse none of its matrices or numbers, and its identity with the earlier version rests on the program comparison you report. As before, I did not check links, licences or the printed sheet.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed
