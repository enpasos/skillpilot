# Acceptance with the new idea comics · Ähnliche Matrizen und jordansche Normalform

| | |
|---|---|
| Block | Ähnliche Matrizen und jordansche Normalform (`37a275b6-7e31-5396-9e53-fe45ab88edc7`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:0ae6f7873a358d44ca1e327479bd30e168baf1685d4840450c2f1029dc0ac9a3` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | approved (after a withheld first answer) |
| Occasion | Idea comics were added to both goals (pull request #619): u13-01-similar-matrices and u13-02-jordan-form. |
| Method | Claude Code 2.1.356, effort high, no tools. Two fresh calls. The first got the current packets A and B in both languages, the new comics as pictures, the [reading of the path](u13-similar-path-2026-12-23.md) of this day, the [level reading](u13-similar-level-2026-12-21.md) with its addendum, and the [approval of 21 December 2026](u13-similar-acceptance-2026-12-21.md), which assessed both chats turn by turn, and withheld the approval. The second got that answer, the corrections, packet A in both languages, the pictures of the comic concerned and the reading of the path with its third call. The two chats were not repeated. |
| Inputs of the first call | `u13-similar-path-2026-12-23.md` `sha256:e0a34ab4c5d00ad9c665ca6b9233ea10c013fca9553dee8e27bb77f40f52ef96`, `u13-similar-level-2026-12-21.md` `sha256:87f40965ff1dcd4195d466848eca1787ac6dec1ac9dacb31b12684a316146b91`, `u13-similar-acceptance-2026-12-21.md` `sha256:1d4ccbbc044758d4aebe2f192a8dd2b80db9ac232ddbd2fda768d9549cd174c5`, contentSha256 `sha256:c2ec4198840316c846894b7e921f486f4f9ba64e3a12d051d22f1a04406ac3ad` (state before the correction) |
| Inputs of the second call | `u13-similar-path-2026-12-23.md` `sha256:9a2a115c9e9816f03ff2f9ea386518028a48b207549b74b5325cfc0726cf68db` |

The reader’s answers follow unedited.

## First answer

# Review of block 31, "Ähnliche Matrizen und jordansche Normalform", with the idea comics

## 1. One idea

Both comics serve their goals and bring in no other topic. I recomputed the matrices, determinants, eigenvectors, ranks and both closing answers in the pictures and page texts and found no numerical error. One sentence needs correcting.

**F1 · fix · Comic 2, "In one sentence" / "In einem Satz", both editions**

> "… und bei doppeltem λ mit nur einer Eigenrichtung baut x₁ = (A − λI)x₂ ≠ 0 die 2×2-Kette AM = MJ₂(λ)!"
> "… and for a double λ with only one eigendirection, x₁ = (A − λI)x₂ ≠ 0 builds the 2×2 chain …"

The hypothesis that **A is 2×2** is missing. The clause just before it covers "2×2 and 3×3 matrices". "2×2 chain" can also be read as a chain of length 2 inside a 3×3 matrix.

Take A with rows (3,1,0), (0,3,0), (0,0,1). The eigenvalue 3 is double and has one eigendirection. With x₂ = (0,1,1):

- x₁ = (A − 3I)x₂ = (1, 0, −2), which is not zero.
- (A − 3I)x₁ = (0, 0, 4), which is not zero either.
- So x₁ is not an eigenvector, and there is no chain.

Panel 1 and the core idea state the restriction correctly, but this sentence is meant to stand on its own.

Suggested wording:
- "… und bei einer **2×2-Matrix** mit doppeltem λ und nur einer Eigenrichtung baut x₁ = (A − λI)x₂ ≠ 0 die Kette AM = MJ₂(λ)!"
- "… and for a **2×2 matrix** with a double λ and only one eigendirection, x₁ = (A − λI)x₂ ≠ 0 builds the chain AM = MJ₂(λ)!"

## 2. The path reading

Its three *fix* findings are settled in the texts and pictures I see. It found the problem in F1 itself (N10) with a valid counterexample, but left it as a note. I label it *fix*.

- **note · Comic 2, English picture, panel 3:** "3 − rank(A − 2I) sorts all 3×3 families!" The German says "alle drei 3×3-Fälle". The card directly below supplies "Triple λ = 2".
- **note · Comic 2, pictures, panel 1:** "genau 1 Eigenvektor pro Block" / "exactly 1 eigenvector per block" omits "independent". The lesson says it correctly.
- **note · Comic 1, German picture, panel 4:** "AM = MB prüft alles" is true for the M just constructed. In general det M ≠ 0 is also needed, as panel 3 says.

## 3. The level

The comics use none of the closing task's matrices. The patterns they show (M = S_A S_B⁻¹, eigenvector transfer, ranks to blocks, a 2×2 chain) are already in the lessons. They show no parameter family, no description of all M_G and no solution subspace. The demand is not lowered.

- **note · Level addendum of 23 December:** it says the reading is carried over and that "the check is recorded" in the acceptance of 23 December. That check is this review, so the sentence was written ahead of it.

## 4. The chats

Against carrying them over: they predate the comics, and the coach does not know the comics. A learner who asks about a panel or brings Pilot's question into chat was never tested.

This does not undo criterion 4. The comics are optional, and the lessons, task and coach context are unchanged. The recorded phases therefore still describe the path.

## 5. The approval

F1 is the one thing that keeps the block from M9. Correcting that sentence in both editions changes neither the lessons nor the closing task.

Level reading still holds: yes
Chats still hold: yes
Verdict: withheld

## What followed

- **F1**: corrected in the one sentence of comic 2, both editions. German: "Jeder Jordan-Block J_k(λ) trägt genau einen unabhängigen Eigenvektor bei, also zählt n − Rang(A − λI) die Blöcke zu λ – und bei einer 2×2-Matrix mit doppeltem λ und nur einer Eigenrichtung baut x₁ = (A − λI)x₂ ≠ 0 die Kette AM = MJ₂(λ)!" English: "Each Jordan block J_k(λ) contributes exactly one independent eigenvector, so n − rank(A − λI) counts the blocks for λ—and for a 2×2 matrix with a double λ and only one eigendirection, x₁ = (A − λI)x₂ ≠ 0 builds the chain AM = MJ₂(λ)!"
- **Closing question of comic 2, German**: reordered so that the printed sheet fits its page, with the same task: "… – und bestimme die Jordan-Matrizen von T = … und R = … über Rang(T − 4I) und Rang(R − 4I) – sind T und R ähnlich?" instead of "… – und entscheide über Rang(T − 4I) und Rang(R − 4I), welche Jordan-Matrizen T = … und R = … besitzen und ob T und R ähnlich sind!".

The reader of the path checked these changes in its [third call](u13-similar-path-2026-12-23.md).

## Second answer

# Targeted check on block 31

## 1. F1 is settled

**The corrected sentence is true in both editions.** Let A be 2×2 with a double λ and one eigendirection, and N = A − λI. Then N ≠ 0 and N² = 0. For Nx₂ ≠ 0, x₁ = Nx₂ is an eigenvector, M = [x₁ x₂] is invertible, and AM = MJ₂(λ). My 3×3 counterexample no longer falls under the sentence. German and English say the same.

**The other places where the chain appears are consistent with it:**
- Panel 1, in picture and page text, restricts to 2×2 with A ≠ λI and N² = 0.
- The core idea requires 2×2, A ≠ λI and a double λ.
- Pilot's bubble in panel 1 states only the relation between chain columns. It does not claim that any x₂ works.
- Leo's bubble in panel 4 assumes N² = 0.

My earlier answer also mentioned a preceding clause about "2×2 and 3×3 matrices". The sentence as shown now has no such clause, and I cannot verify that remark. The finding and its counterexample did not depend on it.

## 2. Nothing else keeps the block from M9

**The reordered German closing question asks for the same things** and agrees with the English question, Pilot's bubble and the page answer. I recomputed that answer:
- CM = MJ₂(4) = [[8, 6], [4, 1]], with det M = −1.
- rank(T − 4I) = 2 gives J₃(4).
- rank(R − 4I) = 1 gives diag(J₂(4), 4).
- So T and R are not similar.

I found no new error. My earlier notes remain notes.

The closing task is unchanged and the comics still use none of its matrices, so the level reading holds. The changes touch no lesson, task or coach context, so my judgement on the chats also holds.

Level reading still holds: yes
Chats still hold: yes
Verdict: approved

## One fact made exact

The question told the reader that the coach gets no comic. That holds by default, and the chats were recorded that way. For a learner who selects the comic package, the coach also gets the title of the comic, the link and one sentence. The reader got the exact facts in [a later question](comics-u12-u14-coach-2026-12-23.md) of this day and kept the verdict on the chats of this block.
