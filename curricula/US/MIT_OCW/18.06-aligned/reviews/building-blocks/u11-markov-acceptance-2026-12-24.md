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
| Method | Claude Code 2.1.356, effort high, no tools. One fresh call got the current packets A and B in both languages, the comics as pictures, their package entries, the exact facts on what the coach gets, the [reading of the path](u11-markov-path-2026-12-24.md), the [level reading](u11-markov-level-2026-12-21.md) and the [approval of 21 December 2026](u11-markov-acceptance-2026-12-21.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `u11-markov-path-2026-12-24.md` `sha256:71b52085ceb2adf757a8b424c403d8ddf62d4faf76e59bea7965223892474303`, `u11-markov-level-2026-12-21.md` `sha256:53bf4e447e7f4c6209c4071ce844e8b2404eca33a5543345509871b7b189f574`, `u11-markov-acceptance-2026-12-21.md` `sha256:c79a2a05029333363b429502c5da06bbd466cb9af911c2c214d01726cca77e90` |

The reader’s answer follows unedited.

## Answer

# Review: Markov matrices and steady states (block 28)

I found no blocking or fix findings. I recomputed the examples in both comics, in both languages and including the page texts and package entries, and the numbers hold.

**1. One idea.** Both comics serve their goals: eigenvalue 1 with the bound, then the steady state and when the chain converges. Neither pulls in another topic or contradicts its lesson. The swap matrix comes from the lesson of goal 2.

**2. Path reading.** F1–F3, the three fix findings, are resolved in the pictures and texts as they stand. F4, F6 and F10 were left, and I agree they are notes. I found no error of fix weight that the reading missed.

**3. Level.** Comic 1 shows the bound argument, which the lesson of goal 1 already gives in full. Neither comic shows P, Q, M, the fixed vector (7, 13, 9), the sufficiency construction or an admissible pair (a, f). The level reading, "above", stands.

**4. Chats.** The default coach gets nothing from the comics, and no coach gets them for the closing task. What could speak against the old records is that the corrected package sentences reach the coach when a learner selects the package. The default walkthroughs do not cover that, and the corrected sentences agree with the lessons.

**5. Approval.** Nothing keeps the block from M9.

## Findings

1. **note · Comic 1, panel 1 board, both languages.** "Whenever λ ≠ 1: component sum x₁ + … + xₙ = 0" never says what x is. "A's eigenvector lies in N(A − I)" also omits "for eigenvalue 1".
   - The claim would be false for Aᵀ: with the comic's B, Bᵀ(2, −5) = (0.3)(2, −5), and the sum is −3.
   - The line above contrasts Aᵀ with A's eigenvector, and panel 3 states A·x = λx, so the context supplies the meaning.

2. **note · Comic 2, picture, panel 3.** The formula for uₖ is not labelled as an *expected* count. The page text and the lesson say so.

3. **note · Comic 2, crate example.** It has a = 1/4 and f = 1/2, so f = 2a, and its share of 2/3 equals the task's target.
   - It is not a solution pair: from (300, 900) it gives h₂ = 800 − 500/16 = 768.75, not 780.
   - At most it illustrates the 0.25-point step `chain-fbalance` with one instance. The learner still has to derive the relation.

4. **note · Chats.** Neither recorded chat had the optional comic package selected, so the coach's offer of a comic has not been observed.

5. **note · Evidence record.** The new path reading gives the prior-knowledge digest as `095e3c…`, while the approval of 21 December cites `533b76…`. I rely on the program's statement that the prior knowledge is identical. The two digests may be computed differently, but the packet does not say, and the record would be clearer if it did.

Level reading still holds: yes
Chats still hold: yes
Verdict: approved
