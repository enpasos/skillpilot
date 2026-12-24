# Reading of the path with the new idea comics · Fourier: Reihen, Matrix und schnelle Transformation

| | |
|---|---|
| Block | Fourier: Reihen, Matrix und schnelle Transformation (`07506457-ee33-54ff-a79c-2b335a40f0ad`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:4de0384219c08eb863b785832b6cb54109d4dce8bcd93acb5f45e104b4c1dc94` |
| comicsSha256 | `sha256:dc2f245e56742c8fe5746d5c5d103b45ee2df8ef6c8ed5acc0d57f41aece80b9` |
| priorKnowledgeSha256 | `sha256:bded927be1f910a34aa889596a2fd3f6cfae6ee3e8e04e87fc765077a81ded26` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | Idea comics were added to all three goals (pull request #625): u15-04-fourier-series, u15-05-fourier-matrix and u15-06-fast-fourier-transform. The rest of the block has not changed since the [reading of 21 December 2026](u15-fourier-path-2026-12-21.md). |
| Method | Claude Code 2.1.356, effort high, no tools. Three fresh calls. Call 1 read the learner packet A and the full prior knowledge in both languages, the German grading packet B, the package entries of the comics, and every new comic as a picture in both languages (comicsSha256 `sha256:f553d0fa74884616ea1ae449683623258ddd248c50ae22dbd6459a2804a22853`). Call 2 got that answer, what was done with each finding, the corrected packet A in both languages, the package entries and all pictures of the comics (comicsSha256 `sha256:8cbc4d53f03602c4f4813ba83d03502eb7e300e40c3c57101b62a3472111d3d8`). Call 3 got both answers, what was done with each open finding, packet A in both languages, the package entries and all pictures of the comics (the comicsSha256 above). |

The pictures the reader confirmed, all in `comics/u15/`:

| Picture | SHA-256 |
|---|---|
| `u15-04-fourier-series.de.png` | `sha256:6f746f4212c2b23a5794bff246c15b4ca23551ffe1a61860694bf22282813836` |
| `u15-04-fourier-series.en.png` | `sha256:a26b3143b3772adcccec16f53cd388cc6024bbd01b1f153242ebc7a08fdb977a` |
| `u15-05-fourier-matrix.de.png` | `sha256:11ba4778e9956652d4de6151e8b6969d47dd8a6167bc217712bb7d6083a2b479` |
| `u15-05-fourier-matrix.en.png` | `sha256:afa1063341dc2d20559f73316776b5d3ee204d65a3d93126da7d2cd20e93f2ce` |
| `u15-06-fast-fourier-transform.de.png` | `sha256:a039485f14d18b12aad3b00d3e54a8fe41cf4de32b55d0c18aeb444650c0f97a` |
| `u15-06-fast-fourier-transform.en.png` | `sha256:a4a736297464c7f8051ba368ad5d08c91e5eca6e27846d2f36c717d315308a46` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comics

# Independent reading: idea comics for "Fourier series, the Fourier matrix and the FFT"

I found no wrong number, matrix or result. The problems are glyph errors in the German Fourier-matrix picture, one garbled English speech bubble, and a missing "repeat the split" in the FFT sentence. None of them blocks the path.

## 1. Closing questions, answered before comparing

| Comic | My answer | Page |
|---|---|---|
| Fourier series | a₀=4, a₁=−2, b₁=3; p=4−2cos x+3sin x; ‖p‖²=32π+13π=45π; ‖h−p‖²=4π | agrees |
| Fourier matrix | c=(1,2,−1,0), and F₄c returns (2, 2+2i, −2, 2−2i); F₄²y=4(y₀,y₃,y₂,y₁)=(8, 8−8i, −8, 8+8i) | agrees |
| FFT | c′=(5,−1), c″=(2,4), y′=(4,6), y″=(6,−2), y=(10, 6−2i, −2, 6+2i); 65 536 against 1 024, ratio 64 | agrees |

## 2. What I recomputed

**Fourier series**
- **Left example:** the coefficients are −1, 3, 4, 0, −2. ‖p₁‖²=2π+25π=27π, so the squared error is 35π−27π=8π. Adding −2 sin 2x lowers it by 4π to 4π.
- **Right example:** (g, cos x)=−2π, ‖g‖²=18π+4π+25π=47π, the closest combination is 3−2cos x, and the squared distance is 25π.
- **General formulas:** the norms, coefficient formulas, ‖p‖² and Pythagoras identities agree with the lesson.

**Fourier matrix**
- **Matrices:** all entries of F₄ and F̄₄ in both pictures are correct.
- **Columns:** (column 1)ᴴ(column 2)=1+i−1−i=0, and each column has squared length 4.
- **Example:** F₄(2,1,0,1)=(4,2,0,2). The way back gives 2, 1, 0, 1.
- **General claims:** F₄²=4J₄, F₄⁴=16I, and the possible eigenvalues ±2, ±2i are correct, as are the statements for general n.

**FFT**
- **Example:** y′=(6,2), y″=(−2,4), Dy″=(−2,4i), y=(4, 2+4i, 8, 2−4i). A direct F₄c gives the same.
- **One split:** 2(n/2)²+n/2=n²/2+n/2.
- **Counts:** 1024²=1 048 576 and 512·10=5 120, a ratio of 204.8.
- **Factorization:** D, P and the block form agree with the lesson.

## 3. Findings

### Comic u15-04, Fourier series

**F1 (note). Hypothesis missing in the picture.** Panel 1 in both languages says only "Funktionen auf [0, 2π]" / "Functions on [0, 2π]". The package sentences say "reelle f, g" / "real f, g". Both omit "continuous". The one sentence and the panel text on the page state it.

**F2 (note). German panel 3, right box.** "Orthogonale Basis eindeutig" reads as "the orthogonal basis is unique". What is unique is the expansion. The English has "Unique orthogonal expansion", which is right.

**F3 (note). Panel 3, both languages, loose wording about the error.**
- The bubble calls 8π the "Restfehler" / "residual error". It is the squared error.
- The last bullet says "‖f−p₂‖² sinkt um 4π auf 4π". What falls is the squared error, from ‖f−p₁‖²=8π to ‖f−p₂‖²=4π.

**F4 (note). English core idea.** "p minimizes ‖f−q‖² = …" never says what q is. The German says "unter allen Linearkombinationen q".

**F5 (note). One sentence, both languages.** "Projection onto the first m harmonics" uses a word the lesson does not have. It also leaves out the constant, which belongs to the subspace.

### Comic u15-05, Fourier matrix

**F6 (fix). German picture, panel 1, speech bubble.** The formula reads "F_hᴴFₙ = nI": the first subscript looks like **h**. It should be n. The English picture has n.

**F7 (fix). German picture, panel 1, first bullet.** "(Fₙ)ⱼₖ = w^…" has an exponent that reads to me as **ik**, not jk. I see no descender on the first letter, but the type is small, so check it at full resolution. If it is i, it is a serious misprint, because the lesson uses j precisely since i is the imaginary unit. The English picture shows jk.

**F8 (fix). English picture, panel 2, Mia's bubble.** "Why are its columns orthogonal, not Hermitian, and inverted by conjugating over 4?!"
- As written, the *columns* are not Hermitian and the *columns* are inverted.
- Both properties belong to the matrix.
- The German asks correctly why F₄ is not Hermitian and why conjugating plus dividing by 4 gives F₄⁻¹.

**F9 (note). Panel 1 bubble, both languages.** "1+u+…+uⁿ⁻¹ cancels to zero" on the unit circle needs uⁿ=1 and u≠1. For u=1 the sum is n. The box beside it states both conditions.

**F10 (note). Panel 3 left, last bullet, both languages.** "‖column k‖²=4 ⇒ F₄ᴴF₄=4I₄" reads as if equal lengths were enough. The all-ones 4×4 matrix A has columns of squared length 4, but AᴴA≠4I. Orthogonality is needed. The bubble states it, and one pair is checked above. Panel 1 has a similar arrow for "unitary".

**F11 (note). Title and package title, both languages.** "Just by conjugating" / "durch bloßes Konjugieren" leaves out the factor 1/n. The rest of the comic includes it.

**F12 (note). English picture, panel 4, Pilot's bubble.** The mark after "(1/4) F̄₄" may be a comma or a slash. I cannot read it with certainty. A slash would look like a division.

### Comic u15-06, FFT

**F13 (fix). One sentence and package sentence, both languages.** They say the single factorization splits Fₙ into two half-size transforms "cutting … n² down to ½n log₂n" for n=2^ℓ.
- Neither says the split must be **repeated** down to size 1.
- One split gives n²/2+n/2. For n=4 that is 10 multiplications, while ½·4·2=4.
- The title asks the question in the same compressed way.
- Panel 1 of the picture does mention the levels down to F₁.

**F14 (note). Panel 3 right, both languages.** "> 200× faster" is a ratio of multiplications only. With additions counted it is about 2 096 128 / 15 360 ≈ 136. "Fewer multiplications" would be exact.

**F15 (note). Pictures, both languages.** They use **k** for the number of levels (n=2ᵏ). The lesson, alternative text and panel texts use ℓ. In the lesson k is a summation index.

**F16 (note). German panel 3 bubble.** "rechts halbiert n = 2ᵏ über k Stufen den Aufwand dramatisch" says the *cost* is halved. The English says that *n* is halved. The English is the clean statement.

**F17 (note). Picture title and panel 1 bubble, both languages.**
- The picture title says "two half-size matrices Fₘ", while the page title says "two copies of F₍ₙ/₂₎".
- "Every second point on the unit circle" should be every second one of the n points wₙᵏ.

**F18 (note). English core idea.** It says "wₙ²=wₘ and wₙᵐ=−1 split **c** into even-indexed …". These identities do not split c. They give the two output formulas once c is split, as the German says.

## 4. Fit, closing task, editions, path

**Fit with the lessons.** Definitions, sign conventions, zero-based indexing, the order "reorder, transform, combine" and the names P, D, J, c′, c″, y′, y″ match. The differences are F5 and F15, and neither would stop a learner.

**Closing task.**
- The comics use other data: other f, g and h, F₄ instead of F₆, and n=4, 256 and 1024 instead of 2¹³.
- The general orthogonality argument and "powers of 2" appear in the comics, but the lessons already state both. No answer is newly given away.
- No comic contradicts the scoring.

**Differences between the editions.** The numbers and worked examples are identical. The differences in content are:
- F2: uniqueness wording.
- F4: q is introduced only in German.
- F6 and F7: formulas in the German picture.
- F8: the English bubble.
- F16: what is halved.
- F18: the English core idea.

The other differences are only of form. For example, the German FFT panel writes the combine step in vector form and the English writes it by components.

**Path.** A learner can still get from the first question to the closing task with the comics in place. The misprints are each contradicted by correct formulas close by or in the lesson.

## 5. All findings

- F1: note (series, "continuous" missing in picture and package sentence)
- F2: note (series, German "Orthogonale Basis eindeutig")
- F3: note (series, loose wording about squared error)
- F4: note (series, English core idea, q undefined)
- F5: note (series, "harmonics")
- F6: **fix** (matrix, German picture, F_h instead of Fₙ)
- F7: **fix** (matrix, German picture, exponent reads as ik; please verify)
- F8: **fix** (matrix, English bubble about the columns)
- F9: note (matrix, sum bubble lacks conditions)
- F10: note (matrix, lengths ⇒ FᴴF)
- F11: note (matrix, title omits 1/n)
- F12: note (matrix, comma or slash unreadable)
- F13: **fix** (FFT, repeated splitting missing)
- F14: note (FFT, "200× faster")
- F15: note (FFT, k instead of ℓ)
- F16: note (FFT, German "halves the cost")
- F17: note (FFT, title and bubble wording)
- F18: note (FFT, English core idea)

Comics correct: no
Editions of the comics: not equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 1

- **F1 (note)**: Package sentence of comic 4, both languages: "Für reelle stetige f, g" / "For real continuous f, g". Panel 1 of the picture is left; the panel text and the one sentence on the page say "continuous".
- **F2 (note)**: German picture, panel 3, right box: "Eindeutige orthogonale Zerlegung: a₀ = 3, a₁ = −2, …".
- **F3 (note)**: Both pictures, panel 3: the bubble now says "Fehlerquadrat 8π" / "squared error 8π", and the last bullet says "sinkt das Fehlerquadrat um π(0² + 4) = 4π auf 4π!" / "lowers the squared error by π(0² + 4) = 4π to 4π!".
- **F4 (note)**: English core idea of comic 4: "p minimizes the distance among all linear combinations q (…)", as in German.
- **F5 (note)**: One sentence of comic 4, both languages: the projection now goes onto the subspace spanned by 1, cos x, sin x, …, cos mx, sin mx.
- **F6 (fix)**: German picture, panel 1, bubble: the first subscript was a malformed n. It is set anew: FₙᴴFₙ = nI.
- **F7 (fix)**: German picture, panel 1: the exponent really was "ik". It is now wʲᵏ.
- **F8 (fix)**: English picture, panel 2, Mia's bubble: "Wait: F₄ has no zeros! Why are its columns orthogonal, why isn't F₄ Hermitian, and why is (1/4) F̄₄ its inverse?!"
- **F9 (note)**: Left. The box beside the bubble states uⁿ = 1 and u ≠ 1.
- **F10 (note)**: Both pictures, panel 3 left, last bullet: "Orthogonal & ‖Spalte k‖² = 4 ⇒ F₄ᴴF₄ = 4I₄" / "Orthogonal & ‖col k‖² = 4 ⇒ F₄ᴴF₄ = 4I₄".
- **F11 (note)**: Left. The factor 1/n stands in every formula of the comic.
- **F12 (note)**: English picture, panel 4: it was a comma. It is set anew.
- **F13 (fix)**: One sentence and package sentence of comic 6, both languages: they now say that the split is repeated down to size 1 for n = 2^ℓ. The title stays; it asks the question.
- **F14 (note)**: Both pictures, panel 3 right: "(> 200-mal weniger!)" / "(> 200× fewer!)", after the two counts of multiplications.
- **F15 (note)**: Left. The picture defines k = log₂ n itself.
- **F16 (note)**: German picture, panel 3, bubble: "… und rechts halbiert sich n = 2ᵏ über k Stufen bis auf 1!"
- **F17 (note)**: Left.
- **F18 (note)**: English core idea of comic 6: c is split first, then "w_n² = w_m and w_n^m = −1 give" the two output formulas.
- **Own finding**: German picture of comic 4, panel 1: the subscript 1 of a₁ in the series was malformed and is set anew.

## Call 2 · the corrections

# Check of the corrections

All three findings I labelled *fix* in the pictures (F6, F7, F8) are resolved. F13 is resolved in the two places I named. The same compressed claim also stands in the panel 1 text of the FFT comic, which I missed in reading 1 (N1 below).

## 1. My findings, one by one

| Finding | Status | What I see now |
|---|---|---|
| **F1** note, "continuous" missing | partly resolved, rest left as a note | Both package sentences now say continuous. Picture panel 1 still says only "Funktionen" / "Functions". This is acceptable, because the one sentence and panel text on the page state it. |
| **F2** note, "orthogonal basis unique" | resolved | German panel 3 reads "Eindeutige orthogonale Zerlegung". |
| **F3** note, error wording | resolved | Both bubbles say squared error 8π. Both last bullets say the squared error falls by π(0² + 4) = 4π to 4π. |
| **F4** note, q undefined | resolved | The English core idea introduces q as the German does. |
| **F5** note, "harmonics" | resolved | Both one sentences name the span of 1, cos x, sin x, …, cos mx, sin mx. |
| **F6** fix, F_h | resolved | The German bubble reads FₙᴴFₙ = nI. |
| **F7** fix, exponent "ik" | resolved | The German first bullet reads (Fₙ)ⱼₖ = wʲᵏ. |
| **F8** fix, columns "not Hermitian" | resolved | Mia now asks why the columns are orthogonal, why F₄ isn't Hermitian and why (1/4) F̄₄ is its inverse. The bar is there. |
| **F9** note, sum bubble lacks conditions | left as a note | Acceptable: the box beside it states uⁿ = 1 and u ≠ 1. |
| **F10** note, lengths ⇒ FᴴF | resolved | Both panel 3 bullets now read "Orthogonal & ‖…‖² = 4 ⇒ F₄ᴴF₄ = 4I₄". |
| **F11** note, title omits 1/n | left as a note | Acceptable: the factor stands in the formulas. |
| **F12** note, comma or slash | resolved | It is clearly a comma. |
| **F13** fix, repetition missing | resolved in the named places | Both one sentences and both package sentences say the split is repeated down to size 1. The title only asks the question. See N1 for the panel text. |
| **F14** note, "200× faster" | resolved | "> 200-mal weniger" / "> 200× fewer", after the two multiplication counts (ratio 204.8). |
| **F15** note, k instead of ℓ | left as a note | Acceptable: the picture defines k = log₂ n. |
| **F16** note, "halves the cost" | resolved | The German bubble says n = 2ᵏ is halved down to 1. |
| **F17** note, title and bubble wording | left as a note | Acceptable. |
| **F18** note, identities "split c" | resolved | The English core idea splits c first and then uses the identities for the output formulas. |

The correction you report as your own finding (subscript of a₁ in the German series picture) also reads correctly.

## 2. New errors

I found nothing wrong that a correction brought in. In the current pictures I rechecked:

- **Series:** 35π − 27π = 8π, 8π − 4π = 4π, and 18π + 29π = 47π.
- **Fourier matrix:** F₄ and F̄₄, the column product 1 + i − 1 − i = 0, and the way back to (2, 1, 0, 1).
- **FFT:** y′ = (6, 2), y″ = (−2, 4), Dy″ = (−2, 4i), F₄c = (4, 2 + 4i, 8, 2 − 4i), and the counts 1 048 576 and 5 120.

The signs, exponents, subscripts and conjugation bars at the corrected places are legible, and I saw no leftover lettering.

**N1 (fix). Comic u15-06, "Panel 1" text, German and English.** This text was already there at reading 1.

- German: "… zerlegt Fₙ = … P … ein Fₙ-Produkt in zwei Fₘ-Produkte und senkt den Aufwand für n = 2^ℓ auf ½ n log₂ n!"
- English: "… factor Fₙ = … P into two Fₘ products and lower n = 2^ℓ cost to ½n log₂ n!"

This credits one split with the full saving, which is the error of F13. One split with direct Fₘ products costs n²/2 + n/2 multiplications:

| n | after one split | ½ n log₂ n |
|---|---|---|
| 4 | 10 | 4 |
| 1024 | 524 800 | 5 120 |

The picture's panel 1, the one sentence and the core idea all state the repetition, so the remedy is small. Add "bis zur Größe 1 wiederholt" / "repeated down to size 1" before the claim about the cost.

## 3. The two editions

They now state the same mathematics, with the same numbers and hypotheses, in text, picture and package entry. The differences from reading 1 (F2, F4, F6, F7, F8, F16, F18) are gone. What still differs is only form. For example, the German FFT bubbles speak of D·y″ and the English ones of the components yⱼ and yⱼ₊ₘ. N1 affects both editions alike.

## 4. The path

The path can be walked with the comics as they are. N1 is corrected by the lesson and by the texts around it, so it does not block a learner. The closing task is unchanged according to the program comparison, and the corrections give none of its answers away.

Comics correct: no
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 2

- **N1 (fix)**: Panel 1 text of comic 6, both languages: "… ein Fₙ-Produkt in zwei Fₘ-Produkte und senkt, bis zur Größe 1 wiederholt, den Aufwand für n = 2^ℓ auf ½ n log₂ n!" / "… into two Fₘ products; repeated down to size 1, this lowers the cost for n = 2^ℓ to ½ n log₂ n!" Every other field of the comic that names this cost was searched as well: title, stumbling block and Leo's question ask how the saving comes about; one sentence, core idea, alternative text and panel 3 name the repetition or its levels; the rest only names the count. Nothing else has changed since your last reading, and all pictures are the same.

## Call 3 · the last changes

# Check of the corrections

N1, the only open *fix*, is resolved in both languages. I found no new errors. One correction to my reading 2: F10 is only partly resolved, and the remainder is a note.

## 1. My findings, one by one

| Finding | Status | What I see now |
|---|---|---|
| **N1** fix, FFT panel 1 credits one split with the full saving | resolved | German: "… senkt, bis zur Größe 1 wiederholt, den Aufwand für n = 2^ℓ auf ½ n log₂ n". English: "… repeated down to size 1, this lowers the cost for n = 2^ℓ to ½n log₂ n". |
| **F1** note, "continuous" missing | partly resolved, rest left as a note | The package sentences say continuous. Picture panel 1 still says only "Funktionen" / "Functions". Acceptable, because the one sentence and panel text on the page state it. |
| **F2** note, "orthogonal basis unique" | resolved | "Eindeutige orthogonale Zerlegung". |
| **F3** note, error wording | resolved | Bubbles and last bullets speak of the squared error, which falls by 4π to 4π. |
| **F4** note, q undefined | resolved | The English core idea introduces q. |
| **F5** note, "harmonics" | resolved | Both one sentences name the span of 1, cos x, …, sin mx. |
| **F6** fix, F_h | resolved | The German bubble reads FₙᴴFₙ = nI. |
| **F7** fix, exponent "ik" | resolved | The German bullet reads (Fₙ)ⱼₖ = wʲᵏ. |
| **F8** fix, columns "not Hermitian" | resolved | The English bubble assigns orthogonality to the columns, and the other two properties to F₄. |
| **F9** note, sum bubble lacks conditions | left as a note | Acceptable: the box beside it states uⁿ = 1 and u ≠ 1. |
| **F10** note, lengths alone ⇒ unitary | partly resolved, rest left as a note | Both panel 3 bullets now say "Orthogonal &". The panel 1 arrow, which F10 also named, still reads "‖Spalte k‖² = n ⇒ (1/√n)·Fₙ ist unitär" (English: "‖col k‖² = n ⇒ …"). Acceptable, because the bullet directly above establishes orthogonality. |
| **F11** note, title omits 1/n | left as a note | Acceptable: the factor stands in the formulas. |
| **F12** note, comma or slash | resolved | It is a comma. |
| **F13** fix, repetition missing | resolved | One sentences, package sentences and now panel 1 state the repetition. The title, stumbling block and Leo's question only ask how the saving arises. |
| **F14** note, "200× faster" | resolved | "> 200-mal weniger" / "> 200× fewer", following the multiplication counts. |
| **F15** note, k instead of ℓ | left as a note | Acceptable: the picture defines k = log₂ n. |
| **F16** note, "halves the cost" | resolved | The German bubble says n = 2ᵏ is halved down to 1. |
| **F17** note, title and bubble wording | left as a note | Acceptable. |
| **F18** note, identities "split c" | resolved | The English core idea splits c first and then uses the identities. |

## 2. New errors

None. The corrected claim holds. With T(1) = 0 and T(n) = 2T(n/2) + n/2, the count is T(2^ℓ) = 2^(ℓ−1)·ℓ = ½ n log₂ n. This gives 4 for n = 4 and 5 120 for n = 1024.

The inserted phrase also leaves both sentences grammatical. It agrees with the one sentence, the core idea, picture panels 1 and 3 and the package sentences.

## 3. The two editions

They state the same mathematics, with the same numbers and hypotheses, in text, picture and package entry. The new phrase is matched in both languages, and the remaining differences are of form only.

## 4. The path

The path can be walked with the comics as they are. The closing task is unchanged according to the program comparison. The added phrase repeats what the lesson already says, so it gives no new answer away.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed
