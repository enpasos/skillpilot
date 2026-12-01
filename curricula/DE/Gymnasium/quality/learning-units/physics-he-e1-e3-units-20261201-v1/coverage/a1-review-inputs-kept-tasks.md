# Review inputs for the kept E.1 tasks A, B, C and D

Slice A1, 30 November 2026. Input for two independent coverage reviewers per kept task. This is the author's input,
not a review: the reviewers decide each verdict, bound to the task and rubric revision below. No byte of A, B, C or D
changes in lane A.

## Binding

| Input | Value |
|---|---|
| Base | `origin/main` `4a10b10cbe` |
| Physics catalog | `curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json`, SHA-256 `771010bcc20b23bce72e13dd56d055c53b4d6178b1068693712cfbfe18bf2fae` |
| E.1 assessment contract | `curricula/DE/Gymnasium/materials/physics/he-e1-motion-practice.json`, SHA-256 `1493b3d7b2589ac37854ffaf7e1701a06e9861ee56744a21880cf8b82ca98064`, revision `2026-11-23-e1-v3` |
| Revision rule | `assessmentReviewRevisions` in `app/scripts/lib/learningUnitContracts.ts`: `taskRevision` hashes task and solution, `rubricRevision` the scoring object |
| Earlier review | `curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-planning-release-2026-11-24/coverage-review.actual.json` (24 November 2026; it judged against the active positive evidence profiles and credited only `e4b38061` through D) |

| Part | Task id | Structure node | Pass | `taskRevision` | `rubricRevision` |
|---|---|---|---|---|---|
| A | `ee7d5f3d-858f-59d6-89b0-e5a7f437f458` | `physics-e1-uniform-motion` | 14/17 | `sha256:8c1dadffb91e5a1c585453dbee5c47caa389b2a58645255c3a2c48d6bdc30506` | `sha256:82e4e0b14410639f1f23d7172fc0fe48a9d4b2c0d75af404f1b62a4cbdbc719c` |
| B | `39f52dcb-ff1d-5cad-9ccb-30da803cfa85` | `physics-e1-two-motions` | 15/18 | `sha256:8d602025e828af49d51d92c98f6e1eab7254adeedeb067b6c4c3a5b017f023c2` | `sha256:aedba03dc90e7615eba5ab4a2a32eeac449b749eaa7f24d41984901d47ddaa12` |
| C | `c933b7d2-edcb-5747-9378-9762659f260a` | `physics-e1-air-and-vacuum` | 17/20 | `sha256:5fe14a6f9b5a06a7a25bf8ab18275a1102c231197321f7f2eeac302ae735b752` | `sha256:a117de51728be60b4c881b061f24046a8c34618960108acafb478718fd0317eb` |
| D | `f13ca187-b680-5f47-b4ad-76bd474bd8a2` | `physics-e1-accelerated-and-free-fall` | 17/20 | `sha256:60fd37773d8c386435226a4afa6e2db9e1edf0e4fa910f7a740762bbbf59b1a2` | `sha256:8ec3a6879f22c7820b05480a721b34e59bc476f72778997eb309f2f088c4cbb2` |

The four revisions were recomputed from the catalog on the base and equal the part bindings of the contract.

## Questions for each reviewer, per goal

1. **Weight.** Which rubric points can a learner earn who has every goal in the prerequisite closure of the task
   except this one, and every other goal the task is said to evidence, but not what this goal itself teaches? Does that
   total stay below the pass mark? The brief's rule is $\text{points}(g) > \text{max} - \text{pass}$.
2. **Whole claim.** Which parts of the goal's description does a pass force, and which does it leave out?
3. **Knowledge context.** Does the task demand content beyond the knowledge context of its place
   (`npm --prefix app run knowledge-context -- <taskId> --full`)? Name the step and the goal that teaches it.
4. **Verdict.** Covered, covered by weight but not as a whole claim, or not covered.

Question 4 separates the two standards on purpose. The 24 November review used the whole claim of the active
profile; the brief of lane A states the weight rule for new tasks. Which standard decides a kept task is open (see
the end of this file).

## A · Wann überquert der Wagen die rote Linie? · goals `ce431132`, `971beafa`

Rubric: A1 model of the level track (5), A2 prediction with bounds (6), A3a and A3b assumption and change (1 each), A4a
to A4d control readings (1 each). The task requires `971beafa` and covers no goal in the catalog.

| Goal | Author's reading of the weight | Whole claim | Author's expectation |
|---|---|---|---|
| `971beafa` Gleichförmige Bewegung und Geschwindigkeit | A1 needs a uniform model with a speed from the data at every level, A2 from level 3 the remaining time from distance and speed. Without the goal a learner keeps at most A2 (a), A3 and A4: about 8 of 17. | Recognition in data and the speed are forced; the definition of velocity is not asked, and the profile's separation of intercept and slope is not elicited. | covered by weight; N1 protects it again |
| `ce431132` Bewegungen messen und im t-s-Diagramm darstellen | Nothing requires a t-s diagram (a graph is optional), rest or direction, and the reading limit is given, not chosen. Without the goal a learner loses at most 1 or 2 points. | Not elicited. | not covered; N1 covers it |

**Knowledge context.** `knowledge-context -- ee7d5f3d-858f-59d6-89b0-e5a7f437f458 --full` lists "Messabweichungen und
Fehlerarten unterscheiden" (`8aff7aac`) as not yet secured. A4 (4 BE) asks to tell random scatter from a systematic
offset, and A2 works with reading limits of `f6b1d812`; both goals lie in U2. A learner with the knowledge of U1 alone
can lose A4 and reach at most 13 of 17: A cannot close U1. As a part of the E.1 assignment, taken after all of E.1, it
is in place. U1 gets its own closing task N1.

## B · Wo trifft die waagerecht gestartete Kugel auf? · goal `89a8cf15`

Rubric: B1x horizontal model (5), B1y vertical model (5), B2 landing time and range (4), B3 doubled speed (4). Requires
`89a8cf15`, covers none in the catalog.

| Goal | Author's reading of the weight | Whole claim | Author's expectation |
|---|---|---|---|
| `89a8cf15` Waagerechter Wurf analysieren | B1x and B1y need uniform motion and free fall, which the closure gives; the task text itself asks for both directions. The common time carries B2 (3) and (4) and all of B3: 6 BE. Without the goal at most 12 of 18. | The superposition with one time is forced. The own investigation and the trajectory in an x-y diagram, both in the goal and in the KCGO row, are not asked. | covered by weight, not as a whole claim |

**Knowledge context.** The sample solution uses $t = \sqrt{2h/g}$; square roots are not in the closure of `89a8cf15`
(its knowledge context secures powers, not roots). The task allows estimates, so the route of trying times in
$y = \frac{1}{2} g t^2$ or reading the table remains. Reviewers check that B2 (2) accepts such an estimate.

If the reviewers require the x-y trajectory, U4 needs a task the brief does not plan; the author would add one part
to a new task rather than change B.

## C · Senkrechten Wurf mit konstanter Beschleunigung modellieren · goals `d6dc0e02`, `d9a6ea85`

Rubric: C1 two axes (5), C2 representations (5), C3 idealisations and transfer (5), C4 range of validity (5). Requires
and covers `d6dc0e02`.

| Goal | Author's reading of the weight | Whole claim | Author's expectation |
|---|---|---|---|
| `d6dc0e02` Idealisierungen und Grenzen von Bewegungsmodellen | C3 reaches level 2 only with both idealisations justified, C4 only with the interval and a physical reason for a limit. Without the goal C3 and C4 give at most 1 each: about 12 of 20. | Forced: point particle, neglect of friction, range of validity. | covered |
| `d9a6ea85` Fall leichter und schwerer Körper vergleichen | C3 level 2 also needs the light hollow ball with air resistance and a lower maximum height. Without the goal C3 stays at 1: 16 of 20, a fail. | Only the air half is asked. The vacuum, the equal fall of light and heavy bodies without air and the equal initial conditions are not. | covered by weight, not as a whole claim; N3 closes the vacuum half |

**Knowledge context.** C3 and its rubric item "ähnliche Luftkraft … stärkere Bewegungswirkung bei geringerer Masse"
argue with forces and the weight; `knowledge-context -- c933b7d2-edcb-5747-9378-9762659f260a --full` lists Newton's
first axiom and "Gravitationsgesetz und Gewichtskraft" as not yet secured. Reviewers check whether a qualitative
answer ("die Luft bremst den leichten Ball stärker") earns C3 fully. If not, C asks for E.2 content in E.1, which only
a new edition with its own id could repair; lane A does not touch C.

## D · Beschleunigungsprotokoll: Geschwindigkeit, Ort und Modellgrenzen · goals `e4b38061`, `1e459a1b`, `262f807a`

Rubric: D1 one log in three representations (5), D2 areas and displacement (5), D3 braking model (5), D4 validity and
rest (5). Requires `262f807a`, covers `e4b38061` (reviewed on 24 November 2026 and released for planning).

| Goal | Author's reading of the weight | Whole claim | Author's expectation |
|---|---|---|---|
| `e4b38061` Gleichmäßig beschleunigte Bewegung | reviewed | reviewed | covered (no new review needed unless the revision changes) |
| `1e459a1b` t-v-Diagramm und Ortsänderung als Fläche | D2 reaches level 2 only with the acceleration area as change of velocity and the signed area balance. Without the goal D2 stays at 1: 16 of 20. | The signed area is forced. The first half of the goal, interval velocities from position-time data drawn as a t-v graph, is not asked. | covered by weight, not as a whole claim |
| `262f807a` Zeit-Ort- und Zeit-Geschwindigkeits-Gesetze | D3 reaches level 2 only with the laws of the braking; D1 can be reached through areas. Without the goal D3 stays at 1: 16 of 20. | Laws for two accelerated cases are forced. The law of uniform motion, laws obtained from diagrams and the relation between the two laws are not. | covered by weight, not as a whole claim |

N2 part 7 asks for interval velocities from a position record and a t-v graph, part 8 for a law with initial
conditions. Both are scored for `09029573`, so N2 does not protect `1e459a1b` or `262f807a` by weight.

## Open point for the coordinator

If the reviewers decide kept tasks by the whole claim, as on 24 November, the parts A to D leave whole claims open for
`89a8cf15` (U4), `1e459a1b` and `262f807a` (U2), and the brief plans no task for them. If they decide by weight, A to D
cover `971beafa`, `89a8cf15`, `d6dc0e02`, `e4b38061`, `1e459a1b` and `262f807a`, and with N1, N2 and N3 every goal of
E.1 is covered inside its unit. The author recommends one standard for kept and new tasks alike.
