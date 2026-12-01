# Rescoring of N7, N9, N11 and N14 at integration

Slice A5, 1 December 2026. The integration brief (decision of the coordinating agent under the Product Owner's blanket approval of 30 November 2026) carries the three common marking rules of revision 2 into the four tasks that revision 2 left unchanged: N7, N9, N11 and N14. Their German and English grading notes now hold the same three paragraphs as every task of revision 2 (**Sichtbarer Rechenweg / Visible working**, **Begründungen und Querverweise / Reasons and cross references**, **Folgefehler / Follow-on errors**); the two sentences they replace ("Ein Rechenfehler kostet … höchstens 1 BE …" and "Sichtbare Nachweise zählen auch dann, wenn sie unter einem anderen Teil stehen …") are removed. Task, solution, rubric rows, points and pass marks are unchanged; the headers of the four sources say so.

**Reading of "a single calculation step".** A value counts without written working if it follows from values in the task or earlier in the work by one arithmetic operation and it is unambiguous from which (for example $m \cdot v$, $F \cdot s$, $\frac{\Delta p}{\Delta t}$). A relation with more operations ($m g h$, $\frac{1}{2} m v^2$, the area of a triangle in a force-time graph, $F \cdot s \cdot \cos\alpha$) must stand once with its values for that kind of value; afterwards further values of the same kind count without new working. A check that a total is zero needs the single contributions. This is the reading revision 2 applied to the energies of N12 and the table of N1.

The old scores are author / marker A / marker B of revision 1 (`tmp/e1-handover/reviews/he-p1/marking-comparison.tsv`); the new score is the sealed author score in `a5-<task>-author-scores.json`. The author scores of revision 1 stay sealed and unchanged beside these files.

| Task | Sample | Old: author / A / B | New | Pass | What decides now |
| --- | --- | --- | ---: | --- | --- |
| N7 | N7-01 | 20 / 20 / 20 | 20 | pass | unchanged |
| N7 | N7-02 | 19 / 19 / 19 | 19 | pass | unchanged: the slip $80 : 40 = 2{,}5$ costs its criterion once |
| N7 | N7-03 | 15 / 15 / 15 | 15 | fail | unchanged: $+80\,\mathrm N$ and $a = \frac{80}{40}$ are single steps |
| N7 | N7-04 | 16 / 16 / 16 | 16 | fail | unchanged |
| N7 | N7-05 | 17 / 17 / 17 | 17 | pass | unchanged: arrow lengths and accelerations are single steps |
| N9 | N9-01 | 20 / 20 / 20 | 20 | pass | unchanged |
| N9 | N9-02 | 18 / 18 / 18 | 18 | pass | unchanged: $m g h$ stands with values in part 5, so the other potential energies count; the slips cost their criterion once and their follow-on values count |
| N9 | N9-03 | 15 / 15 / 15 | 15 | fail | unchanged |
| N9 | N9-04 | 14 / 14 / 14 | 13 | fail | $48\,\mathrm N$ without working |
| N9 | N9-05 | 16 / 15 / 15 | 16 | fail | unchanged: the lifting work $78{,}5 \cdot 2{,}5$ is a single step |
| N9 | N9-06 | 17 / 18 / 17 | 11 | fail | $18\,\mathrm J$, $48\,\mathrm N$, all potential energies and $\Delta E_\mathrm{pot}$ stand without working, and $m g h$ is nowhere written. N9-06r in `a5-n9-answers.md` writes out the working N9-06 meant and keeps its three omissions: 17, pass |
| N11 | N11-01 | 20 / 20 / 20 | 20 | pass | unchanged |
| N11 | N11-02 | 18 / 18 / 18 | 18 | pass | unchanged: momenta and mean forces are single steps; the two slips cost their criterion once, $p_\mathrm{nach} = 0$ and $v_\mathrm{nach} = 0$ follow |
| N11 | N11-03 | 16 / 16 / 16 | 15 | fail | forces on the dummy without working |
| N11 | N11-04 | 15 / 14 / 13 | 11 | fail | pair without the single momenta, impulse without the area, $p_\mathrm{nach}$ without the momentum before, forces on the dummy without working |
| N11 | N11-05 | 15 / 16 / 15 | 13 | fail | "Summe null" without the single momenta, forces on the dummy without working |
| N11 | N11-06 | 16 / 16 / 15 | 15 | fail | "Gesamtimpuls null" without the single momenta |
| N11 | N11-07 | 17 / 17 / 17 | 14 | fail | impulse without the area, $p_\mathrm{nach}$ without the momentum before, deformation and forces on the dummy without working. N11-07r in `a5-n11-answers.md` writes out the working N11-07 meant and keeps its three omissions: 17, pass |
| N14 | N14-01 | 20 / 20 / 20 | 20 | pass | unchanged: part 3 sets up $P(t_2) - P(t_1) = \int F^\mathrm{ext}\,\mathrm dt$, so the momenta of part 4 are values of a kind already worked |
| N14 | N14-02 | 19 / 19 / 19 | 19 | pass | unchanged: the slip $0{,}020$ costs its criterion once, the $7\,\%$ follow |
| N14 | N14-03 | 5 / 5 / 5 | 5 | fail | unchanged |
| N14 | N14-04 | 14 / 14 / 14 | 14 | fail | unchanged |
| N14 | N14-05 | 17 / 17 / 17 | 17 | pass | unchanged |

**The four kinds of sample after the rescoring.** N7: N7-01 20, N7-02 19, N7-03 15 (fail), N7-04 16 (fail), N7-05 17. N9: N9-01 20, N9-02 18, N9-03 15, N9-04 13, N9-05 16 (fail), N9-06r 17. N11: N11-01 20, N11-02 18, N11-03 15, N11-04 11, N11-05 13, N11-06 15 (fail), N11-07r 17. N14: N14-01 20, N14-02 19, N14-03 5, N14-04 14 (fail), N14-05 17. No pass decision of a full or "small formal errors" sample changed; two borderline samples failed as written and have a version with the working shown.

**Still open before release.** Two independent markers on these samples (the revision-3 grading notes, without the author scores), as for the samples of revision 2.
