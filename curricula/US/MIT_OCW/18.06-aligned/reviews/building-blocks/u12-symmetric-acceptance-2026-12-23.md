# Acceptance with the new idea comics · Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen

| | |
|---|---|
| Block | Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen (`b2960393-9679-56e7-8803-3d3056010a51`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:836cbfa9701665fbf1b7413dca01f62126d6125eb42712d622c2faa65b217275` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | approved |
| Occasion | Idea comics were added to all three goals (pull request #615): u12-01-symmetric-eigenvalues, u12-02-spectral-theorem and u12-03-pivot-signs. |
| Method | Claude Code 2.1.356, effort high, no tools. One fresh call got the current packets A and B in both languages, the new comics as pictures, the [reading of the path](u12-symmetric-path-2026-12-23.md) of this day, the [level reading](u12-symmetric-level-2026-12-21.md) with its addendum, and the [approval of 21 December 2026](u12-symmetric-acceptance-2026-12-21.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `u12-symmetric-path-2026-12-23.md` `sha256:811bcdfc6f452c62791b0126ddfc20ac31dad0feabc58f750822b28359ba5f38`, `u12-symmetric-level-2026-12-21.md` `sha256:d1641b23826bd943b61c485812912155628edb54b05b0f1338dcf5e36e9a5108`, `u12-symmetric-acceptance-2026-12-21.md` `sha256:4fcadf769526d4b1bbc570a8de296b3516fc27ccf97883f0285972e637cd2bf6` |

The reader’s answer follows unedited.

## Answer

# Review of block 29 with its idea comics

I found no blocking and no fix finding.

## The five questions

1. **One idea.** Each comic serves its goal: real eigenvalues and perpendicular eigenvectors, then QΛQᵀ, then pivot signs. None brings in a new topic or contradicts its lesson. I recomputed the examples, inverses, pivots and panel questions in the pictures and found no numerical error.
2. **Path reading.** Its fix findings F1–F3, F5–F10 and N1 are settled in the texts and pictures shown. I found no further error that needs a fix in either language.
3. **Level.** The demand is not lowered. No comic shows the data or results of the closing task. The patterns closest to it (projector split and inverse, two pivot counts with an interval, a nonsymmetric counterexample) are already worked in the lessons.
4. **Chats.** The comics could tell against the recorded chats in one way. A learner may ask about a comic's figures or panel question, which the coach does not know, and neither chat tests this. It does not undo criterion 4. The comics are optional, and the coach's context and the steps the chats walk through are unchanged.
5. **Approval.** I see nothing that keeps the block from M9.

## Findings

- **note · Comic 3, panel 4 (question and answer on the page).** It rehearses part 3 closely: threshold 2, M − 2I, interval (0, 2), with the hypothesis and endpoint checks written out. The matrix and counts differ (M: 0 negative, 1 in (0, 2), 2 above 2; T: 1, 1, 1), and the test-signal application is absent. A different threshold would be a better choice.
- **note · Comic 3, panel 3, right card and its description** ("Rechts beweist … den 2×2-Fall" / "proves the 2×2 sign match"). The picture argues only the case ac − b² > 0 and stops before concluding that pivots and eigenvalues have the same signs. The core idea adds det A < 0, and the lesson has the full proof.
- **note · Comic 1, German bubble in panel 3.** "die Wurzel zur Quadratsumme" means the radicand. "verschiedene Eigenräume … lassen sich innen orthogonal wählen" should say that orthogonal vectors can be chosen inside an eigenspace. The cards below are correct.
- **note · Comics 1 and 3, pictures.** The general n×n facts are not marked there as used without proof. The lessons and core ideas say so.
- **note · Level addendum of 23 December.** It carries the reading over without a new comparison and points to this acceptance record for the check. That check is the one under question 3.

Level reading still holds: yes
Chats still hold: yes
Verdict: approved

## One fact made exact

The question told the reader that the coach gets no comic. That holds by default, and the chats were recorded that way. For a learner who selects the comic package, the coach also gets the title of the comic, the link and one sentence. The reader got the exact facts in [a later question](comics-u12-u14-coach-2026-12-23.md) of this day and kept the verdict on the chats of this block.
