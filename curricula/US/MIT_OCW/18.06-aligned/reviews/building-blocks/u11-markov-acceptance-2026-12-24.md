# Acceptance with the corrected idea comics · Markov-Matrizen und stationäre Verteilungen

| | |
|---|---|
| Block | Markov-Matrizen und stationäre Verteilungen (`aac58c3a-f1f2-5bbd-85c9-2651a368b2ac`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:05497a34ec3f170e52b2116d9d1c2d33817baf1ca5875ce1fe55bacc46a15a07` |
| comicsSha256 | `sha256:56f1c9339b2f50508fdd6ad5371debe4daf6c30f72af2a264d30a8b20517fb43` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-24 |
| Verdict | approved |
| Occasion | The idea comics of its goals were read with their pictures for the first time and corrected: u11-05-markov-matrices, u11-06-markov-steady-state. |
| Method | Claude Code 2.1.356, effort high, no tools. One fresh call got the current packets A and B in both languages, the comics as pictures, their package entries, the exact facts on what the coach gets, the [reading of the path](u11-markov-path-2026-12-24.md), the [level reading](u11-markov-level-2026-12-21.md) and the [approval of 21 December 2026](u11-markov-acceptance-2026-12-21.md), which assessed both chats turn by turn. The two chats were not repeated. An approval of the same day preceded it; afterwards one package sentence was shortened to the length limit, so the approval was asked for anew. |
| Inputs | `u11-markov-path-2026-12-24.md` `sha256:acaa8fd51b45d11954392aed4699b7585fb3f8fb8fa070df9c7fe773227acd78`, `u11-markov-level-2026-12-21.md` `sha256:53bf4e447e7f4c6209c4071ce844e8b2404eca33a5543345509871b7b189f574`, `u11-markov-acceptance-2026-12-21.md` `sha256:c79a2a05029333363b429502c5da06bbd466cb9af911c2c214d01726cca77e90` |

The reader’s answer follows unedited.

## Answer

# Review of the Markov block

**1. One idea.** Both comics serve their goal and the block's question. Comic 1 covers eigenvalue 1 and the bound. Comic 2 covers flow balance and when the start is forgotten. Neither brings in another topic or contradicts its lesson. I recomputed the matrices, vectors, limits and quick-check answers in both languages and found no numerical or sign error.

**2. Path reading.** The fix findings F1 to F3 are settled in pictures, page texts and package entries. I agree that what was left of F4, F6 and F10 is note-level. I add one small point the reading did not raise (second note below). The path reader is the same model as I am (claude-sonnet-5-6), so our blind spots may overlap.

**Findings**

- **note** · Comic 1, board in panel 1, both languages: "Für jedes λ ≠ 1 gilt: … x₁ + … + xₙ = 0" / "Whenever λ ≠ 1: component sum …" does not say that x is an eigenvector of A for λ. The bullet above speaks of A's eigenvector, and panel 2 speaks of eigenvectors, so the intended reading is clear. Naming x would still be better, because the claim does not hold for Aᵀ, which appears on the same board.
- **note** · Comic 1, page texts for panels 1 and 3, both languages:
  - Panel 1 chains "A − I singular → λ₁ = 1, real |λ| ≤ 1, and ∑xᵢ = 0". The last two do not follow from singularity. They need the Markov conditions, which the panel states at its start, and the picture lists them separately.
  - The panel 3 text gives the bound with "(x ≠ 0)" but drops "Ax = λx". The picture and the core idea include it.
- **note** · Comic 2, panels 3 and 4: the counts are not called "expected" there. The page text, panel 1 and the lesson supply this.
- **note** · Comic 2, left card: A has a = 1/4 and f = 1/2, so it shows f = 2a and the share 2/3, which is the closing task's target (see question 3).

**3. Level.** The demand is not lowered.
- The bound proof in comic 1 (`markov-size`) and the zero-sum condition are already written out in the lesson of goal 1.
- Comic 1 shows neither M's fixed vector (7,13,9) nor the sufficiency construction.
- Comic 2's example is not a solution pair. From (300, 900) it would give h₂ = 800 − 500/16 = 768.75, not 780.
- It does illustrate the relation behind `chain-fbalance` (0.25 P). The learner must still derive it for the task's data, and the lesson already shows the same backward method with a share of 3/4.

**4. Chats.** The argument against reusing them is that they were recorded without the comic package. So the case where a learner selects it, and the coach offers title, link and sentence, was never walked through. The sentences were also corrected afterwards. This does not affect what the two records show: the default chat receives nothing from the comics, and the closing task and card deck never get them. Entry, instruction, pause, resumption, assessment, feedback and next step therefore still stand. The optional offer itself remains untested.

**5. Approval.** I see nothing that keeps the block from M9. I did not check the comic links, the two-page sheet named in the package sentences, or the program-established facts.

Level reading still holds: yes
Chats still hold: yes
Verdict: approved
