# Acceptance with the new idea comics · Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen

| | |
|---|---|
| Block | Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen (`864ba1c6-4412-5295-a85c-6e57f4e05006`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:aecf107d3cc7e32dadb061e5208b4475fd208477018b6bd86936e4e365ffef3e` |
| comicsSha256 | `sha256:cbba4b3838bcab22de002216fb69210e3c792682b2dd2fc39f58b24e90fc34c1` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2026-12-23 |
| Verdict | approved |
| Occasion | Idea comics were added to all three goals (pull request #625): u15-01-complex-numbers, u15-02-complex-vectors and u15-03-hermitian-matrices. |
| Method | Claude Code 2.1.356, effort high, no tools. One fresh call got the current packets A and B in both languages, the new comics as pictures, their package entries, the exact facts on what the coach gets, the [reading of the path](u15-complex-path-2026-12-23.md), the [level reading](u15-complex-level-2026-12-21.md) and the [approval of 21 December 2026](u15-complex-acceptance-2026-12-21.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `u15-complex-path-2026-12-23.md` `sha256:7d1a65f111b658c5fb5022f33282183b82d336b6beef2a5cb9f72dfd37481d95`, `u15-complex-level-2026-12-21.md` `sha256:a789edb4e2e7d2bf9563007214f5e22046f9b430880e7dbe86d061ffa107613a`, `u15-complex-acceptance-2026-12-21.md` `sha256:2d603af908a6434ebf7fc4c2dd4639c05cfb293dac7970d68f4d04d086cae68c` |

The reader’s answer follows unedited.

## Answer

# Review of block 36: complex numbers, complex vectors and Hermitian matrices

I found nothing blocking and nothing to fix. I recomputed the worked examples, closing questions and page answers of all three comics, comparing pictures, page texts and package entries in both languages.

## 1. One idea
The comics follow their lessons and the block's line: the conjugate, then the conjugate transpose, then Hermitian matrices. I found no new topic, no contradiction with a lesson and nothing a learner would be led to believe falsely.

## 2. The path reading
Its fix findings are settled in the current pictures and texts. The remaining points are all notes.

- **note · comic 1, page text of panel 1, both languages.** "$z_0w^k$ … gives all $n$ roots of $z^n=c\neq0$" does not say that $z_0^n=c$. The picture panel ("Once $z_0^n=c\neq0$") and the one-sentence summary on the same page both say it, so I do not rate this a fix.
- **note · comic 3, page text of panel 1, both languages.** "$\mathbf x^{\mathrm H}\mathbf y=0$ for $\lambda_1\neq\lambda_2$" does not introduce $\mathbf x,\mathbf y$ as eigenvectors. The summary and core idea do.
- **note · comic 3, panel 2 and stumbling block.** The question about $1\mp2i$ off the diagonal leaves out that the diagonal is real and the two entries are mirror images. It is a student's question, and panel 1 states the hypothesis $A^{\mathrm H}=A$.
- **note · comic 3, panel 3 bubble.** "$\lvert1-2i\rvert^2=5$ keeps both eigenvalues real" is a loose explanation. The reason is that $\lvert b\rvert^2\ge0$ and the diagonal is real: the discriminant is $(6-2)^2+4\cdot5=36$.
- **note · comic 1, both pictures.** The title and panel heading point to the unit circle, but no circle is drawn. The German picture also omits "equally spaced". The reading's reason for leaving F4 cites a drawing that does not exist. The page's core idea does state the spacing.
- **note · all comics.** Each page packs several results, which makes the one idea harder to pick out. This is a matter of design.
- **note · independence.** The comic path reading was made by the same model as I am (Claude Sonnet 5.6), so we may share blind spots.

## 3. Level
The level reading still holds. No comic shows the data or result of a scored step.

- **Power equation:** Comic 1 solves $z^3=-8$. Its root $-2$ does not solve $z^6=-64$, since $(-2)^6=+64$. The family pattern $z_0w^k$ is already in the lesson.
- **Eigenvectors:** Comic 2 uses a matrix with eigenvalues $3\pm i$, while $R$ has $3\pm2i$. The lesson already works through such a case.
- **Unitary entry $d$:** Copying the comic's diagonal pattern (conjugate entries) would give $6-3i$ instead of $-6+3i$.
- **Proofs:** The Hermitian proofs in comic 3 are already in the lesson and on the card.

## 4. Chats
Both chats still hold. The argument against this is that nobody has observed a chat with the comic package selected, where the coach offers a title, link and sentence. It does not change what criterion 4 showed: the package is optional, the default coach receives nothing about the comics, and both records ran that default.

## 5. Approval
Nothing keeps the block from M9. I did not check links, licences, file hashes or the two-page sheet that the package entries mention.

Level reading still holds: yes
Chats still hold: yes
Verdict: approved
