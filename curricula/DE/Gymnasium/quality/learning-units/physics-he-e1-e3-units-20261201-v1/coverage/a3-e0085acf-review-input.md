# Review input · kept task `e0085acf` as the closing evidence of `2d3f849e` in U9

Slice A3, 1 December 2026, author Claude (A3 builder). This file is the input for **two independent coverage reviewers**. The task stays byte for byte unchanged; what is asked is evidence, not text. Each reviewer answers alone and binds the answer to the revisions below.

## What is reviewed

| Item | Value |
|---|---|
| Task | `e0085acf-af64-5c73-8abf-85a5bbfbdaa6` "Prüfungsaufgabe: Die Formel der kinetischen Energie herleiten", `reviewStatus` released |
| Place | all eight Hessian views, structure node `physics-e2-energy` (U9), directly after `2d3f849e` |
| Goal it must evidence | `2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b` "Formel der kinetischen Energie aus der Beschleunigungsarbeit herleiten" (official row E.2 "kinetische Energie (grafische Herleitung der Formel)", KCGO 2024, p. 30, mapped `exact`) |
| `requires` / `coveredGoalIds` | `2d3f849e` / `2d3f849e` |
| Points | 12, pass 10 (83 percent); steps A, B, C, D with 3 each; slack 2, the one goal carries all 12 |
| `taskRevision` | `sha256:616a7ad0b81c26fb78b542922f36189bddc218bb29cd789c329114bd8bb1d428` |
| `rubricRevision` | `sha256:9aa178e2f421db6dd821d636b1bbb2f15e19724c3e9648e745864c94059649a8` |
| How the revisions were computed | `assessmentReviewRevisions` of `app/scripts/lib/learningUnitContracts.ts` on the catalog record at `origin/main` `4a10b10cbe` (catalog SHA-256 `771010bcc20b23bce72e13dd56d055c53b4d6178b1068693712cfbfe18bf2fae`); the same call reproduces the declared revisions of part D `f13ca187` in `app/scripts/applyLearningUnitAssessments.mjs` and those of `d513289a` in A2's review input |
| Source | `examData.sourceArtifactPath`: `curricula/DE/Gymnasium/quality/learning-units/physics-e2-energy-derivation-20261126-v1/k3/v1/task-and-marking.md`, SHA-256 `6b0b02ce5df2aa4ea8e8d4b239ea2a3265ca6f51b7fb93ff70194a64b2a50cd2` (K3 package format, not the unit-assessment format; it is not parsed by `readLearningUnitAssessmentSource`) |
| Earlier evidence | `…/physics-e2-energy-derivation-20261126-v1/k3/release.actual.json` (SHA-256 `7d9527022b66cd99c69043fdb49d375e42b4ae07046fb9ec2fb797c151999a32`): released 26 November 2026; two independent markers (`k3/markers/v1-marker-a.actual.json`, SHA-256 `a9da914cbdccdca179fcf16088f832b07918e33552d6070006ad58aaa1f6b634`; `k3/markers/v1-marker-b.actual.json`, SHA-256 `59d4541f553199f4ef064b7e0e0f6766223039edb2c7c1a8d7df5736a81202a9`) rated 18 cases in German and English; every criterion rating agreed with the sealed author scores; 8 of 18 cases pass |

The release record states its scope as "Ordinary E-phase Physics assessment, regular only in HE, SL and SN LK in the approved fourteen views. Not a closing check for a child unit." The lane A brief now asks for it as the closing evidence of `2d3f849e` inside U9, in all eight Hessian views (Grundkurs and Leistungskurs). The earlier marking is input to the reviewers, not a coverage review per goal bound to these revisions.

## What each reviewer receives

1. The catalog record of `e0085acf` at the revisions above (German and English task, solution with its scoring notes, the four rubric steps).
2. The goal text of `2d3f849e`: "Die lernende Person kann für einen Körper konstanter Masse, der als Massepunkt in einem Inertialsystem aus der Ruhe geradlinig durch eine konstante resultierende Kraft beschleunigt wird, aus der Arbeit dieser Kraft und den Bewegungsgesetzen die Formel $E_\mathrm{kin}=\tfrac12 mv^2$ herleiten. Sie kann den Faktor ½ grafisch begründen und erklären, warum die Energie bei gleicher Masse mit dem Quadrat des Geschwindigkeitsbetrags wächst."
3. The output of `npm --prefix app run knowledge-context -- 2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b --full` (A3 reading on 1 December 2026): 80 secured, 18 E-phase goals not yet secured. It builds on "Bewegungen mit Zeit-Ort- und Zeit-Geschwindigkeits-Gesetzen beschreiben" (`262f807a`), "Mechanische Arbeit als Energieänderung" (`c1c71daa`) and "Terme im Bereich rationaler Zahlen äquivalent umformen" (`2c4830e6`); Physics also holds `5f289cdc`, `a94cfe1c`, `31a2ef52`, the t-v diagram with its area and uniformly accelerated motion. Not yet secured: "Kinetische Energie" (`7eeff2de`), "Potenzielle Energie" (`6affc2ea`), "Mechanische Energie" (`94784e0a`).
4. This file up to and including the section "Answer format"; the section "Author's reading" is shown only after both reviews are in.

## Questions, per reviewer

1. For each step A to D: which performance of `2d3f849e` does it evidence (work of the constant net force from rest, its link to the energy; second law and motion laws for the same motion; elimination to $\frac{1}{2} m V^2$; the factor one half from the triangle in the t-v diagram; the square dependence on speed)? Is any performance of the goal not evidenced?
2. Does the task use anything beyond the knowledge context of `2d3f849e`? Points to check:
   - Step A gives credit for $W = \Delta E_\mathrm{kin}$ and $E_\mathrm{kin} = W$ from rest. "Kinetische Energie" (`7eeff2de`) is not secured, and the lower-stage energy forms (`722857cf`) are not in the closure either. Is naming the energy that the work produces "kinetic energy" part of `2d3f849e` itself, or does the step need a goal outside the context?
   - The task forbids "eine Zahlenrechnung mit einer schon bekannten Energieformel". Does this wording presuppose a formula that the context does not secure?
   - The solution labels the velocity axis $u$; the goal and the card use $v$. Is that a problem for a learner, or only notation?
3. Protection by weight: one goal with 12 points, slack 2. Does a learner without `2d3f849e` (knowing $W = F \cdot s$ and the motion laws, not the derivation) stay below 10? The release reports 8 of 18 cases passing; name the cases that test this.
4. The rubric awards half points (0.5 deductions). The lane A rule of whole points binds new tasks only. Note whether half points cause a problem for the backend total or for `scripts/check_exam_pass_marks.py`; do not propose a change of the task here.
5. Task, solution and rubric write formulas as plain text with Unicode sub- and superscripts ($E_\mathrm{kin}$ as "Eₖᵢₙ", "½"). This is TeX debt for P3, not part of the coverage decision; note only whether it hinders reading.
6. Level: the task asks one derivation with 12 points at 83 percent; the closing tasks of lane A have 20 points at 85 percent and a backward question. Is `e0085acf` at the level of the course for the closing evidence of `2d3f849e`, given that N9 and N10 close the other six goals of U9?
7. Verdict: does `e0085acf` at these revisions evidence `2d3f849e` as the closing task of that goal in U9, yes or no, with reasons?

## Answer format

One row per reviewer, so that a later unit declaration can bind it (`existingGoalId` with `coveredGoalIds`, `reviewPath`, `taskRevision`, `rubricRevision` in `app/scripts/applyLearningUnitAssessments.mjs`):

| assessmentGoalId | goalId | taskRevision | rubricRevision | reviewer | verdict | findings |
|---|---|---|---|---|---|---|
| `e0085acf-af64-5c73-8abf-85a5bbfbdaa6` | `2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b` | `sha256:616a7ad0b81c26fb78b542922f36189bddc218bb29cd789c329114bd8bb1d428` | `sha256:9aa178e2f421db6dd821d636b1bbb2f15e19724c3e9648e745864c94059649a8` | … | … | … |

## Author's reading, for comparison after both reviews

The author (A3) reads steps A to D as evidence of every performance of the goal: A the work approach and its identification as energy, B the second law and the motion laws of the same motion, C the triangle in the t-v diagram, D the square dependence with the factor 4. The name "kinetic energy" for the energy that the work produces is read as part of the goal itself, whose text names $E_\mathrm{kin}$; the closure gap to `7eeff2de` is the same kind of finding as in `coverage/a3-n10.md`. The release scope sentence ("not a closing check for a child unit") was written before the E.2 child structures had closing tasks; whether the task may now serve as one is for the reviewers and the Product Owner.
