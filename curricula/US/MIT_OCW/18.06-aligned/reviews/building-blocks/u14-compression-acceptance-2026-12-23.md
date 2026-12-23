# Acceptance with the new idea comics · Kompression in einer guten Basis

| | |
|---|---|
| Block | Kompression in einer guten Basis (`d04f4760-2510-5e42-93e8-0ee7d2b46147`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:da13496e7d4ba4f9f00bb2a1bbe199068bff3306d0844cb5e0f0ad8b4b936eec` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | approved |
| Occasion | An idea comic was added to the only goal (pull request #620): u14-03-signal-compression. |
| Method | Claude Code 2.1.356, effort high, no tools. One fresh call got the current packets A and B in both languages, the new comics as pictures, the [reading of the path](u14-compression-path-2026-12-23.md) of this day, the [level reading](u14-compression-level-2026-12-21.md) with its addendum, and the [approval of 21 December 2026](u14-compression-acceptance-2026-12-21.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `u14-compression-path-2026-12-23.md` `sha256:43d0161bf3608bad5f7edd545262b115007d29bb7c46b63cb79cadf137edfc09`, `u14-compression-level-2026-12-21.md` `sha256:5de19b333cd5f5a82ee5a7aa8abc267a8f3ba1b4d247d07dfe52fbb9c6c5eee2`, `u14-compression-acceptance-2026-12-21.md` `sha256:d8521304aa00f9e673245feb5c6c571bcf902afaa45d078214db45b2d7917d37` |

The reader’s answer follows unedited.

## Answer

# Review: Compression in a good basis (block 34), with the new idea comic

I found no blocking or fix finding. I recomputed the numbers in all three comic examples, in both languages, and checked the corrected places in the pictures.

## Findings

**1. note · Level · panel 4 task with its answer, and panel 3 left (both languages).**
The comic shows a finished pattern for Part 1 of the closing task:

| | Optimal pair | Magnitude pair | Reason |
|---|---|---|---|
| Comic task, s | (c₁, c₂), error 46 | (c₁, c₃), error 50 | b₂ is longer than b₃ |
| Closing task, x | (c₁, c₂), error 52 | (c₁, c₃), error 66 | w₂ is longer than w₃ |

The lesson states this rule, but its worked example has no case where the two rules disagree. The comic therefore brings the learner closer to `comp-orth-keep` and `comp-orth-size`.

It remains a note because the basis and data differ. A copied pair without its own piece lengths or error comparison earns no credit for the justified choice. If the comic is revised anyway, put the disagreement at other positions.

**2. note · Panel 1, robot's bubble (both languages).**
"What matters is each piece's squared length" has no orthogonality condition in its own clause. For x = −4u₁ + 2u₂ + u₃ = (0, 4, 1), the squared pieces are 16, 20 and 5. Keeping one of them gives errors 33, 21 and 4, so the shortest piece is the best one to keep. The rest of the sentence and the box beside it give the orthogonal setting. Adding "In an orthogonal basis" would remove the risk.

**3. note · Panel 3, right box.**
The heading names only u₂ᵀu₃ = 2, which explains the cross term. Missing the projection has a different cause: u₁ᵀ(u₂ + u₃) = u₁ᵀu₂ = 2. The box correctly says that the residual is not perpendicular to u₁. Because both products equal 2, a learner could still confuse the two causes.

## Your five questions

1. **One idea.** The comic stays on the block's idea, adds no other topic and agrees with the lesson.
2. **Path reading.** Its four fix findings are settled in the texts and pictures, and I agree that its open items are notes. I am the same model as that reader, so my check is a separate reading but not a fully independent kind of check.
3. **Level.** The comic shows no data or result of the closing task. The level reading already called the task close to the taught examples, and it judged the level by the component skills. Finding 1 adds to that closeness but does not change those skills. The 23 December addendum gives no reasoning about this closeness.
4. **Chats.** The point against them is that neither shows a learner who has read the comic, for example one bringing its task or the term "piece energy" to a coach that has never seen it. This does not affect what criterion 4 asks for here. The comic is optional, its mathematics matches the lesson, and the entry-to-next-step sequence does not depend on it.
5. **Approval.** I see nothing that keeps the block from M9.

Level reading still holds: yes
Chats still hold: yes
Verdict: approved

## One fact made exact

The question told the reader that the coach gets no comic. That holds by default, and the chats were recorded that way. For a learner who selects the comic package, the coach also gets the title of the comic, the link and one sentence. The reader got the exact facts in [a later question](comics-u12-u14-coach-2026-12-23.md) of this day and kept the verdict on the chats of this block.
