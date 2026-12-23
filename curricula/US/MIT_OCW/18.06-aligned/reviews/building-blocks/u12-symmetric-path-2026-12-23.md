# Reading of the path with the new idea comics · Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen

| | |
|---|---|
| Block | Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen (`b2960393-9679-56e7-8803-3d3056010a51`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:836cbfa9701665fbf1b7413dca01f62126d6125eb42712d622c2faa65b217275` |
| priorKnowledgeSha256 | `sha256:4bf4b6bbbea674c059a598ed619c78bf4d5a1394ef25474eaaf4ebb232bf2003` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | Idea comics were added to all three goals (pull request #615): u12-01-symmetric-eigenvalues, u12-02-spectral-theorem and u12-03-pivot-signs. Nothing else in the block has changed since the [reading of 21 December 2026](u12-symmetric-path-2026-12-21.md). |
| Method | Claude Code 2.1.356, effort high, no tools. Three fresh calls. Call 1 read the learner packet A and the full prior knowledge in both languages, the German grading packet B, and every new comic as a picture in both languages (`sha256:76919370ccfb5fd905226f7a5c9b050e5859d6dd94ca6a9e66c06a51cd372189`). Call 2 got that answer, the list of corrections, the corrected texts of packet A and all pictures of the block's new comics (`sha256:542c2ec3da59559f573f285859c4778760df9aeb7185316709d18cd5b381cd5e`). Call 3 got the answer of call 2, the last changes, packet A in both languages and the pictures of the comics concerned (the contentSha256 above). |

The pictures the reader confirmed, all in `comics/u12/`:

| Picture | SHA-256 |
|---|---|
| `u12-01-symmetric-eigenvalues.de.png` | `sha256:dbe9b3daaac589bd8dd28acc7bb27f529b0823599b908f4ee9b578fb3c98a635` |
| `u12-01-symmetric-eigenvalues.en.png` | `sha256:213c842c313f4bc923a4aa8a112c449377b62fd2e70061ded90e75a4333d686f` |
| `u12-02-spectral-theorem.de.png` | `sha256:509b64c8bb23c4ef5f841d5df6498a3a117f60d21ed983c2fa04aead1a97a876` |
| `u12-02-spectral-theorem.en.png` | `sha256:b7689c707be87a8733771a597fd03a915fa93a39032061d267c6126484ca209b` |
| `u12-03-pivot-signs.de.png` | `sha256:29aed8cfcca1f36a399ebe3aedc57743e210ea337b58ff6559ba2ea61e2ef368` |
| `u12-03-pivot-signs.en.png` | `sha256:e9dfa7d8fb63ff82257dc785a8c2058fb5822d9f0ca369cfafd9915eb673d2f9` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comics

# Review of block 29: three idea comics, German and English

**Result:** The numerical examples and all three closing answers are correct. There are some false or overstated sentences and a few picture defects, but nothing that stops a learner. There is no blocking finding.

## Closing questions, answered before comparing

| Comic | My answer | Page |
|---|---|---|
| 1 | (λ−11)(λ+4)=0; eigenvectors (2,1)/√5 and (−1,2)/√5. The test matrix is not symmetric, since 5≠2 and (1,0)·(1,1)=1≠0. | agrees |
| 2 | P₁=½[[1,1],[1,1]], P₂=½[[1,−1],[−1,1]], B=[[4,2],[2,4]], B⁻¹=⅙[[2,−1],[−1,2]] | agrees |
| 3 | M has pivots 1, 1, 3; M−2I has pivots −1, 1, 1. So there are 0 negative eigenvalues, 1 in (0,2) and 2 above 2. | agrees |

## Comic 1: symmetric eigenvalues

**Recomputed, all correct:**
- **Square completion:** (a+c)²/4 − ac + b² = ((a−c)/2)² + b².
- **A=[[2,12],[12,9]]:** trace 11, det −126, (λ−11/2)² = 49/4+144 = (25/2)², so λ = 18 and −7, with eigenvectors (3,4) and (−4,3).
- **M:** M = vvᵀ with v=(1,2,−2), so rank 1, trace 9 and Mv=9v. The vectors (2,−1,0) and (2,4,5) lie in x₁+2x₂−2x₃=0 and have dot product 0.
- **B:** (λ−7/2)² = 81/4+36 = (15/2)², so λ = 11 and −4. B−11I and the two unit vectors are correct.
- **Symmetry step and general claims:** the chain is correct, and so are the one sentence, core idea and alternative text.

**Fit:** Names, hypotheses and order match the lesson. N(M) comes from prior knowledge. "90° eigenbasis" is unusual wording but understandable.

**F1 (fix). Panel 1, picture, DE and EN: an implication that does not follow.**
The card reads "⇒ (λ₁−λ₂)·xᵀy = 0 ⇒ Orthonormale Eigenbasis q₁,…,qₙ existiert immer!" / "⇒ Orthonormal eigenbasis … always exists!".
The symmetry step only gives orthogonality for two different eigenvalues. For λ₁=λ₂ it reads 0=0 and gives nothing. Existence also needs the n independent eigenvectors of item 3, which the lesson uses without proof. The page's panel description joins the two statements with "und"/"and", not with an implication. A learner copying this arrow into closing task 1 would skip the repeated-root case. The second arrow should end in xᵀy=0.

**F2 (fix). Panel 2, picture, DE: the 90° is missing.**
The bubble says "Drehungen haben keine reellen Eigenwerte", and the sign says "Drehung hat keine reellen λ". This is false: the rotation by 180° is −I. It is symmetric and has the eigenvalue −1. The EN picture says "90° rotation(s)", and the DE stumbling block says "Eine 90°-Drehung". So the German picture contradicts both.

**F3 (fix). Panel 3, left card, picture, EN: wrong drawing.**
The sketch shows three arrows from one origin: up, right, and one at about 45° between them, with a right-angle mark. The example's eigenvectors are (3,4) and (−4,3). One of them points up and to the left, and there are only two eigendirections. The extra diagonal arrow is at 45° to both others. This contradicts the card's message of a perpendicular pair. The German card has no drawing.

**F4 (note). Wording in the bubbles.**
- Panel 3, DE: "macht quadratische Ergänzung die Wurzel zur Quadratsumme". It is the radicand that becomes a sum of squares.
- Panel 3, DE: "verschiedene Eigenräume … lassen sich innen orthogonal wählen". What can be chosen are vectors inside an eigenspace, not the eigenspaces.
- Panel 1: "komplexe Drehungen" / "complex turns". What is meant are rotations with non-real eigenvalues.

## Comic 2: spectral theorem

**Recomputed, all correct:**
- **A=[[4,12],[12,11]]:** trace 15, det −100, λ = 20 and −5, with eigenvectors (3,4)/5 and (−4,3)/5.
- **Projectors:** P₁ and P₂ are correct, and 20P₁−5P₂ = (1/25)[[100,300],[300,275]] = A.
- **Inverse:** (1/20)P₁−(1/5)P₂ = (1/500)[[−55,60],[60,−20]] = (1/100)[[−11,12],[12,−4]].
- **M:** 9P₁−P₂ = (1/5)[[5,20],[20,35]] = [[1,4],[4,7]]. M(1,2)=(9,18) and M(−2,1)=(2,−1).
- **B and B⁻¹:** as in the table above, and BB⁻¹=I.
- **General formulas:** the projector identities, the symmetry of QΛQᵀ and the inverse formula hold.
- **Noah's reason in panel 4:** it is sufficient, because P₁=P₁(P₁+P₂)=P₁².

**Fit:** The comic matches the lesson. "Zerlegung der Einheit" and u₁, u₂ are new names but are explained by the formulas beside them.

**F5 (fix). Panel 1, picture, DE: missing index.**
The card reads "= λ₁ q₁qᵀ + … + λₙ qₙqₙᵀ". The second q of the first term has no subscript 1 as far as I can see at this resolution. The last term and the English card carry both indices. It should be q₁q₁ᵀ. Please confirm on the source file.

## Comic 3: pivot signs

**Recomputed, all correct:**
- **A=[[2,2,0],[2,1,2],[0,2,5]]:** pivots 2, −1, 9.
- **A−4I:** pivots −2, −1, 5. As a cross-check, the eigenvalues of A are −1, 3, 6.
- **N=[[1,3],[−3,−6]]:** pivots 1, 3; trace −5, det 3, discriminant 13; eigenvalues (−5±√13)/2, both negative.
- **M and M−2I:** pivots and counts as in the table above.
- **Rule:** the hypotheses in the one sentence, panel 1 and core idea are correct.

**Fit:** The notation, the shift convention A−cI and the discriminant check match the lesson.

**F6 (fix). Panel 2, picture and text, DE and EN: symmetry presented as necessary in every case.**
- DE sign: "aber nur bei Aᵀ = A?!"
- DE bubble: "wieso bricht das ohne Symmetrie sofort zusammen"
- EN bubble: "why does that break as soon as A isn't symmetric"
- EN sign and both stumbling blocks say the same.

Counterexample: [[1,5],[0,−2]] is not symmetric, its pivots are 1 and −2, and its eigenvalues are 1 and −2. The counts agree. Without symmetry the rule is only no longer guaranteed. The core idea correctly says "können"/"can".

**F7 (fix). Panel 1, bubble, EN: "counts eigenvalues in any interval".**
This drops the condition that each shifted matrix must have n nonzero pivots without row exchanges. In the lesson's own example, A−2I has 0 in the first pivot position. The German bubble makes no interval claim.

**F8 (fix). Panel 4, Mia's bubble, picture: overstated conclusion.**
- EN: "two quick eliminations locate every eigenvalue".
- DE: "Jede Verschiebung A − cI verschiebt die Schwelle auf c, und … kenne ich die Intervalle aller Eigenwerte!"

Two eliminations need not separate the eigenvalues: in the comic's own M, two remain together above 2. Not every shift works either: M−I=[[0,1,0],[1,1,1],[0,1,3]] has 0 in the first pivot position. The page does not correct the bubble. Panel 1 and the lesson do state the condition.

**F9 (fix). Panel 1 card (picture) and core idea (text): "in general" is missing.**
- EN picture: "only sign counts & product det A match".
- Core idea, both languages: "Pivots are NOT the eigenvalues—only their counts by sign and their product det A agree".

For diag(2,3) the pivots are the eigenvalues. The lesson says "im Allgemeinen nur". Its English version does not carry that qualifier, so the English lesson has the same loose sentence.

**F10 (fix). Panel 3, right card, picture, DE: unbalanced parenthesis.**
The formula reads λ = (−5 ± √13 over 2, with an opening parenthesis and no closing one. The English card correctly shows (−5 ± √13)/2.

**F11 (note). Panel 3, right card: the 2×2 argument is incomplete.**
It treats only det>0 and stops at "a, c and the trace share a sign". It does not conclude that both eigenvalues and both pivots have that sign, and it omits det<0. It ends with ✓, and the panel description says it "proves" the 2×2 case. The lesson has the full proof.

**F12 (note). Pictures of comics 1 and 3: the unproved general facts are not marked.**
Amina and Mia ask "why", and the pictures answer at most for 2×2. They do not say that the n×n statements are used without proof, although the lessons and core ideas do.

## Closing task

No comic contradicts the task or its scoring. None uses S, T, C, D, the c-family or the required data of the new matrices. N has pivots 1 and 3, not 2 and 3, and the lesson already teaches how to build such a counterexample.

**F13 (note). Comic 3's closing question closely rehearses part 3.**
It uses the threshold 2, the shifted matrix M−2I and the interval (0,2). The task itself already names T−2I. The counts differ (M: 0, 1, 2; T: 1, 1, 1 for negative, in (0,2), above 2), and the test-signal application is not touched.

## Two editions

The page texts state the same numbers and results. The pictures differ in content at these points:
- **Comic 1:** the 90° qualifier (F2), and the sketches that only the English version has (F3; the plane sketch itself is fine).
- **Comic 2:** the missing index in German (F5).
- **Comic 3:** "any interval" (F7), the wording of Mia's conclusion (F8), "only" (F9) and the parenthesis (F10).

**F14 (note). Harmless differences in wording.**
- Comic 2, panel 1: the English bubble adds that transposing "splits A into perpendicular projections".
- Comic 3, panel 1: German says "kubische Gleichungen", English "high-degree polynomials".

## The path as a whole

The way from the first question to the closing task can still be walked. The lessons state the conditions that F1, F6, F7 and F8 blur, and the comics are optional. Teachers who print comic 3 should know about F6 and F8, because a learner could skip the hypothesis check that the closing task scores.

## All findings

| No. | Label | Comic, place | Finding |
|---|---|---|---|
| F1 | fix | 1, panel 1, DE+EN | False arrow to "orthonormal eigenbasis always exists" |
| F2 | fix | 1, panel 2, DE | Rotations without "90°" |
| F3 | fix | 1, panel 3, EN | Wrong arrow sketch |
| F4 | note | 1, bubbles | Imprecise wording |
| F5 | fix | 2, panel 1, DE | Missing index in q₁q₁ᵀ |
| F6 | fix | 3, panel 2 and stumbling block, DE+EN | "Only for symmetric matrices" / "breaks" |
| F7 | fix | 3, panel 1, EN | "Any interval" |
| F8 | fix | 3, panel 4, DE+EN | Every shift / every eigenvalue located |
| F9 | fix | 3, panel 1 (EN) and core idea (DE+EN) | "In general" missing |
| F10 | fix | 3, panel 3, DE | Unbalanced parenthesis |
| F11 | note | 3, panel 3 | Incomplete 2×2 argument |
| F12 | note | 1 and 3, pictures | Unproved facts not marked |
| F13 | note | 3, closing question | Close rehearsal of closing part 3 |
| F14 | note | 2 and 3, panel 1 | Wording differences between editions |

Comics correct: no
Editions of the comics: not equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 1

- **F1**: corrected in both pictures (comic 1, panel 1). The line now ends "⇒ (λ₁ − λ₂)·xᵀy = 0 ⇒ xᵀy = 0", and the next line says "Mit 3.: stets orthonormale Eigenbasis!" / "With 3.: orthonormal eigenbasis!", where 3 is the third point of the same card.
- **F2**: corrected in the German picture (comic 1, panel 2): "Moment: 90°-Drehungen haben keine reellen Eigenwerte …" and on the sign "90°-Drehung hat kein reelles λ:".
- **F3**: corrected in the English picture (comic 1, panel 3): the sketch was drawn anew with v₁ along (3, 4), v₂ along (−4, 3) and a right angle at the origin.
- **F5**: corrected in the German picture (comic 2, panel 1): λ₁ q₁q₁ᵀ carries its index.
- **F6**: corrected in both pictures (comic 3, panel 2, bubble and sign) and in the texts (stumbling block, panel 2, core idea): without symmetry the counts are "no longer safe" / "nicht mehr sicher" and "can fail".
- **F7**: corrected in the English picture (comic 3, panel 1): "fast elimination counts eigenvalues by their signs!".
- **F8**: corrected in both pictures (comic 3, panel 4): Mia names the conditions (no row exchanges, n pivots ≠ 0) and claims only the count of the eigenvalues above c.
- **F9**: corrected in the English picture ("Pivots ≠ eigenvalues in general: sign counts & det A do match!") and in the core idea of both editions. The German picture now says "Pivots meist ≠ Eigenwerte: aber Vorzeichen-Anzahlen & Produkt det A stimmen!".
- **F10**: corrected in the German picture (comic 3, panel 3): the opening parenthesis is gone.
- **F4, F11, F12, F13, F14**: left as notes.

## Call 2 · the corrections

# Check of the corrections, block 29

All eight *fix* findings I could compare are resolved (F1–F3, F5–F10 are nine in total, and all nine are resolved). One correction introduced a false sentence in the German core idea of comic 3 (N1). Nothing is blocking.

## 1. My findings

| No. | Verdict | What I see now |
|---|---|---|
| F1 | **resolved** | Both cards end the chain in "⇒ xᵀy = 0". λ₁ ≠ λ₂ stands in item 2 of the same card. The eigenbasis is now credited to item 3 ("Mit 3." / "With 3."), so no false implication remains. |
| F2 | **resolved** | The German bubble and sign both say "90°-Drehung(en)". This agrees with the stumbling block and the English picture. |
| F3 | **resolved** | The sketch has two arrows of about equal length, one up and to the right (about 53°), one up and to the left (about 37° above horizontal), with a right-angle mark at the origin. This matches (3, 4) and (−4, 3). The extra arrow is gone. |
| F4 | left as a note | Acceptable. "Wurzel zur Quadratsumme", "Eigenräume … innen orthogonal wählen" and "komplexe Drehungen" are still imprecise, but the formulas beside them are correct. |
| F5 | **resolved** | The German card reads λ₁ q₁q₁ᵀ, with both indices. |
| F6 | **resolved** | Pictures, stumbling blocks and panel 2 texts now say the rule is no longer safe or can fail without symmetry. None says it must fail. The rewording in the German core idea causes N1. |
| F7 | **resolved** | "Fast elimination counts eigenvalues by their signs" makes no interval claim. |
| F8 | **resolved** | Both bubbles name "no row exchanges" and "n pivots ≠ 0" and claim only the count above c. |
| F9 | **resolved** | The English card says "in general", the German card "meist", and both core ideas "im Allgemeinen" / "in general". |
| F10 | **resolved** | The German card shows a clean fraction (−5 ± √13) over 2, with no stray parenthesis. |
| F11 | left as a note | Acceptable. The card still omits det < 0 and the final conclusion, but states nothing false. The core idea and lesson cover both. |
| F12 | left as a note | Acceptable. The lessons and core ideas say which n×n facts are used without proof. |
| F13 | left as a note | Acceptable. The data and counts differ from closing part 3. |
| F14 | left as a note | Acceptable. These are differences of wording only. |

## 2. New errors

**N1 (fix). Comic 3, core idea, German only: without symmetry the product is wrongly called unsafe.**

The text reads: "gesichert ist nur, dass ihre Anzahlen nach Vorzeichen **und ihr Produkt det A** übereinstimmen! Ohne Symmetrie ist **auch das** nicht mehr sicher: …"

"Auch das" refers to the whole preceding statement, including the product. The product does not need symmetry. With n pivots and no row exchanges, the product of the pivots is det A, which is the product of all eigenvalues. For the comic's own N:

- pivots: 1 · 3 = 3
- eigenvalues: (−5 + √13)/2 · (−5 − √13)/2 = (25 − 13)/4 = 3

Only the counts by sign can fail. The English core idea says this correctly ("Without symmetry the counts are no longer safe"). A possible wording is: "Ohne Symmetrie sind die Anzahlen nach Vorzeichen nicht mehr sicher: …"

**N2 (note). Comic 3, panel 2, German sign.**

In "…, sicher nur bei Aᵀ = A?!", the word "sicher" can be read as "reliably" (intended) or as "certainly only", which is close to the old claim. The bubble beside it is clear. "Garantiert nur mit Symmetrie" would remove the ambiguity.

**Recomputed in the corrected pictures, with no further error:**

- **Comic 1:** both examples, their eigenvectors and dot products, and the data for B and the symmetry test.
- **Comic 2, German:** P₁, P₂, A = 20P₁ − 5P₂, A⁻¹, M = 9P₁ − P₂ and its two checks.
- **Comic 3:**
  - A has pivots 2, −1, 9.
  - A − 4I has pivots −2, −1, 5.
  - N has pivots 1, 3, trace −5, determinant 3 and discriminant 13.
  - The plaque shows the correct M and c = 2.

## 3. Two editions

The pictures now state the same numbers, results and hypotheses. The sketches that appear only in the English comic 1 add no different claim. The one mathematical difference is in the page text: the core idea of comic 3 (N1).

## 4. The path

The path can be walked. N1 is one sentence in an optional core idea. The lesson, panel 3 and the closing task do not depend on it. The corrected comics use none of the closing task's data beyond the rehearsal already noted in F13.

Comics correct: no
Editions of the comics: not equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 2

- **N1**: corrected in the German core idea of comic 3: "Ohne Symmetrie sind die Anzahlen nach Vorzeichen nicht mehr sicher: Nichtsymmetrische Matrizen können …" instead of "Ohne Symmetrie ist auch das nicht mehr sicher: …".
- **N2**: the last line of the German sign (comic 3, panel 2) now reads "garantiert nur bei Aᵀ = A?!" instead of "sicher nur bei Aᵀ = A?!".

## Call 3 · the last changes

# Last targeted check, block 29

## 1. The two changes

**N1, German core idea of comic 3: resolved.**

The text now reads "Ohne Symmetrie sind die Anzahlen nach Vorzeichen nicht mehr sicher: …", so it no longer casts doubt on the product. This is right for the comic's own N:

- **Product:** the pivots give 1 · 3 = 3, and the eigenvalues give (25 − 13)/4 = 3. They agree.
- **Counts by sign:** there are two positive pivots but two negative eigenvalues. They disagree.

The sentence now matches the English "Without symmetry the counts are no longer safe". The sentence before it, about the symmetric case, still correctly guarantees both the counts and det A.

**N2, German sign in comic 3, panel 2: resolved.**

The picture reads "Elimination ändert die λ: Warum bleiben ihre Vorzeichen erhalten, garantiert nur bei Aᵀ = A?!". "Garantiert nur bei" states what the rule guarantees. It does not say that the signs must differ without symmetry. It agrees with Mia's bubble ("nicht mehr sicher"), with the panel 2 text and with the English sign ("can fail without Aᵀ = A").

Neither change introduces an error or a difference between picture and text. In the corrected German title and panels 1 and 2, the rest of the wording also states nothing false.

## 2. Open findings

No finding of mine is still open as *blocking* or *fix*. F1–F3, F5–F10 and N1 are resolved, and N2 is resolved too. F4 and F11–F14 remain as notes, as described in my second answer. I have no new findings.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed
