# Reading of the path with the new idea comics · Lineare Abbildungen, ihre Matrizen und ein Basiswechsel

| | |
|---|---|
| Block | Lineare Abbildungen, ihre Matrizen und ein Basiswechsel (`e55e49e3-f9de-5fe1-8461-81012eaeb083`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:78cc1bce90fdfe6dc30365c029912e1f4d08e6bfb31bcc6c85d80dfecb138cc1` |
| priorKnowledgeSha256 | `sha256:add80048e332ed37c384d17f630f88fd3329493a634da85355bfc4d63e54b884` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | Idea comics were added to both goals (pull request #620): u14-01-linear-transformations and u14-02-transformation-matrix. Nothing else in the block has changed since the [reading of 21 December 2026](u14-transformations-path-2026-12-21.md). |
| Method | Claude Code 2.1.356, effort high, no tools. Three fresh calls. Call 1 read the learner packet A and the full prior knowledge in both languages, the German grading packet B, and every new comic as a picture in both languages (`sha256:2aec820ff473725a0039783d40f7c0b8d659cc2620e4b46b84689e2fe7c13600`). Call 2 got that answer, the list of corrections, the corrected texts of packet A and all pictures of the block's new comics (`sha256:c9b0d9841df55067272c578e8067c1fc585a42eb18065db48bf340a8b5edf172`). Call 3 got the answer of call 2, the last changes, packet A in both languages and the pictures of the comics concerned (the contentSha256 above). |

The pictures the reader confirmed, all in `comics/u14/`:

| Picture | SHA-256 |
|---|---|
| `u14-01-linear-transformations.de.png` | `sha256:6bb79fa98732c5427723e6711cae238f2ff34c00ea6ed649c00ba453fccea3be` |
| `u14-01-linear-transformations.en.png` | `sha256:8433dc63a60c196a1f1e8cfc5375868b11b4bb75b636b5290f4416a59c6ceb64` |
| `u14-02-transformation-matrix.de.png` | `sha256:5ee2a70900e854ccf4406741507c9127fb039629e5af2fd228fc1f6a455d4524` |
| `u14-02-transformation-matrix.en.png` | `sha256:52ae44d9041bee2be2ece59374ca48098964d4281da071a0a7934156fa726344` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comics

# Review: idea comics for building block 33 (linear transformations)

**Result:** all numbers and matrices are right, and the path can still be walked. There are four statements to fix, two in each comic. Nothing is blocking.

The packet prints each page's answer next to its question, so my answers were not blind. I recomputed them from the question data.

## Comic 1: linearity and basis

### Closing question, my answer
- R₁ is linear, with matrix [[1,3],[−2,0]].
- R₂ is not linear: R₂(0,−1) = (1,0), but −R₂(0,1) = (−1,0).
- (5,12) = 1·(1,2) + 2·(2,5), so L(5,12) = (1,11).
- W⁻¹ = [[5,−2],[−2,1]] and A = [[1,0],[3,4]]W⁻¹ = [[5,−2],[7,−2]]. Check: A(1,2) = (1,3) and A(2,5) = (0,4).
- (3,7) is the sum of the two basis vectors, so L(3,7) = (1,7). The value (2,7) is impossible.

This agrees with the page.

### Recomputed
| Item | Result |
|---|---|
| S(0,0) | (2,0) |
| Q(0,0), Q(2,0), 2Q(1,0) | (0,0), (4,0), (2,0) |
| det W for v₁ = (1,1), v₂ = (2,3) | 1 |
| W⁻¹ | [[3,−2],[−1,1]] |
| (4,5) | 2v₁ + v₂ |
| T(4,5) | (11,−2) |
| A = BW⁻¹, with B = [[3,5],[−1,0]] | [[4,−1],[−3,2]], and A(4,5) = (11,−2) |
| T(3,4) | (8,−1), so (7,0) is impossible |

The title, alternative text, core idea, T(0) = 0 from c = d = 0, and the rule for dependent vectors agree with the lesson, apart from the findings below.

### Findings

**1.1 (fix): a numeric check does not separate linear from nonlinear.** Panel 3, robot's bubble, picture.
- German: „Links trennt ein Zahlen-Check linear von nicht linear.“
- English: "On the left, one failing check separates linear from nonlinear."

A failing check can only show that a map is not linear. A passing check decides nothing, as Q(0,0) = (0,0) in the same panel shows. The linear examples in that box are not checked with numbers at all. This contradicts the lesson, panel 1 and what the closing task asks learners to explain.

A possible wording: "A failing check disproves linearity; proving it needs all inputs."

**1.2 (fix): c = W⁻¹v and A = BW⁻¹ lack their hypothesis.** "In one sentence", both languages; also the panel 1 text field.
- The sentence speaks of any basis v₁,…,vₙ and then uses "c = W⁻¹v … A = BW⁻¹".
- It never says that the input space is ℝⁿ (with outputs in ℝᵐ for A), and it never introduces W or B.
- For a basis of 2×2 matrices, as in goal 2, W⁻¹v is not defined. For a basis of a plane in ℝ³, W is 3×2 and has no inverse.

The core idea and the standard-matrix box in the panel 1 picture do state ℝⁿ. The sentence should state it too.

**1.3 (note): misplaced bracket.** Panel 1, picture, both languages. "(prove for all inputs | 1 failing check disproves!)" sits under "T(0) = 0". It can be read as referring to T(0) = 0 rather than to linearity.

**1.4 (note): "example" instead of "counterexample".** German panel 2 bubble („Warum kippt ein Zahlenbeispiel Linearität“) and stumbling block. The English says "counterexample", which is the accurate word.

**1.5 (note): basis images missing from Mia's summary.** Panel 4, both languages. „c = W⁻¹v bestimmt jedes Bild und A“ / "c = W⁻¹v gives every output plus A". The coordinates give the outputs only together with the basis images.

**1.6 (note): B undefined.** Core idea, both languages. "AW = B" appears without saying that B holds the images of the basis.

## Comic 2: matrix of a transformation and change of basis

### Closing question, my answer
- Ku₁ = (8,4) = 4u₁ and Ku₂ = (1,2) = u₂, so B = diag(4,1).
- (5,4) = 2u₁ + u₂, and B(2,1) = (8,1). So K(5,4) = 8u₁ + u₂ = (17,10).
- E∘D sends 1, x, x² to 0, 1, 4, so its matrix is [0 1 4].

This agrees with the page. Also det[u₁ u₂] = 3, tr K = 5 and det K = 4.

### Recomputed
| Item | Result |
|---|---|
| D(1), D(x), D(x²) | 0, 1, 2x |
| A_D | [[0,1,0],[0,0,2]] |
| A_D(4,−3,5) | (−3,10) |
| Rank and nullspace of A_D | rank 2, span((1,0,0)), 3 = 2 + 1 |
| tr A, det A | 5, 6 |
| Aw₁, Aw₂ | 3w₁, 2w₂, so B = diag(3,2) |
| (5,3) | 2w₁ + w₂; B(2,1) = (6,2) |
| 6w₁ + 2w₂ | (14,8) = A(5,3) |
| M = Z⁻¹AW | [[6,2],[−3,0]], trace 6 |
| A_E·A_D | [0 1 4], that is b + 4c = p′(2) |

### Findings

**2.1 (fix): a false general claim drawn from one example.** Panel 3, right box, picture.
- German: „⇒ zwei getrennte Basen sind KEINE Ähnlichkeit!“
- English: "⇒ independent bases are NOT a similarity!"

Independently chosen bases *can* give a similar matrix:
- Z = W is a permitted choice and gives M = B.
- Z = AWA⁻¹ gives M = Z⁻¹AW = A. Here Z ≠ W, since AW ≠ WA.

The lesson and the comic's core idea correctly say "need not". The wording should be "need not give a similarity" / „ergeben nicht unbedingt eine Ähnlichkeit“.

**2.2 (fix): A must be the standard matrix.** "In one sentence" and panel 1 (text and picture), both languages; the title uses the same shorthand.
- A is introduced as the matrix in *arbitrary* bases vⱼ and wᵢ.
- The text then states B = W⁻¹AW and M = Z⁻¹AW for that A.
- This holds only if A is the standard matrix of a map ℝⁿ → ℝᵐ, with m = n for W⁻¹AW.

Counterexample with the comic's own numbers: take the coordinate matrix diag(3,2) as "A". Then W⁻¹AW = [[4,1],[−2,1]]. That is not the matrix of the map in the basis W, which is diag(3,2).

The core idea and panel 3 ("standard matrix") have it right. The sentence and panel 1 should say so too.

**2.3 (note): the determinant happens not to change.** Panel 3. Because det W = det Z = 1, det M = 6 = det A. A learner could think two separate bases preserve the determinant. The comic does not claim this, and the lesson's example has the same property.

**2.4 (note): different letter from the lesson.** The lesson calls the two-basis matrix B; the comic calls it M. In the prior knowledge, M is the matrix that connects similar matrices. The comic does define its M.

**2.5 (note): U undefined.** Answer, both languages. "det U" and "U⁻¹KU" appear without saying U = [u₁ u₂].

**2.6 (note): empty check in English.** The English answer says "(check: K(5,4) = (17,10))" without any computation. The German shows (25 − 8, 10 + 0).

**2.7 (note): trace of B not shown in the English picture.** The German panel 3 has „(Spur = 5 ✓)“ after Λ; the English one does not. In panel 4, German Leo says „mit derselben Spur“ while English Leo says "similar". Neither is a contradiction.

**2.8 (note): „Ausgangsbasis Z“.** German alternative text and panel 3 text field. It can be read as "starting basis". The picture's „Zielbasis“ is clear.

**2.9 (note): "the same A".** English panel 3 bubble. Right after A_D, this can suggest that A is related to A_D. It is not.

**2.10 (note): garbled German sentence.** Core idea: „Hat T(x) = Ax in der Standardbasis von ℝⁿ eine neue Basis …“. A map does not "have" a new basis.

**2.11 (note): a shared row with the closing task.** A_E = [1 2] equals the row of S in the basis z₁, z₂ in the model solution of item 2. The maps are different, so I judge this a coincidence that gives nothing away.

## Across both comics

- **Pictures:** I checked all panels in both languages. Apart from the findings above, I found no wrong sign, exponent, index or matrix entry. The comics contain no geometric drawings whose angles or lengths would need checking.
- **Two editions:** the numbers, matrices and results match. The differences are those in 1.4, 2.6, 2.7, 2.8 and 2.9; the bubble in 1.1 is also worded differently but is wrong in both.
- **Prior knowledge:** the derivative in comic 2 is covered by the lesson's rule p′(x) = b + 2cx, and panel 3 shows it on 1, x, x².
- **Closing task:** neither comic reuses its data or gives away an answer. The wording in 1.1 cuts against the required explanation, but the lesson and panel 1 state the rule correctly.
- **Path:** the comics are optional and the lessons carry the correct hypotheses, so no learner should get stuck.

## All findings

| No. | Label | Short description |
|---|---|---|
| 1.1 | fix | "Numeric check separates linear from nonlinear" |
| 1.2 | fix | c = W⁻¹v and A = BW⁻¹ without ℝⁿ; W and B not introduced |
| 1.3 | note | Bracket placed under T(0) = 0 |
| 1.4 | note | German "example" instead of "counterexample" |
| 1.5 | note | Mia's summary omits the basis images |
| 1.6 | note | B undefined in the core idea |
| 2.1 | fix | "Independent bases are NOT a similarity" |
| 2.2 | fix | W⁻¹AW and Z⁻¹AW without "A is the standard matrix" |
| 2.3 | note | Determinant unchanged in the two-basis example |
| 2.4 | note | M used where the lesson uses B |
| 2.5 | note | U undefined |
| 2.6 | note | English check shows no computation |
| 2.7 | note | Small wording and content differences in panels 3 and 4 |
| 2.8 | note | „Ausgangsbasis“ is ambiguous |
| 2.9 | note | "The same A" after A_D |
| 2.10 | note | Garbled German sentence |
| 2.11 | note | [1 2] also appears in the model solution |

Comics correct: no
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 1

- **1.1**: corrected in both pictures (comic 1, panel 3): "Links widerlegt ein einziges Gegenbeispiel die Linearität." / "On the left, one failing check disproves linearity.".
- **1.2**: corrected in the one sentence and panel 1 of comic 1, both editions: ℝⁿ is named, W holds the basis vectors as columns and B their images.
- **1.4**: corrected in the German stumbling block: "Gegenbeispiel".
- **1.6**: corrected in the core idea of comic 1, both editions: the columns of B are the basis images.
- **2.1**: corrected in both pictures (comic 2, panel 3): "hier ist M NICHT ähnlich zu A!" / "here M is NOT similar to A!".
- **2.2**: corrected in both pictures (comic 2, panel 1: A is named as the standard matrix) and in the one sentence and panel 1 of both editions.
- **2.5**: corrected in the answer of comic 2, both editions: U = [u₁ u₂].
- **2.6**: corrected in the English answer: the check shows its computation.
- **2.8**: corrected in the German alternative text and panel 3 of comic 2: "Zielbasis".
- **2.10**: the German sentence in the core idea of comic 2 was rewritten.
- **1.3, 1.5, 2.3, 2.4, 2.7, 2.9, 2.11**: left as notes.

## Call 2 · the corrections

# Targeted check of the corrections

**Result:** all four earlier *fix* findings are resolved, and I found no error introduced by a correction. One *fix* remains in a German panel text. It is the same kind of overstatement as 2.1, and I missed it in my first reading.

## 1. My findings

| No. | Verdict | Reason |
|---|---|---|
| 1.1 | **resolved** | Both bubbles now say that one failing check or counterexample *disproves* linearity. |
| 1.2 | **resolved** | The sentence and panel 1 text now name ℝⁿ and introduce W and B. The B columns make clear that the outputs are column vectors. In the pictures, the basis bullet still has no ℝⁿ of its own, but "Spalten von W / columns of W" and the box "ℝⁿ → ℝᵐ" below it make the setting clear enough. |
| 1.3 | **left as a note** | The bracket still follows T(0) = 0. This is acceptable, because panel 3 shows that T(0) = 0 does not prove linearity. |
| 1.4 | **not resolved (only partly)** | The stumbling block now says „Gegenbeispiel“. Mia's German bubble in panel 2 still says „Warum kippt ein Zahlenbeispiel Linearität“. It can stay as a note, but changing it to „Gegenbeispiel“ would match the English. |
| 1.5 | **left as a note** | Mia's summary still names only c = W⁻¹v for the outputs. This is acceptable as a short recap, since A = BW⁻¹ brings in the basis images and panel 1 defines B. |
| 1.6 | **resolved** | Both core ideas say that the columns of B are the basis images. |
| 2.1 | **resolved** | "Here M is NOT similar to A" is true: tr M = 6 and tr A = 5. |
| 2.2 | **resolved** | The sentence, panel 1 text and both panel 1 pictures name A as the standard matrix. The title keeps its shorthand, which is acceptable for a heading. |
| 2.3 | **left as a note** | det M = 6 = det A still holds. Acceptable, since nothing claims that this is general. |
| 2.4 | **left as a note** | M is defined where it is used. Acceptable. |
| 2.5 | **resolved** | U = [u₁ u₂] is defined, and det U = 4 − 1 = 3. |
| 2.6 | **resolved** | The English check shows (25 − 8, 10 + 0) = (17, 10). |
| 2.7 | **left as a note** | The small differences in panels 3 and 4 remain. Acceptable, since neither edition says anything wrong there. |
| 2.8 | **resolved** | Alternative text, panel 3 text and picture all say „Zielbasis“. |
| 2.9 | **left as a note** | "The same A" remains. Acceptable, since the box beside it defines A explicitly. |
| 2.10 | **resolved** | The rewritten German sentence is grammatical and correct. |
| 2.11 | **left as a note** | The shared row [1 2] belongs to a different map and gives nothing away. Acceptable. |

## 2. New errors

I recomputed the numbers in the corrected pictures and answers: W⁻¹ and A in comic 1, and A_D, B, M, K(5, 4) and the composite row in comic 2. All are right. I found no wrong sign, exponent or index and no leftover lettering. The comics contain no geometric drawings.

### N1 (fix): the German panel 2 text still overstates the trace claim

**Place:** comic 2, German edition, text of "Panel 2 – Leos Denkanstoß":

> „… und warum erhält W⁻¹AW die Spur, **Z⁻¹AW aber nicht**?“

The question presupposes that Z⁻¹AW does not keep the trace. That is false in general. With the comic's own A and W, take Z = [[3/2, 2], [3/4, 2]]:

- det Z = 3/2 ≠ 0, so Z is a basis, and Z ≠ W.
- AW = [[6, 2], [3, 2]] = Z · diag(4, 1).
- So Z⁻¹AW = diag(4, 1), with trace 5 = tr A.

The text also differs from:
- its own picture, where the bubble and the card say „ändern kann“;
- the English panel text, which says "need not".

**Wording:** „… warum erhält W⁻¹AW die Spur, Z⁻¹AW aber nicht unbedingt?“

### Matter of taste (not an error)

Mia's English bubble in comic 1 and Leo's German bubble in comic 2 run into their panel frames. All the text is still readable.

## 3. Two editions

Numbers, matrices and results match. The corrected hypotheses (ℝⁿ, standard matrix, "here not similar") appear in both editions. The one difference in mathematical content is N1: "does not" in German against "need not" in English. The „Zahlenbeispiel“ wording in 1.4 is a looser phrasing and stays a note.

## 4. Path

The path can be walked. N1 sits in one question, and the pictures, core idea and lesson around it state the rule correctly.

Comics correct: no
Editions of the comics: not equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 2

- **N1**: corrected in the German text of panel 2 of comic 2: "… und warum erhält W⁻¹AW die Spur, Z⁻¹AW aber nicht unbedingt?" instead of "… aber nicht?".
- **1.4**: Mia's German bubble (comic 1, panel 2) now reads "Moment mal: Warum kippt ein Gegenbeispiel die Linearität, während T(0) = 0 nichts beweist? …" instead of "Warum kippt ein Zahlenbeispiel Linearität …".

## Call 3 · the last changes

# Last targeted check

**Result:** both changes are in place, and no finding of mine remains open as *blocking* or *fix*.

## 1. The changed places

| No. | Verdict | Check |
|---|---|---|
| N1 | **resolved** | The German panel 2 text of comic 2 now ends "… Z⁻¹AW aber nicht unbedingt?". This is true: Z⁻¹AW can change the trace (the comic's M has trace 6, while tr A = 5), but need not (my Z = [[3/2, 2], [3/4, 2]] gives diag(4, 1), with trace 5). It matches the German picture ("ändern kann") and the English "need not". |
| 1.4 | **resolved** | The text in Mia's German bubble (comic 1, panel 2) now reads "Gegenbeispiel". It agrees with the stumbling block, the Pilot's panel 3 bubble and the English "counterexample". The new lettering is legible and stays inside the panel, and I see no new error in that picture. |

Neither change introduced a false statement or a difference between picture and text or between the editions.

## 2. Open findings

No finding is open as *blocking* or *fix*. The points I left as notes (1.3, 1.5, 2.3, 2.4, 2.7, 2.9, 2.11 and the bubble touching its frame) remain notes and need no action.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed
