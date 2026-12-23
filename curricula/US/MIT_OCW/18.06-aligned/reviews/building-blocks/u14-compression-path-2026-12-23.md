# Reading of the path with the new idea comics · Kompression in einer guten Basis

| | |
|---|---|
| Block | Kompression in einer guten Basis (`d04f4760-2510-5e42-93e8-0ee7d2b46147`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:da13496e7d4ba4f9f00bb2a1bbe199068bff3306d0844cb5e0f0ad8b4b936eec` |
| priorKnowledgeSha256 | `sha256:77734239a328e318546a76528ae3337eab5580ebc1813719074bd5d913e963a1` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | confirmed |
| English edition | equivalent |
| Occasion | An idea comic was added to the only goal (pull request #620): u14-03-signal-compression. Nothing else in the block has changed since the [reading of 21 December 2026](u14-compression-path-2026-12-21.md). |
| Method | Claude Code 2.1.356, effort high, no tools. Two fresh calls. Call 1 read the learner packet A and the full prior knowledge in both languages, the German grading packet B, and every new comic as a picture in both languages (`sha256:6e62880c4c8486cd5f228a199526731b0326f90059139e1ea450d1ff92d2c493`). Call 2 got that answer, the list of corrections, the corrected texts of packet A and all pictures of the block's new comics (the contentSha256 above). |

The pictures the reader confirmed, all in `comics/u14/`:

| Picture | SHA-256 |
|---|---|
| `u14-03-signal-compression.de.png` | `sha256:2b73b491c4c17f640d183d3920f332083d2b38ce8c67eb9f4f9882adb5d648a6` |
| `u14-03-signal-compression.en.png` | `sha256:656856fc6bbd946ea6be9bfb2d9e99dde7c9a2f6430af091233d2a8a24644201` |

The reader’s answers follow unedited. The lists between them are the ones the reader was given with the next call.

## Call 1 · the block with its new comics

# Review: building block "Compression in a good basis", idea comic u14-03-signal-compression

There is one learning goal and one comic. Its numbers are all correct. I found four statements or formulas that need fixing and no blocking problem.

## Closing question, answered before comparing

The four vectors are pairwise orthogonal, with ‖bᵢ‖² = 4, 10, 4, 10.

- c₁ = (7+14+6+1)/4 = 7
- c₂ = (14+14−6−2)/10 = 2
- c₃ = (7−14−6+1)/4 = −3
- c₄ = (7−28+12−1)/10 = −1
- The squared piece lengths are 196, 40, 36 and 10. Their sum is 282 = ‖s‖².
- The best pair is (c₁, c₂): ŝ = (11, 9, 5, 3), s−ŝ = (−4, 5, 1, −2), squared error 46.
- Picking by magnitude gives (c₁, c₃): (4, 10, 10, 4), s−ŝ = (3, 4, −4, −3), squared error 50.

This agrees with the answer on the page in every number and in its reason (b₂ is longer than b₃).

## 1. Mathematics

**Orthogonal example.**
- All six dot products of w₁ to w₄ are 0, and the squared lengths are 4, 20, 4, 20.
- For x = (14, 20, 10, 4), c = (12, 2, −3, −1), and 12w₁+2w₂−3w₃−w₄ returns x.
- The squared pieces are 576, 80, 36, 20 (sum 712 = ‖x‖²).
- x̂ = (18, 14, 10, 6), x−x̂ = (−4, 6, 0, −2), squared error 56 = 36+20.
- The choice by magnitude costs 80+20 = 100.
- Keeping two pixels costs at least 4²+10² = 116.

**Tilted example.**
- u₁, u₂, u₃ form a triangular, invertible matrix. ‖uᵢ‖² = 1, 5, 5 and u₂ᵀu₃ = 2.
- 4u₁+u₂+u₃ = (6, 3, 1).
- The residual is (2, 3, 1), with squared length 14 = 5+5+2·1·1·2.
- u₁ᵀ(2, 3, 1) = 2 ≠ 0.
- The projection is 6u₁, with residual (0, 3, 1) and squared error 10.

**Text fields.**
- The coefficient formula, the error formula (with both indices dropped), the projection statement and the "k largest" rule in the one sentence and core idea are correct for an orthogonal basis.
- The exceptions are findings F3 and F4.

## 2. Fit with the lesson

- Notation (W, c, x̂, wᵢ) matches the lesson. The left example uses the lesson's own basis.
- span and ⊥ are covered by prior knowledge.
- "Anteil-Energie", "piece energy" and "Lotfußpunkt" come from neither source. They are harmless (F8).
- Where the comic claims more than is true, see F3 to F6.

## 3. Closing task

The comic uses different bases and signals from the closing task. It shows methods that the lesson already teaches (choice by piece length, cross-term expansion, comparison with the projection) and gives away no answer. Nothing in it contradicts the scoring. F5 is the one sentence a learner could misapply in item 2.

## 4 and 5. Pictures and editions

There are no geometric drawings, arrows or angles to check. The differences in content and the reading problems are listed in F1, F2 and F11 to F14.

## 6. The path

The lesson states the decisive conditions correctly, and the comic's main boxes and worked numbers agree with it. No learner gets stuck.

## Findings

**F1 · fix · German picture, panel 1, last box.**
- It reads "Schiefe Basis (wⱼᵀwⱼ ≠ 0)". The English picture reads "(wᵢᵀwⱼ ≠ 0)".
- wⱼᵀwⱼ is a squared length. It is nonzero for every basis vector, orthogonal bases included, so it cannot characterise a tilted basis.
- At this resolution both indices look like j to me. I am not completely certain of the first one, so please check the original.
- The intended condition is "wᵢᵀwⱼ ≠ 0 for at least one pair i ≠ j".

**F2 · fix · German picture, panel 1, error formula.**
- The heading says "über weggelassene i", and the second sum says only "i ≠ j". Nothing says that j is dropped too.
- The English picture ("dropped i ≠ j"), the lesson and the comic's own text do say so.
- If j may be a kept index, the formula is false. In the lesson's example w₁ = (3,4), w₂ = (1,1), x = (9,11), dropping only c₂ gives a true error of 18. That reading gives 18 + 3·2·7 = 60.

**F3 · fix · alternative text, both languages.**
- "den Kreuzterm ‖u₂ + u₃‖² = 5 + 5 + 4 = 14" / "shows cross term ‖u₂ + u₃‖² = … = 14".
- ‖u₂+u₃‖² is the whole squared error. The cross term is 2u₂ᵀu₃ = 4.
- A screen-reader user gets this in place of the picture.
- In the same sentence, the German "den Abstand zur echten Projektion … mit Fehlerquadrat 10" is also garbled. The number 10 is the squared error of the projection, not a distance to it.

**F4 · fix · core idea, both languages.**
- "ab zwei weggelassenen Anteilen verändern Kreuzterme den Fehler (positiv oder negativ)" / "dropping two or more pieces adds positive or negative cross terms".
- The cross term can be zero in a tilted basis. In the comic's own basis u₁ᵀu₃ = 0, so ‖au₁+bu₃‖² = a² + 5b².
- It should say "können" / "can add".

**F5 · note · panel 1, robot's speech bubble, both languages.**
- "Entscheidend ist die Länge jedes Anteils" / "What matters is each piece's squared length" has no orthogonality condition in that clause.
- In a tilted basis it fails. With the comic's u vectors, x = −4u₁+2u₂+u₃ = (0, 4, 1) has squared pieces 16, 20, 5. Keeping one of them gives errors 33, 21 and 4, so the shortest piece is the best one to keep.
- The box below restricts the rule to orthogonal bases, hence only a note. Adding "In an orthogonal basis" to the bubble would remove the risk.

**F6 · note · tilted basis "misses the closest point".**
- It is stated without "in general" in the panel 2 bubble (both languages), the stumbling block and the English panel 3 bubble.
- It does not always miss. For x = au₁+bu₃, keeping au₁ gives exactly the projection, because u₁ ⊥ u₃.
- The panel 1 box does say "meist" / "usually". The panel 2 bubble also omits "of the kept subspace".

**F7 · note · panel 3, right box, both languages.**
- The number 10 appears twice with different meanings: "14 ≠ 10" (5+5 without the cross term) and "Fehlerquadrat 10 < 14" (the projection error).
- Their equality is a coincidence. A learner could conclude that leaving out the cross term gives the projection error.
- A different signal would avoid this.

**F8 · note · title and panels.** "Anteil-Energie" / "piece energy" is never defined, though the formula beside it makes the meaning clear. "Lotfußpunkt" (German panel 4) is new but harmless.

**F9 · note · title, both languages.** "x̂ = Σ cᵢwᵢ" has no "kept i". Without it the sum would be x. Panel 1 gets this right.

**F10 · note · panel 2.** Amina asks about c₂ = 2 and c₃ = −3 before panel 3 has introduced the signal they belong to.

**F11 · note · German picture, panel 4, sign.** The index of the third vector looks as if it could be a 5 ("b₅") instead of 3. I cannot read it with certainty, so please check the original. A real 5 would need correcting. The English sign reads b₃.

**F12 · note · German picture, panel 3, left box.** In "Anteil-Quadrate cᵢ²‖w?‖²" I cannot tell with certainty whether the index of w is i or 1. Please check it. It should be i.

**F13 · note · panel 4, Amina's bubble, both languages.** She says x̂, while the task beside her uses s and ŝ.

**F14 · note · smaller differences between the editions.**
- The panel 1 bubble says "Länge" in German and "squared length" in English. The ranking is the same.
- The panel 3 bubble says the tilted angle "changes the error" in German and "misses the projection" in English.
- The panel 4 question says "Fehler" in German and "squared error" in English.

Comics correct: no
Editions of the comics: not equivalent
Closing task untouched: yes
Path: confirmed

## Corrections after call 1

- **F1**: the German picture (panel 1) did carry the wrong index; the last box now reads "Schiefe Basis (wᵢᵀwⱼ ≠ 0)".
- **F2**: corrected in the German picture (panel 1): "Fehler (über weggelassene i, j):".
- **F3**: corrected in the alternative text of both editions: the cross term is 2u₂ᵀu₃ = 4, the squared error 14, and the projection has squared error 10.
- **F4**: corrected in the core idea of both editions: "können" / "can add".
- **F6**: corrected in both pictures (panel 2) and in the stumbling block and panel 2 of both editions: "meist nicht" / "usually not", "usually miss".
- **F11**: the German sign (panel 4) did look like b₅; it now clearly reads b₃.
- **F12**: the index in the German picture (panel 3) now clearly reads i.
- **F5, F7 to F10, F13, F14**: left as notes.

## Call 2 · the corrections

# Check of the corrections: comic u14-03-signal-compression

All four *fix* findings are resolved, and I found no new error in mathematics. I raise only notes.

## 1. My earlier findings

| Finding | Status | What the current text or picture shows |
|---|---|---|
| **F1** (fix) | **resolved** | German panel 1 reads "Schiefe Basis (wᵢᵀwⱼ ≠ 0)", with i and then j, as in the English picture. |
| **F2** (fix) | **resolved** | German panel 1 is headed "Fehler (über weggelassene i, j):". This restricts both sums to dropped indices, and the second keeps "i ≠ j". |
| **F3** (fix) | **resolved** | Both alternative texts give the cross term 2u₂ᵀu₃ = 4, the squared error 5 + 5 + 4 = 14, and squared error 10 for the projection 6u₁ = (6, 0, 0). All are correct. |
| **F4** (fix) | **resolved** | The core idea says "können … vergrößern oder verkleinern" and "can add positive or negative cross terms". |
| **F5** (note) | **left as a note** | The bubble still has no orthogonality condition for the length criterion. It can stay, since the box beside it limits the "k largest" rule to orthogonal bases. |
| **F6** (note) | **resolved** | Panel 2 (pictures and texts), the stumbling block and the panel 1 box say "meist" / "usually". The English panel 3 bubble still says "misses the projection" without a hedge. It can stay, because it opens with "On the right", where the projection is indeed missed. |
| **F7** (note) | **left as a note** | "14 ≠ 10" and "10 < 14" still stand together. It can stay, since each 10 has its own explanation nearby. |
| **F8** (note) | **left as a note** | "Anteil-Energie" / "piece energy" is still not defined in words. It can stay, as the formula beside it gives the meaning. |
| **F9** (note) | **left as a note** | The title still has no "kept i". It can stay, as panel 1 states it. |
| **F10** (note) | **left as a note** | c₂ and c₃ still appear before their signal. It can stay, as panel 3 supplies the signal right after. |
| **F11** (note) | **resolved** | The German sign reads b₃. |
| **F12** (note) | **resolved** | German panel 3 reads cᵢ²‖wᵢ‖². |
| **F13** (note) | **left as a note** | Amina still says x̂ beside a task about ŝ. It can stay, as her sentence is a general statement. |
| **F14** (note) | **left as a note** | The wording still differs between the editions ("Länge" / "squared length", the panel 3 bubble, "Fehler" / "squared error"). It can stay, as no statement contradicts another. |

## 2. New errors

I found no new *blocking* or *fix* finding.

I recomputed the corrected numbers and the examples around them:
- u₂ᵀu₃ = 2, so the cross term is 4.
- ‖(2, 3, 1)‖² = 14, and ‖(0, 3, 1)‖² = 10.
- The left example gives c = (12, 2, −3, −1), piece energies 576, 80, 36, 20, and errors 56, 100 and at least 116.
- The quick check gives ŝ = (11, 9, 5, 3), with squared errors 46 against 50.

In the corrected places of the pictures, the indices and transposes are legible and correct. I see no leftovers of old lettering.

Two notes, neither of which I reported the first time:

- **N1 · note · alternative text, both languages.** The right-hand example never says that only 4u₁ is kept. A reader can infer it from "‖u₂ + u₃‖²", but stating it would help a screen-reader user.
- **N2 · note · English panel 3 text.** "keeping 4u₁ … incurs u₂ᵀu₃ = 2" is loose wording. What is incurred is the cross term 2u₂ᵀu₃ = 4. The following "5 + 5 + 4 = 14" is correct.

A matter of layout, not an error: the English panel 2 speech bubble runs up to the panel frame. All its words are readable.

## 3. Two editions

The two editions now state the same mathematics, with the same numbers and hypotheses. The differences left (F14) are in wording and emphasis.

## 4. The path

The path can be walked with the comics as they are. The conditions for orthogonal and tilted bases agree with the lesson. The closing task uses other bases and signals, and the comics do not give away its answers.

Comics correct: yes
Editions of the comics: equivalent
Closing task untouched: yes
Path: confirmed
