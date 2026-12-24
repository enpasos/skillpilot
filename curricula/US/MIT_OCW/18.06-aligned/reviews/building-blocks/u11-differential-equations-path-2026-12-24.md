# Reading of the path with the corrected idea comics · $d\mathbf{u}/dt = A\mathbf{u}$ lösen

| | |
|---|---|
| Block | $d\mathbf{u}/dt = A\mathbf{u}$ lösen (`59134b59-0941-5d10-b1be-d343c6ba8b77`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:e6eacdd2ba57367b8f4ff490c6175ad27149b73a212850f265d846507218518e` |
| comicsSha256 | `sha256:1693008dfd9a30042150611f48db621cb6a6325d87039961035ba4835f4bfcc3` |
| priorKnowledgeSha256 | `sha256:bad9739fae568a6d3e5598fbcd680ae6ee898d1beaf787835205d6670259c387` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-24 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | The first reading of this block that included the pictures of its idea comics: u11-01-exponential, u11-02-solve-system, u11-03-matrix-exponential, u11-04-second-order. The rest of the block has not changed since the [reading of 21 December 2026](u11-differential-equations-path-2026-12-21.md). |
| Method | Claude Code 2.1.356, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the full prior knowledge in both languages, the German grading packet B, the package entries of the comics, and every comic as a picture in both languages (comicsSha256 `sha256:66bb5701fa5cfe18898e04a27efea44f2abc300e072fb2aa3cd9297ba88a2965`). Call 2 got that answer, what was done with each finding, the corrected packet A in both languages, the package entries and all pictures of the comics (the comicsSha256 above). |

The pictures the reader confirmed, all in `comics/u11/`:

| Picture | SHA-256 |
|---|---|
| `u11-01-exponential.de.png` | `sha256:bde86c5f592fe000c1820cc7235be40fc802a94736262fceb83fb3c0d2716c4a` |
| `u11-01-exponential.en.png` | `sha256:ffe38741d27de1740475a22a5e986ebb0dc5280038be4013393debaca26d7995` |
| `u11-02-solve-system.de.png` | `sha256:b704fd3809b4fa432429cb4d8e75780007e4d0298534fc46b8f9c0438bfb4d72` |
| `u11-02-solve-system.en.png` | `sha256:bb296011cc1ba2a007d86c3a21982b8e8e31ea4cb73d3b60665adcb2050cdcbb` |
| `u11-03-matrix-exponential.de.png` | `sha256:4a1df89aeab1567aa45045519c7d4878ebdae8ac5ff22e6a8a2794ab2ab5376a` |
| `u11-03-matrix-exponential.en.png` | `sha256:00889195cc89df83ef3ce86c70f79a1bfcd7eb74c1152949ff40883cfb866faa` |
| `u11-04-second-order.de.png` | `sha256:5ad2487776c955ca4de09b119d2e22243378f4e8e34d995c0286747b39c0222d` |
| `u11-04-second-order.en.png` | `sha256:7edc659ee3dde17b74e13a997b783995f0243eb5a97452464c5a9f5074975e30` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its comics

# Independent reading: block "Solving du/dt = Au", comics included

No finding is blocking. Four findings need a fix. F1, F3 and F4 are in the pictures, and F2 is in a package entry.

## Comic 1 · Exponential (u11-01)

**Closing question, my answer:** y(0) = 4 + 2 = 6 and y′(0) = −12 + 2 = −10. C = 8 and λ = −4/8 = −1/2. e^((4−a)t) decays exactly for a > 4. This matches the page.

**Recomputed**
- **Forward example:** y = 2e^(3t) + 5e^(−t) gives y(0) = 7 and y′(0) = 6 − 5 = 1.
- **Backward example:** C = −6 and −6λ = 3, so λ = −1/2. y = −6e^(−t/2) rises toward 0 and y′ = λy > 0.
- **Rules and limits:** e⁰ = 1, eᵃeᵇ = eᵃ⁺ᵇ, the derivative rule, the three long-run cases and e^(t/2) > 1 for t > 0 all hold.
- **Text fields:** title, sentence, alternative text and core idea hold. The package entry fails on uniqueness (F2).

**Pictures**
- The German panel 4 bubble shows the exponent of g with two t's (F1).
- The English panel 3 graph differs from the German one (F6).

**Fit with the lesson:** The hook λᵏ, |λ| < 1 and "U10" are not in this goal's lesson or the secured prior knowledge (F7). See also F5 and F8.

## Comic 2 · Solving the system (u11-02)

**Closing question, my answer:** 3c₁ + c₂ = 7 and c₁ − c₂ = 1 give c₁ = 2, c₂ = 1. So u = (6 + e^(−4t), 2 − e^(−4t)) → (6, 2). This matches.

**Recomputed**

| Matrix | Trace, det | Eigenpairs | Result |
|---|---|---|---|
| A = [[−2,2],[1,−3]] | −5, 4 | −1 on (2,1); −4 on (1,−1) | (5,1) = 2(2,1) + (1,−1), limit (0,0) |
| M₀ = [[−1,2],[1,−2]] | −3, 0 | 0 on (2,1); −3 on (1,−1) | limit (4,2) |
| H = [[0,2],[2,−3]] | −3, −4 | 1 on (2,1); −4 on (1,−2) | e^t(2,1) grows |
| B = [[−1,3],[1,−3]] | −4, 0 | 0 on (3,1); −4 on (1,−1) | limit (6,2) |

The 2×2 trace and determinant test, stated for real λ, is correct. Sentence, alternative text, core idea and package entry hold.

**Pictures:** All numbers, signs, subscripts and matrix entries read correctly in both languages.

**Findings:** Only notes (F7, F9, F10).

## Comic 3 · Matrix exponential (u11-03)

**Closing question, my answer:** The entry derivatives at 0 give M = [[−4,2],[−12,6]]. Trace 2 and det 0 give eigenvalues 0 and 2, so M is singular. The inverse of e^(Mt) is the same array with e^(−2t) in place of e^(2t). This matches.

**Recomputed**
- **A = [[1,−4],[2,−5]]:** A(2,1) = −(2,1) and A(1,1) = −3(1,1). det S = 1 and S⁻¹ = [[1,−1],[−1,2]]. The product S·diag(e^(−t), e^(−3t))·S⁻¹ reproduces all four printed entries and equals I at t = 0.
- **C = [[2,−2],[4,−4]]:** It follows from the derivatives of e^(Ct). Its eigenvalues are 0 and −2. With e^(Ct) = P₀ + e^(−2t)P₁, I get CP₀ = 0 and CP₁ = −2P₁.
- **M:** The same check gives MP₀ = 0 and MP₁ = 2P₁.
- **Text fields:** title, sentence, alternative text, core idea and package entry hold. "Never entrywise" is right for n ≥ 2, because entrywise exponentials give all ones at t = 0.

**Pictures:** Matrix entries and exponents are correct. The German panel 3 bubble says something false (F3). See also F11 to F15.

## Comic 4 · Second order (u11-04)

**Closing question, my answer:** A = [[1,6],[1,0]] with eigenpairs 3, (3,1) and −2, (−2,1). c₁ + c₂ = 5 and 3c₁ − 2c₂ = 5 give y = 3e^(3t) + 2e^(−2t). This matches.

**Recomputed**
- **Determinant:** det(A − λI) = λ² + bλ + k.
- **Worked example:** y″ + 5y′ + 6y = 0 has roots −2 and −3, weights 2 and −1, and u(0) = (−1,1). y = 2e^(−2t) − e^(−3t).
- **Backward example:** (−3·4 − k, 4) = 4·(4,1) gives k = −28. The other root is −7.
- **Text fields:** title, sentence, alternative text, core idea and package entry hold.

**Pictures:** Numbers and signs are correct. The wording about "every eigenvector" is not (F4).

## Two editions: differences in content

| Place | German | English |
|---|---|---|
| C1 panel 2 bubble | asks about the magnitude (Betrag) | "is it growing or decaying" |
| C1 panel 3 graph | no curve left of the y-axis | λ = 0 line continues to t < 0 |
| C1 panel 4 bubble | exponent λtt | λt |
| C1 stumbling block | cutoff at 0 "statt bei 1" | cutoff "shift to λ < 0" |
| C2 panel 1 bubble | "Differenzengleichungen" | "U10", adds "on its own line" |
| C2 panel 2 bubble | "warum explodiert" | "how can … still blow up" |
| C2 panel 3 bubble | "Spur-Falle" | "negative-determinant trap" (card: "Trace Trap") |
| C2 panel 3 description | H grows from the start (2,1) | any part along (2,1) blows up |
| C2 package | "genau für λᵢ < 0" | "iff all λᵢ < 0" |
| C3 panel 3 bubble | a singular C becomes invertible "im Exponential" | exp(Ct) stays invertible |
| C3 panel 3 cards | "t → −t"; vectors as (2,1) | "replace t by −t"; [2,1]ᵀ |
| C3 panel 4 bubble | no restriction on the method | "without inverting a 2×2 matrix" |
| C4 panel 1 bubble | y″ leads to a 2×2 system | turns y″ into a "matrix" |
| C4 panels 2 and 4 | "immer v = (λ, 1)" | "every eigenvector" is (λ, 1) |
| C4 package | "Eigenvektoren v = (λ, 1)" | "automatic eigenvectors" |

## Closing task and path

No comic repeats a matrix, signal or equation of the closing task, or states one of its answers.

| Comic | Comic's case | Closing task's case |
|---|---|---|
| 1 | C = −6, λ = −1/2 | For f_s, C = −6 means s = 3 and λ = 0, so there is no overlap |
| 2 | limit (6,2) | limit (12,2) |
| 3 | matrices A, C, M | [[4,−15],[2,−7]] and B = [[4,1],[−20,−5]] |
| 4 | k = −28 | k = −15 |

The comics practise the same methods as the lessons and contradict nothing in the scoring. The path from the first question to the closing task can still be walked. The one place where a learner could carry something wrong into item 1 is F5, and panel 3 of that comic states the needed hypothesis.

## Findings

**F1 · fix** · C1, German, panel 4, Pilot's bubble (picture).
It reads "g(t) = C · e^(λtt)", with two t's in the exponent as I read it. That means e^(λt²), for which g′(0) = 0, so g′(0) = −4 would be impossible. The English picture and the page text have e^(λt).

**F2 · fix** · C1, both languages, package sentence.
"Aus d/dt e^(λt) = λ·e^(λt) und e⁰ = 1 folgt eindeutig y(t) = C·e^(λt)" and "From … and e⁰ = 1, y(t) = C·e^(λt) uniquely solves …". These two facts show only that Ce^(λt) is *a* solution. Uniqueness does not follow from them. The lesson and the comic's core idea call it a separate theorem, used without proof.

**F3 · fix** · C3, German, panel 3, Pilot's bubble (picture).
"rechts macht e⁰ = 1 selbst ein singuläres C im Exponential invertierbar!" This says that C becomes invertible. It does not: det C = 2·(−4) − (−2)·4 = 0. What is invertible is e^(Ct). The English bubble says this correctly.

**F4 · fix** · C4, panels 2 and 4 (picture).
- English: "why does every eigenvector automatically look like (λ, 1)" and "so every eigenvector is (λ, 1)!" This is false. For A = [[1,6],[1,0]], A(6,2) = (18,6) = 3·(6,2), so (6,2) is an eigenvector too.
- German: "warum gilt immer v = (λ, 1)?" and "koppelt … automatisch zu v = (λ, 1)" invite the same reading.
- The correct statement is that every eigenvector is a nonzero multiple of (λ, 1), so (λ, 1) *can be chosen*. The page's core idea and stumbling block say "choose".

**F5 · note** · C1, both languages, panel 2 and stumbling block.
The question "y(0) = −6, y′(0) = +3: growing or decaying?" does not say that y = Ce^(λt). Without that, the data do not decide. y = −2.5e^(3t) − 3.5e^(−3t) has y(0) = −6 and y′(0) = −7.5 + 10.5 = 3, yet its magnitude eventually grows without bound. Panel 3 supplies the form. Adding it to the question would protect item 1 of the closing task, which turns on exactly this point.

**F6 · note** · C1, English, panel 3 graph.
The λ = 0 line runs on to the left of (0,1), while the other two curves start there. It can look as if all three functions equal 1 for t < 0 and then split. The segment is true for λ = 0 only. The German graph does not have it, and the alternative text says the plots start at (0,1).

**F7 · note** · "U10" in C1 panel 3 (both), C2 panel 1 (English) and C4 panel 1 (both).
This is a code that no learner-facing text given to me explains. Powers and recursions are also not in the secured prior knowledge. The comparisons are asides and (1/2)ᵏ → 0 is elementary, so nobody gets stuck. Naming the topic instead of "U10" would fix it.

**F8 · note** · C1, both, panel 3.
The title asks *why* the cutoff is λ < 0. "e⁰ = 1" and the example λ = 1/2 show where it is more than why. One line would answer it: e^(λt) = (e^λ)ᵗ, and the base e^λ is below 1 exactly when λ < 0.

**F9 · note** · C2, German, panel 2 bubble.
"warum explodiert ein 2×2-System trotz Spur(A) < 0?!" stands next to a card system with trace −5 that decays (λ = −1, −4). A reader may think that system explodes until panel 3. "Warum kann … explodieren" would match the page text and the English.

**F10 · note** · C2, both, title.
"Eigenvectors uncouple time" is not meaningful. They uncouple the equations. This is wording only.

**F11 · note** · C3, both, panel 3, right card.
"det C = 0 → λ = 0, −2": the determinant gives only the 0. The −2 needs trace C = −2.

**F12 · note** · C3, both, panel 3, left card.
The heading is S·exp(Λt)·S⁻¹, but the middle factor diag(e^(−t), e^(−3t)) is never shown. The alternative text names Λ, but the picture does not.

**F13 · note** · C3, German, panel 4 bubble.
It drops "without inverting a 2×2 matrix". The German page text and the English bubble have it.

**F14 · note** · C3, both, panel 1 and core idea.
vᵢ is used for eigenvectors without saying so. In this goal's lesson the vᵢ are the components of v = S⁻¹u, and the eigenvectors are xᵢ.

**F15 · note** · C3, German, panel 1 (legibility).
In "diag(exp(λ₁t), …)" the first subscript can be read as "l" instead of "1". I cannot tell with certainty.

**F16 · note** · C4, both, stumbling block and panel 2 (English bubble, German page text).
"Pack y″ into a 2×2 matrix" is inaccurate. y″ sits in du/dt, and the matrix holds only −b, −k, 1 and 0. The English panel 1 bubble, "turn y″ into a … matrix", has the same slip.

**F17 · note** (design, not an error) · C4, closing question.
y(0) = y′(0) = 5, so a learner who stacks (y, y′) in the wrong order gets the same u(0) and does not notice.

Comics correct: no
Editions of the comics: not equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 1

- **F1 (fix)**: German picture of comic 1, panel 4: the exponent is now λt.
- **F2 (fix)**: Package sentence of comic 1, both languages: the two facts now give that C·e^(λt) solves the equation; that it is the only solution stands as a separate statement.
- **F3 (fix)**: German picture of comic 3, panel 3 bubble: "… rechts macht e⁰ = 1 exp(Ct) invertierbar, obwohl C singulär ist!"
- **F4 (fix)**: Comic 4, panels 2 and 4, both pictures: "warum passt immer v = (λ, 1)?" and "Deshalb passt immer v = (λ, 1)!" / "why can I always choose (λ, 1) as an eigenvector?!", sign "Why can I choose (λ, 1)?!" and "so (λ, 1) always fits!". The package sentences now say "wählbaren Eigenvektoren v = (λ, 1)" / "eigenvectors that can be chosen as v = (λ, 1)".
- **F5 (note)**: Comic 1: the question now names the form y = C·e^(λt), in the stumbling block, the text of panel 2 and the bubble of panel 2, both languages.
- **F6 (note)**: English picture of comic 1, panel 3: the piece of the λ = 0 line left of the y-axis is removed.
- **F7 (note)**: "U10" is removed at all places you name.
- **F8 (note)**: Left. The picture shows where the cutoff lies; the lesson gives the reason.
- **F9 (note)**: German picture of comic 2, panel 2 bubble: "und warum kann trotz Spur(A) < 0 etwas explodieren?!"
- **F10 (note)**: Left. Wording of the title only.
- **F11 (note)**: Left. The eigenvalue −2 can be read from the exponential beside it.
- **F12 (note)**: Left. 
- **F13 (note)**: Left. The page text has it.
- **F14 (note)**: Left. 
- **F15 (note)**: German picture of comic 3, panel 1: the subscript was malformed and is set anew as 1.
- **F16 (note)**: Comic 4: stumbling block in both languages, and the English bubbles of panels 1 and 2, now say "system" instead of "matrix".
- **F17 (note)**: Left. 

## Call 2 · the corrections

# Check of the corrections: block "Solving du/dt = Au"

All four *fix* findings are resolved, and I found no new blocking or fix error.

## 1. Earlier findings

| Finding | Status | Reason |
|---|---|---|
| **F1** (fix), exponent λtt | **resolved** | The German panel 4 bubble now reads g(t) = C · e^(λt), as do the page text and the English bubble. |
| **F2** (fix), uniqueness in the package sentence | **resolved** | "folgt eindeutig" and "uniquely solves" are gone. Solving and being the only solution are now stated one after the other. See N1 on the German wording. |
| **F3** (fix), "singular C becomes invertible" | **resolved** | The bubble now says that exp(Ct) is invertible although C is singular. This is true: the eigenvalues are 1 and e^(−2t). |
| **F4** (fix), "every eigenvector is (λ, 1)" | **resolved** | Both pictures, the page texts and the package entries now say that (λ, 1) fits or can be chosen. The English alternative text still says "Row 2 forces eigenvector (λ, 1)". I read that as fixing the direction, and panel 3 gives p = λq precisely. |
| **F5** (note), missing form Ce^(λt) | **resolved** | The form is in both panel 2 bubbles, panel 2 texts and stumbling blocks. The small table cards still omit it, but the bubble in the same panel states it. |
| **F6** (note), line left of the y-axis | **resolved** | All three English curves now start at (0, 1). |
| **F7** (note), "U10" | **resolved** | I see no "U10" in any picture or text shown. The replacement wording is correct. |
| **F8** (note), "why" not answered | **left as a note, acceptable** | Every statement is true. The reason given for leaving it is not quite right, though: the goal 1 lesson states the three cases but does not say why the cutoff is 0. |
| **F9** (note), "warum explodiert …" | **resolved** | The bubble now asks "warum kann trotz Spur(A) < 0 etwas explodieren?!". |
| **F10** (note), "uncouple time" | **left as a note, acceptable** | This is wording only. |
| **F11** (note), det C = 0 → λ = 0, −2 | **left as a note, acceptable** | The values are correct, and e^(−2t) beside them shows the −2. Strictly, the determinant gives only the 0. |
| **F12** (note), Λ not shown | **left as a note, acceptable** | Both eigenvalues, S and S⁻¹ are shown, so Λ can be read off. |
| **F13** (note), restriction missing in German bubble | **left as a note, acceptable** | The German page question has "ohne 2×2-Inversion". The answer is the same. |
| **F14** (note), vᵢ used for eigenvectors | **left as a note, acceptable** | The relation e^(At)vᵢ = e^(λᵢt)vᵢ shows what is meant. Writing xᵢ, as the lesson does, would still be clearer. |
| **F15** (note), malformed subscript | **resolved** | The first subscript now reads as 1. |
| **F16** (note), "y″ into a matrix" | **resolved** | Both stumbling blocks and the English bubbles now say "system". |
| **F17** (note), y(0) = y′(0) = 5 | **left as a note, acceptable** | This is a design choice, and the answer is correct. |

## 2. New errors

I rechecked the mathematics in the corrected pictures:

- **Comic 1:** y(0) = 7 and y′(0) = 1. C = −6 and λ = −1/2. The graphs match the three signs of λ. The closing question's data are unchanged.
- **Comic 2:** The eigenpairs of A, M₀, H and B are correct. So are the trace and determinant values, the weights and the limits (0, 0) and (4, 2).
- **Comic 3, German:** S, S⁻¹ and all entries of e^(At) are correct. The derivative of exp(Ct) at 0 gives C. The entries of exp(Mt) match the page text.
- **Comic 4:** The system matrix, det(A − λI), both sets of eigenvectors, c = (2, −1) and k = −28 with second root −7 are correct.

I found no wrong sign, exponent or subscript, and no leftover of old lettering.

**N1 · note** · Comic 1, German package sentence.
"… löst y(t) = C·e^(λt) die Gleichung …, und zwar als einzige Funktion". Because "und zwar" extends the first clause, the opening "Wegen …" can still be read as covering uniqueness. The English "and it is the only solution" separates the two better. A separate sentence, "Sie ist die einzige Lösung.", would remove the ambiguity.

## 3. Two editions

The German and English comics now state the same mathematics, with the same numbers and hypotheses. The differences from F1, F3 and F6 are gone, and both panel 2 bubbles of comic 1 now ask about the size of y.

The remaining differences are in wording or emphasis:
- F13, the method restriction in the comic 3 bubble.
- "Spur-Falle" against "negative-determinant trap" in the comic 2 bubble.
- The comic 2 panel 3 text describes one start in German and every start with a part along (2, 1) in English. Both are true.

## 4. Path

The path can be walked with the comics as they are now. Each closing question is answerable from its page and the lesson. The corrections add no matrix, signal or answer from the closing task.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed
