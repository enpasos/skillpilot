# Rescoring of the sample answers after the independent review

Revision 2 of the lane A record, 1 December 2026. The blind marking (`tmp/e1-handover/reviews/he-p1/marking.md`, two Codex markers on 87 sample answers) left 13 answers whose pass decision depended on the marker. The revised rubrics decide them with three common rules, written into the grading notes of every changed task in German and English, and with task notes where a criterion was open:

- **Visible working.** A value that has to be calculated counts only if it is traceable how it arises: the relation with values inserted, an intermediate step, or a single unambiguous step from values that stand in the task or earlier in the work. Once a kind of value has been worked visibly, further values of the same kind count without new working. A check or proof with numbers needs the single contributions; writing down the expected result is no check.
- **Reasons and cross references.** A reason or reference must stand at the question of the criterion or at a place that recognisably answers the same question; an explicit reference counts if its target contains what is asked. A statement answering a different question elsewhere does not replace it. Work that is only claimed ("Tabelle vollständig", "wie in der Lösung") does not count; in the constructed samples "(Foto angehängt)" stands for an attached photo, which counts.
- **Follow-on errors.** A slip costs only the mark of the criterion in which it arises; follow-on errors cost no further marks ("Folgefehler kosten keine weiteren Punkte"). An error of physics is not a slip.

The old scores are author / marker A / marker B of revision 1. The new score applies the revised rubric to the sample as it stands; where the task itself changed, the answer is scored on the rows of revision 1 with the revised marking rules, and the revision-2 sample written for the changed task is scored in the sealed `r2-*-author-scores.json` (named in the last column). The author scores of revision 1 stay sealed and unchanged beside these files.

## The 13 answers with a disputed pass decision

| Task | Sample | Old: author / A / B | New | Pass | What decides now |
| --- | --- | --- | ---: | --- | --- |
| N1 | S4 | 17 / 14 / 17 | 15 | fail | table claimed, not shown ("Tabelle vollständig"): 1 (a); the points refer to that table: 2 (a). Tom's 120 cm/s counts without quotient because part 3 set up v = Δs/Δt (same kind of value). Revision 2 writes the table out and scores 17, pass |
| N2 | S4 | 17 / 13 / 16 | 13 | fail | scored on the rows of revision 1 with the revised marking rules: table claimed, not shown ("mit allen neun Paaren"), 1 (b); drop 7 not corrected, 2 (b); g with four more frames needs two steps and shows none, 6 (a); nine velocities and the diagram only named, 7 (a); line through two points, 7 (b); no accuracy, 7 (c); "passt gut", 8 (c). Revision 2 writes out what S4 meant and scores 17 of 20, pass |
| N3 | S4 | 10 / 9 / 11 | 9 | fail | task note on the accuracy: the agreement with the model in 1 (a) and the slower crumpled sheet in 1 (b) need the accuracy at the model check; the equal fall of the two balls within the accuracy in part 2 is another comparison and does not count there. Revision 2 (accuracy ±0,02 s) gives the same 9 |
| N3 | S5 | 9 / 8 / 10 | 8 | fail | as S4, and 4 (b); revision 2 gives the same 8 |
| N4 | N4-05 | 16 / 17 / 18 | 16 | fail | task note: the components of the law count only within its statement; the inertial frame in part 5 does not supply the missing component in part 1, and the bend judged with "gleiches Tempo" earns nothing. Revision 2 (part 2 asks for the assumption about the frame, which N4-05 does not name) gives 15, fail |
| N5 | N5-05 | 17 / 15 / 15 | 17 | pass | visible working: Δv = 6,0 m/s and v = 8,0 m/s are single unambiguous steps, and v = 6,0 m/s at 135 kg is a value of the same kind, so part 4 is complete; part 6 is decided by the net force of +135 N, the speeding up is an equivalent alternative; the equation of units without the law earns no unit BE. Revision 2 gives 17 of 20 as well |
| N8 | N8-05 | 17 / 14 / 16 | 14 | fail | task note: in part 1 the reaction and braking distances count only through the rectangle, the triangle or a shown calculation, so the bare 25 m, 3,1 s and 39 m lose two criteria; the child at 30 km/h needs the comparison with the 15 m. A new borderline sample N8-06 (17, pass) keeps the category |
| N12 | N12-02 | 18 / 14 / 17 | 14 | fail | scored on the rows of revision 1 with the revised marking rules: part 1 states the momenta and energies without any working (first criterion); in part 2 the energies of (a) and (c) stand without working and before any visible energy calculation, (b) has no values at all, so part 2 earns nothing; the slip of the factor 1/2 in part 3 and the slip 0,16 in part 6 cost their criterion once, while the 71 % and the elastic check after a visible energy calculation follow and count (follow-on errors cost no further marks). Revision 2 shows the working that the sample meant and scores 18, pass |
| N12 | N12-06 | 17 / 12 / 11 | 9 | fail | scored on the rows of revision 1 with the revised marking rules: several correct statements about conservation do not replace the calculations asked for; part 1 states numbers without working, part 2 has no values for any prediction, part 3 gives two thirds without the energies, part 6 gives v_E and 74 % without working and claims the elastic check without numbers. Revision 2 writes out the calculations S6 meant and scores 17, pass |
| N13 | N13-05 | 17 / 16 / 16 | 16 | fail | the common velocity at the strongest compression counts without the remark that both rest in the centre-of-mass frame, but the stored energy needs the reason why not all of the kinetic energy can be stored, and a check that only writes down the expected totals (P' = 0,20, E_kin' = 0,104 J) is no check |
| N15 | N15-05 | 17 / 15 / 17 | 16 | fail | part 3 asks for an explanation with the result of part 2, and three bare changes do not earn it; the wet road in part 5 counts, because the required 5,4 kN are computed and the 4,8 kN are given in the task |
| N16 | N16-02 | 18 / 16 / 18 | 16 | fail | first version as it stands: the tolerance of 2° is measured from the exact 22,6°, so 25° is outside; the resultant arrow of part 3 is given without where it starts and ends; the ball for the father lacks the reason that no horizontal force acts. The second version keeps the two slips and scores 18, pass |
| N16 | N16-05 | 17 / 16 / 15 | 15 | fail | first version as it stands: the velocity of the hall relative to Mira is stated without the way it is obtained; the ball for the father lacks the reason that no horizontal force acts. The second version keeps the three intended omissions and scores 17, pass |

## Further answers rescored

| Task | Sample | Old | New | Pass | What decides now |
| --- | --- | --- | ---: | --- | --- |
| N2 | S5 | 16 / 12 / 15 | 12 | fail | as S4 and 4 (b); revision 2 scores 16, fail |
| N1 | S1 | 20 / 20 / 20 | 20 | pass | unchanged; the time column with a constant step is accepted by the task note, the attached photo counts |
| N1 | S2 | 18 / 17 / 18 | 16 | fail | "vollständige Tabelle" and "die 17 Punkte mit Koordinaten aufgezählt" claim work that is not shown: 1 (a) and 2 (a) lost; revision 2 writes both out and scores 18 |
| N1 | S3 | 15 / 13 / 15 | 14 | fail | "Vollständige Tabelle" not shown: 1 (a) lost |
| N1 | S5 | 16 / 13 / 16 | 14 | fail | as S4, and 2 (c); revision 2 scores 16, fail |
| N4 | N4-06 | 17 / 18 / 18 | 17 | pass | same note: the statement lacks the inertial frame, 3 of 4 in part 1; pass unchanged. Revision 2 gives 17 |
| N13 | N13-03 | 5 / 6 / 6 | 6 | fail | the equality and the reversal of the relative velocity do not depend on v_S and count despite the unweighted mean |
| K3 (new edition of e0085acf) | S02 | 10.5 (author and both markers, K3 v1) | 9 | fail | the bridge from the work to the kinetic energy is bound to three whole-point criteria (1 b, 2 d, 4 b); refusing to identify the work with the energy and using a known formula fails |
| K3 (new edition of e0085acf) | S11 | 9 (K3 v1) | 7 | fail | the derivation carries three criteria of part 2 that a known formula cannot replace |

## Sealed sample sets of revision 2

Every changed task keeps at least four sample answers in the four kinds (full, pass with small formal errors, fail on an indispensable part, borderline), each with a sealed author score in `r2-<task>-author-scores.json`; the score files name the answers file and the revision-1 scores of each sample.

| Task | Answers | Scores | Totals of revision 2 |
| --- | --- | --- | --- |
| K3 | `r2-k3-answers.md` | `r2-k3-author-scores.json` | K3-S01 12, K3-S13 11, K3-S02 9 (fail), K3-S06 8 (fail), K3-S11 7 (fail), K3-B1 10 |
| N1 | `r2-n1-answers.md` | `r2-n1-author-scores.json` | S1 20, S2 18, S3 15 (fail), S4 17, S5 16 (fail) |
| N10 | `r2-n10-answers.md` | `r2-n10-author-scores.json` | N10-01 20, N10-02 18, N10-03 15 (fail), N10-04 12 (fail), N10-05 14 (fail), N10-06 17 |
| N12 | `r2-n12-answers.md` | `r2-n12-author-scores.json` | N12-01 20, N12-02 18, N12-03 15 (fail), N12-04 15 (fail), N12-05 15 (fail), N12-06 17 |
| N13 | `a6-n13-answers.md` | `r2-n13-author-scores.json` | N13-01 20, N13-02 19, N13-03 6 (fail), N13-04 11 (fail), N13-05 16 (fail) |
| N15 | `a4-n15-answers.md` | `r2-n15-author-scores.json` | N15-01 20, N15-02 18, N15-03 15 (fail), N15-04 14 (fail), N15-05 16 (fail) |
| N16 | `a4-n16-answers.md`, `r2-n16-answers.md` | `r2-n16-author-scores.json` | N16-01 20, N16-02 18, N16-03 13 (fail), N16-04 13 (fail), N16-05 17 |
| N2 | `r2-n2-answers.md` | `r2-n2-author-scores.json` | S1 20, S2 18, S3 16 (fail), S4 17, S5 16 (fail), S6 15 (fail) |
| N3 | `r2-n3-answers.md` | `r2-n3-author-scores.json` | S1 12, S2 11, S3 4 (fail), S4 9 (fail), S5 8 (fail) |
| N4 | `r2-n4-answers.md` | `r2-n4-author-scores.json` | N4-01 20, N4-02 20, N4-03 14 (fail), N4-04 15 (fail), N4-05 15 (fail), N4-06 17 |
| N5 | `a2-n5-answers.md` | `r2-n5-author-scores.json` | N5-01 20, N5-02 19, N5-03 14 (fail), N5-04 14 (fail), N5-05 17 |
| N6 | `r2-n6-answers.md` | `r2-n6-author-scores.json` | N6-01 20, N6-02 19, N6-03 13 (fail), N6-04 10 (fail), N6-05 17 |
| N8 | `a6-n8-answers.md`, `r2-n8-answers.md` | `r2-n8-author-scores.json` | N8-01 20, N8-02 19, N8-03 8 (fail), N8-04 15 (fail), N8-05 14 (fail), N8-06 17 |

Tasks N7, N9, N11 and N14 are unchanged (N7 only gains a prerequisite in its declaration); their samples agreed on the pass decision for both markers, and their sources keep the marking notes of revision 1. Carrying the common rules into them is an integration decision and needs a rescoring of their samples; the README checklist lists it.
