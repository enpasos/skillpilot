# Review input · kept task `d513289a` as the closing evidence of `6ba20688` in U8

Slice A2, 1 December 2026, author Claude (A2 builder). This file is the input for **two independent coverage reviewers**. The task stays byte for byte unchanged; what is asked is evidence, not text. Each reviewer answers alone and binds the answer to the revisions below.

## What is reviewed

| Item | Value |
|---|---|
| Task | `d513289a-80a3-5e48-95d3-5791736cddba` "Prüfungsaufgabe: Kräfte an einem Wagen auf einer Linie bilanzieren", `reviewStatus` released |
| Place | all eight Hessian views, structure node `physics-e2-several-forces` (U8), after `6ba20688` |
| Goal it must evidence | `6ba20688-8cbf-5db1-bda8-346893798d2f` "Kräfte auf einer Linie bilanzieren" (in Hesse the mandatory closing check of U8, decision of 25 November 2026) |
| `requires` / `coveredGoalIds` | `6ba20688` / `6ba20688` |
| Points | 20, pass 17 (85 percent); steps A, B, C, D with 5 each |
| `taskRevision` | `sha256:a45b8f88b2c385c3b9657bd6394ae0193cf15c1b059fa12e481d0cdedd8f2f01` |
| `rubricRevision` | `sha256:2ba238b69202310b5188df7eeb595969da06839376c149fd1be0602aaff69581` |
| How the revisions were computed | `assessmentReviewRevisions` of `app/scripts/lib/learningUnitContracts.ts` on the catalog record at `origin/main` `4a10b10cbe` (catalog SHA-256 `771010bcc20b23bce72e13dd56d055c53b4d6178b1068693712cfbfe18bf2fae`); the same function reproduces the declared revisions of part D `f13ca187` in `app/scripts/applyLearningUnitAssessments.mjs` |
| Source | `curricula/DE/Gymnasium/assessments/physik/e2-forces-20261126-w1/kb.v5.md`, SHA-256 `2142b494daca0593a8f029475254e4fd90bc44e5adf4b6756c5661ba7ef4f47f` (older block format "A (5 P)", not the unit-assessment format; it is not parsed by `readLearningUnitAssessmentSource`) |
| Earlier evidence | `curricula/DE/Gymnasium/quality/learning-units/physics-e2-forces-20261126-w1/assessments/v5/kb-solo-coverage.actual.json` (SHA-256 `c923a0d5bf82637572649430e0c31aee5a82dda5e0ae5466703066d037c95305`, contract `solo-ordinary-assessment-target-coverage-v1`), bound to the **same** two revisions; and the content acceptance by fresh markers C and D, `…/v5/content-acceptance.actual.json` (SHA-256 `2f80ef3a5f13c8187628d27db1c0e0e40ba595ce3c9c00495909df09e781cfaf`) |

The earlier record is one coverage statement made with the content acceptance. The lane A brief asks for a coverage review per goal by two independent reviewers, bound to the present task and rubric revision; the earlier record is input to them, not a replacement.

## What each reviewer receives

1. The catalog record of `d513289a` at the revisions above (German and English task, solution with its grading notes, the four rubric steps).
2. The goal text of `6ba20688`: "Die lernende Person kann für einen gewählten Körper eine positive Richtung festlegen, seine kollinearen äußeren Kräfte mit Vorzeichen addieren und die resultierende Kraft bestimmen. Bei einer von null verschiedenen Summe gibt sie auch deren Richtung an. Sie erklärt, warum die Kraftsumme null zu Ruhe wie zu geradlinig gleichförmiger Bewegung passt. In der Skizze beginnen die Kraftpfeile am Körper. Ihre Länge liest sie am angegebenen Kraftmaßstab ab."
3. The output of `npm --prefix app run knowledge-context -- 6ba20688-8cbf-5db1-bda8-346893798d2f --full` (A2 reading on 1 December 2026): 9 secured goals, nothing not yet secured. Physics: "Pfeile für gerichtete Größen lesen und zeichnen" (`b77a7e93`), "Bewegungen mit Weg-Zeit-Diagrammen beschreiben", "Kräfte und Trägheit qualitativ erklären" (`5ea765ac`). Mathematics: "Ganze Zahlen addieren" and its four prerequisites on natural and whole numbers, "Achsen, Skalen und Einheiten lesen".
4. This file up to and including the section "Answer format"; the section "Author's reading" is shown only after both reviews are in.

## Questions, per reviewer

1. For each step A to D: which performance of `6ba20688` does it evidence (choose a body and its external forces, positive direction, signed sum, magnitude and direction of the net force, zero sum fits rest and uniform motion, arrows at the body read with the force scale)? Is any performance of the goal not evidenced?
2. Does the task use anything beyond the knowledge context of `6ba20688`? Points to check:
   - Step A states both forces of the coupling pair ("die Kupplung zieht den Wagen … der Wagen zieht die Kupplung …") and asks to assign them to bodies. Is this choosing the external forces of a body, as the goal says, or does it need the third axiom (`ad984bb6`, not in the context)?
   - Steps C and D judge "schneller" and "langsamer" with a qualitative rule printed in the task. Is that rule covered by `5ea765ac`, or does it stand in for the second axiom (`a94cfe1c`, not in the context)?
   - The velocities $+6\,\mathrm{m/s}$ and $+2\,\mathrm{m/s}$ are given as signed values. Is a signed velocity inside the context ("Bewegungen mit Weg-Zeit-Diagrammen beschreiben", whole numbers on the number line)?
3. Protection by weight: the task covers one goal with 20 points, the slack is 3. Does a learner without `6ba20688` (knowing the context, not the goal) stay below 17? The earlier record states that four core-omission controls fail and two small independent slips pass.
4. Arrow criterion of 25 November: step A draws the three cart forces at one marked point with the scale $1\,\mathrm{cm}$ for $150\,\mathrm N$, a legend and free tips; step B asks why the arrow length says nothing about how far the cart travels. Does the task meet the criterion in full?
5. The rubric awards half points (0.5 deductions inside a step). The pass mark is a whole number; the lane A rule of whole points binds new tasks only. Note whether half points cause a problem for the backend total or for the 85-percent check (`scripts/check_exam_pass_marks.py`); do not propose a change of the task here.
6. Verdict: does `d513289a` at these revisions evidence `6ba20688` as the closing task of U8, yes or no, with reasons?

## Answer format

One row per reviewer, so that a later unit declaration can bind it (`existingGoalId` with `coveredGoalIds`, `reviewPath`, `taskRevision`, `rubricRevision` in `app/scripts/applyLearningUnitAssessments.mjs`):

| assessmentGoalId | goalId | taskRevision | rubricRevision | reviewer | verdict | findings |
|---|---|---|---|---|---|---|
| `d513289a-80a3-5e48-95d3-5791736cddba` | `6ba20688-8cbf-5db1-bda8-346893798d2f` | `sha256:a45b8f88b2c385c3b9657bd6394ae0193cf15c1b059fa12e481d0cdedd8f2f01` | `sha256:2ba238b69202310b5188df7eeb595969da06839376c149fd1be0602aaff69581` | … | … | … |

## Author's reading, for comparison after both reviews

The author (A2) reads steps A to D as evidence of every performance of the goal; the coupling pair in step A is given in the text, so the step asks for the choice of a body's external forces and needs no third axiom. The qualitative rule of steps C and D is the lower-stage idea of `5ea765ac`, printed so that no second axiom is needed. The task is at the level of a lower-stage goal (`phase` GLOBAL) and has no backward question of the kind the linear algebra course uses; whether that is enough for the closing check of U8 at the level of the course is for the reviewers and the Product Owner.
