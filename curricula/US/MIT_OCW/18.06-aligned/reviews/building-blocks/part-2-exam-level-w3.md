# Level comparison · Teil II verbinden

| | |
|---|---|
| Block | Teil II verbinden (`8e630992-f976-5d0e-9b9a-25a1b98e60a8`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:702ccd20f6c8014f3dccb1cdd639f5389f13fe83aab22ead788f81ce7aac2fc3` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), together with the items of the previous level comparison and the block's lines of the fix log, round 2, and asked for skills, demand, steps and workload per exam problem, whether each previous item is resolved or declined with a reason that holds, findings decided one by one with a reason (blocking for categories A to D, for a skill clearly below the exam level or an unfair workload, and for an E or F item that would lead to a wrong result; listed for other E and F items; note for the rest), an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Level comparison: closing task "Prüfung zu Teil II", Linear Algebra (SkillPilot)

I checked all computations in the model solution and found no mathematical errors. These include the eigenvector checks, the inverse of M, the pairs (2,−1) and (−2,1), D₁…D₄ and the closed form, the c = −5 and c = −45 cases, Uₙ with its corner coefficients, B, C, the area √205, the volume 5 and det K. The rubric points add up to 20. I could only read the German edition, so I raise nothing about divergences between editions.

## 1. Skills and mapping

| Skill in the task | Mapped exam problems |
|---|---|
| A. Spectrum of a projection from P² = P, eigenvectors on the image and its complement, trace, determinant, singularity | Quiz 2, Problem 1(b), 1(c); Final, Problem 5(c); Quiz 3, Problem 1(b)–(d) (same spectral picture for a reflection) |
| B. The family aP + bI: invertibility, inverse, orthogonality (reverse question), reflection and determinant depending on dimension k | Quiz 3, Problem 1(a)–(d); Quiz 3, Problem 2(a), 2(b) (inverse and conjugation handled through eigenvalues); Quiz 2, Problem 1(c) |
| C. Determinants of structured families for general n: cofactor recursion, first-order system, spectral closed form, growth factor, parameter families (c and corner x) | Quiz 2, Problem 3(a)–(d) (determinant of a family for general n, cofactor ratio, eigen-structure); Final, Problem 7(a)–(c) (cofactor, linearity in row 1 with a free corner parameter); Final, Problem 4(a), 4(b) and Quiz 3, Problem 3(a), 3(b) (decomposing a start vector into eigenvectors) |
| D. Gram–Schmidt, QR, area and volume, det(GᵀG), volume check via det K | Quiz 2, Problem 2(b), 2(c); Final, Problem 6(b), 6(c); Final, Problem 7(b) |

The course's own link (Quiz 2, Problems 1 to 3) covers A, C and the QR part of D. No exam problem examines area or volume through Gram–Schmidt heights, det(GᵀG), or the diagonal of R as the product of heights. Final, Problem 7(b) only names the determinant as a volume. For that part of D I judge by the level at which the exams use QR and Gram–Schmidt as steps (Quiz 2, Problem 2(b); Final, Problem 6(b)). No exam problem examines a determinant recursion written as uₙ₊₁ = Auₙ either; there I judge by how the exams use eigen-decomposition of a start vector.

## 2. Demand

- **A.**
  - The exams use the facts "eigenvalues 0 and 1, multiplicities from the dimensions of image and kernel, trace as eigenvalue sum" as known results or from geometry (Quiz 2, Problem 1(c); Final, Problem 5(c)).
  - The task demands a derivation from P² = P alone, an explicit independent eigenbasis, a linear-independence reason for the multiplicities, and a general singularity argument for every P ≠ I.
  - That is justification beyond the exams' routine and transfer demand.
- **B.**
  - Quiz 3, Problem 1 asks for the spectral picture of a reflection and Quiz 3, Problem 2(a) for an inverse via eigenvalues, both as justification or routine.
  - The task adds a two-parameter family with an inverse formula plus verification, a reverse question (find all (a, b) giving orthogonality, with exclusion of all others), and the dimension-k determinant rule.
  - The reverse question and the exclusion argument have no counterpart in the exams. Transfer and reverse demand are above.
- **C.**
  - Quiz 2, Problem 3 asks for one determinant formula, a cofactor ratio and eigenvectors for a given family. Final, Problem 7 gives numeric 4×4 determinants and one corner parameter handled by linearity in a row.
  - The task asks for general-n cofactor recursions with named submatrices, a first-order system, closed forms from the spectral decomposition, and growth explained by eigenvalues.
  - It adds two parameter families: a reverse question with an exclusion proof for c, and a corner family x with a boundedness condition. The corner family is the general-n analogue of the row-1 linearity in Final, Problem 7(c).
  - This is clearly above in transfer, justification and reverse demand.
- **D.**
  - The exams use Gram–Schmidt and QR in theory (Quiz 2, Problem 2) or with a trivial numeric case (Final, Problem 6(b)).
  - The task requires a full numeric Gram–Schmidt on three vectors with denominator 41, geometric justifications, a QR derivation of det(GᵀG) for a rectangular G, a reverse question for z, and a comparison of the determinant with the product of three concrete heights.
  - This is above in demand: the numbers are heavier, and it needs justification and reverse questions.

## 3. Steps and workload

I estimate about 45 solution steps in total, and 110–130 minutes for a well-prepared student.

| Part | Steps | Estimated time |
|---|---|---|
| 1 | 11–12 | 30–35 min |
| 2 | 18–20 | 50–60 min |
| 3 | 14–16 | 30–40 min |

Pro rata by points within one hour for 100 points:

- **Part 1 against Quiz 2, Problem 1 and Quiz 3, Problem 1:** these are 30 and 40 points, so about 18 and 24 minutes. Part 1 combines the content of both and needs about as long as the two together.
- **Part 2 against Quiz 2, Problem 3:** this is 40 points, so about 24 minutes. Part 2 is about twice as long.
- **Part 3 against Quiz 2, Problem 2:** this is 30 points, so about 18 minutes. Part 3 is about twice as long.
- **Final, Problems 5(c), 6(b) and 7:** 11 points each, so I compare by content only. Part 2 and Part 3 each contain several times the content of Final, Problem 7 or Problem 6(b).

The task as a whole spans roughly what Quiz 2 and Quiz 3 test together. It states "Es gibt keine Zeitvorgabe", so I do not judge the workload unfair.

## 4. Judgement per skill

- **A:** above. It needs derivations and a general proof where the exams accept known facts.
- **B:** above. It adds a reverse question, an exclusion argument and a dimension generalisation to the exams' reflection and inverse reasoning.
- **C:** above. Nothing in the exams asks for general-n recursions, a first-order system or parameter families with exclusion proofs.
- **D:** above, judged by the exams' use of QR and Gram–Schmidt as steps. The area and volume interpretation and the det(GᵀG) / R-diagonal link are not examined directly.

No skill is below the exam level.

## 5. Earlier items

- **E1 (time and workload unanchored):** the rule block now states "Es gibt keine Zeitvorgabe", so the workload cannot be unfair by time. The 17/20 pass mark is the course-wide bound, and the demand is above the exams, so the reason holds.
- **E2 (no time or setting stated):** the setting is now stated as untimed.
- **E3 (`proj-eigen` cap conflict):** the single cap sentence now reads "jede tragfähige allgemeine Herleitung oder jede begründete Zuordnung", meaning none at all. It is followed by "fehlt nur eine der beiden Zuordnungen, entfällt nur ihr 1 Punkt". The split 1.5 + 1 + 1 = 3.5 is consistent.
- **E4 (`proj-singular`, "jede Größe"):** the text now reads "jede orthogonale Projektionsmatrix P ≠ I beliebigen Formats n × n".
- **E5 (slip rule "genau einmal"):** the learner text now says the slip costs at most 0.5 "nur in dem Schritt, in dem er entsteht". It also carries the proviso on follow-up steps and the sentence on a maintained conceptual error.
- **E6 (`vol-height`, geometric justification without a point):** the step now allots 0.5 of its 1.75 points to the base-area-times-height reason, with C ⊥ plane and c − C in the plane.

## Earlier items
- **declined-accepted** · general (E1) · the task now states there is no time limit, so the workload cannot be unfair by time, and the 17/20 pass mark is the course-wide bound; a heavier-than-exam workload is acceptable when untimed.
- **resolved** · general (E2) · the rule block of the task text states "Es gibt keine Zeitvorgabe", so the setting is no longer missing.
- **resolved** · step `proj-eigen` (E3) · one cap rule (none of the general derivation, or no reasoned assignment at all, gives at most 0.25) and a single missing assignment costs only its own 1 point; the split 1.5 + 1 + 1 adds up.
- **resolved** · step `proj-singular` (E4) · now reads "jede orthogonale Projektionsmatrix P ≠ I beliebigen Formats n × n"; the stray "jede Größe" is gone.
- **resolved** · general, slip rule (E5) · the learner text now says the slip costs at most 0.5 only in the step where it arises, and carries the follow-up proviso, so it matches the grading principle.
- **resolved** · step `vol-height` (E6) · 0.5 of the 1.75 points now go to the geometric reason (base area ‖a‖‖B‖ times height ‖C‖), so the asked justification carries a point.

## Findings
- **note** · general · The estimated 110–130 minutes (about 45 steps) is well above any single mapped quiz problem pro rata, and above Final, Problem 7 by content; it is fair only because the task is untimed · Reason for the label: a wish about time and workload, not an error and not clearly unfair given "keine Zeitvorgabe".
- **note** · general (point distribution) · Several asked justifications carry only 0.25 each (`proj-vectors`, `proj-count`, `proj-singular`, `rec-growth`, `rec-corner-growth`, `vol-backward`; 1.5 points in total, below the 3-point slack to the pass mark), so a learner can skip them and still pass. Conversely one major miss (`proj-eigen`, `rec-corner-split`, or the missing C in `vol-height` plus `vol-qr`) costs about 3 points or more and fails alone against the 17/20 mark · Reason for the label: a matter of weighting, not a wrong result for a grader or learner.
- **listed (E)** · task item 1, last sentence ("Verwende dasselbe Paar (a, b)") · The pair is meant to be the one with a > 0, namely (2, −1), which the preceding sentences have just fixed · Reason for the label: a careful learner reads it from context; a wrong pair would be noticed because the sentence before names a > 0.

Overall level: above

Verdict: confirmed
