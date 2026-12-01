# Revision 2 · rework of the Hessian E.1 to E.3 record after the independent review

1 December 2026, branch `feat/hessen-physik-p1` from `origin/main` `c9f0ce3f02`. The five slice branches A1
(`b44aa8bc56`), A2 (`c0b132e6fb`), A3 (`062367ca96`), A4 (`8985bd42df`) and A6 (`ad38ec78a1`) are merged unchanged; they
wrote disjoint files, so the union has no duplicates and no conflicting versions. The independent Codex review
(`tmp/e1-handover/reviews/he-p1/review.md`, verdict "mit Änderungen übernehmen", with `coverage.md`,
`coverage-comparison.tsv`, `marking.md`, `marking-comparison.tsv/.json`, `opening-images.md`, `package-bindings.json`
and `existing-images/bericht.md`) is answered here row by row. Everything stays a candidate in the two lane A
folders; no catalog, view, deck, pin or image changes. The task sources of revision 1 are in the history of this
branch; their sealed sample scores stay unchanged beside the new ones.

## What each row of the review asked for, and what revision 2 does

| Review row | Required change | Revision 2 | Where |
| --- | --- | --- | --- |
| N2 · free fall | The kinematics can bypass the identification of free fall and its model limits (17 of 20 without the core). | Part 7 asks for the assumptions of the free-fall model and the sign of a braking by the air in the $t$-$v$ diagram (new criterion 7 (d)); 7 (c), 7 (d), 8 (b) and 8 (c) are four indispensable BE of `09029573`, a learner without the goal reaches at most 16. The two protocol items of row 1 are merged, so the total stays 20. | `a1-n2-fall-im-zeitlupenvideo.md`, `trials/r2-n2-*` |
| N4 · first law | 17 of 20 without the explicit statement. | Part 2 asks which assumption about the reference frame the conclusion from the data needs (criterion 2 (c) replaces the speed of puck A, which tested no goal); the components of the law count only within its statement, not from part 5. Statement and condition carry four BE; at most 16 without `31a2ef52`. | `a2-n4-traegheit.md`, `trials/r2-n4-*` |
| N10 · conservation of energy | 18 of 20 without condition and reason. | Part 3 asks why the car alone does not meet the condition (Earth outside the system, its force does work on the car); part 6 asks for the decision on the measurements with the condition at the system boundary. Four BE of `91c49019` that schematic equating cannot reach; at most 16. The speed in T and the cancelling mass share one criterion. | `a3-n10-energieerhaltung.md`, `trials/r2-n10-*` |
| N12 · collisions | One decisive point reachable with momentum knowledge; the general role of the conservation laws needs its own step. | Part 6 ends with the general question when the conservation laws fix the result of a collision on a line and when an additional measurement is needed (criterion 6 (d)); $v_\mathrm E$ and the 74 % share one criterion. `2eecd0e2` carries 5 (a), 5 (d), 6 (c), 6 (d), plus 5 (b) in one reading; at most 16. | `a3-n12-stoesse.md`, `trials/r2-n12-*` |
| N5, N6 · readings | One reviewer reached the pass without the full statement of the law. | N5 part 1 asks also for the conditions of validity (constant mass, inertial frame), part 4 has 3 BE; N6 part 1 asks for the law also as an equation with its indices, part 2 no longer asks for the velocities. The statement carries four BE in each task, so both readings give at most 16. | `a2-n5-*.md`, `a2-n6-*.md`, `trials/r2-n5-*`, `trials/r2-n6-*` |
| K3 · `e0085acf` | Separate rows reward prior knowledge enough that the derivation can be missing; the bridge from work to energy must be secured. | A new edition with its own id (`367dd1be-5f2d-5d95-878c-7e0c8da57da3`), same task, whole points (12, pass 10): the bridge (1 (b), 2 (d), 4 (b)) and the derivation (2 (b), 2 (c), 2 (d)) each bind three criteria, so either missing fails. `e0085acf` and its results stay unchanged; at integration the edition replaces it as the closing task of `2d3f849e` in U9. Six of the 18 released K3 cases are reused as samples and rescored. | `a3-k3-kinetische-energie-herleiten.md`, `candidates/a3-tasks.json` (slot K3r2), `trials/r2-k3-*` |
| Marking · 13 borderline answers | The pass decision depended on the marker; make the rubric decide visible working, cross references and follow-on errors. | Three common rules in the grading notes of every changed task (German and English) and task notes where a criterion was open. All 13 answers rescored, old and new scores in `trials/r2-rescoring.md`; every changed task keeps the four kinds of sample with sealed author scores. | `trials/r2-rescoring.md` |
| A3 card | Name the straight (central, one-dimensional) elastic collision. | Question and answer in both languages name it; the answer says that in an oblique collision only the magnitudes are certain. | `candidates/a3-card-d30fd37b.json` |
| Measuring | Own measuring only when the learner measured; otherwise narrow the claim. | N1 (`ce431132`), N2 (`09029573`) and N12 (`d168ae5d`, experimental share of the source) claim the evaluation and model checking of supplied data; the own-data routes of N1 and N2 are removed from the closing tasks, the home investigations belong to the learning phase (quality cards U1, U2, U10). Part B claims only the analysis of the throw (U4 card). | task sources, quality cards |
| Prerequisites | N7 needs the balance of forces, N13 the change of reference frame, N16 the arrows of directed quantities. | Declared: N7 requires `6ba20688`, N13 `68c90ba6`, N16 `b77a7e93`; each pair checked transitively minimal on the catalog at `c9f0ce3f02` (neither goal lies in the closure of the other). Recorded on the cards U8, U10, U11. No catalog edit. | `candidates/a2-tasks.json`, `a6-tasks.json`, `a4-tasks.json` |
| Old task A | A draws four mandatory points from U2 into U1. | Decision on the U1 card: move, not reweight. | `quality-cards/a4-u1-quality.md` |
| Source and Land | N8 and N13 are SkillPilot's own; the Land attribution must be visible. | The task headers, the declarations (`landAttribution`), the source notes and the cards U8, U10 name it; every card names the Land attribution of its goals. | task sources, quality cards |
| Alternative texts | The eleven opening images are drawn; describe what each shows. | New German and English alternative texts in the eleven introduction records and the opening candidates, from the images on `feat/hessen-physik-p1-zielbilder` (`16b2796caa`) and `opening-images.md`; the U7 scene now says that the child stands on the board. | `candidates/*-intro-*.json`, `*-material-*.json`, `*-openings.json` |
| Integration | E.2 child order and closing tasks, Hessian applicability, source roles, old result bindings, the full chat path, the applier's default. | Checklist in `README.md`. | `README.md` |

## Protection of the central performance

Slack is 3 of 20 (2 of 12 in N3 and K3). A covered goal is protected when a learner without it reaches at most
pass − 1. The criteria named are the ones that need the goal itself in every reading of the review.

| Task | Goal | Indispensable criteria | Without the goal, at most | Before (reviewer A / B) |
| --- | --- | --- | ---: | --- |
| N2 | `09029573` | 7 (c) data fit the model, 7 (d) assumptions and limit, 8 (b) law with initial conditions, 8 (c) comparison with its limit | 16 | 17 / 17 |
| N4 | `31a2ef52` | 1 frame, 1 condition, 1 consequence, 2 (c) assumption about the frame | 16 | 17 / 17 |
| N5 | `a94cfe1c` | 1 conditions, 1 relation with the net force, 1 direction, 1 unit from the law | 16 | 16 / 17 |
| N6 | `ad984bb6` | 1 equal and opposite, 1 equation, 1 two bodies, 1 simultaneous | 16 | 16 / 17 |
| N10 | `91c49019` | 3 law with its condition, 3 Earth–car meets it, 3 the car alone does not, 6 third criterion | 16 | 18 / 18 |
| N12 | `2eecd0e2` | 5 (a), 5 (d), 6 (c), 6 (d); 5 (b) in one reading | 16 | 17 / 17 |
| K3 edition | `2d3f849e` | bridge 1 (b), 2 (d), 4 (b); derivation 2 (b), 2 (c), 2 (d) | 9 of 12 | K3: 9 without the derivation and 10.5 without the bridge (A) / 11 (B) |

The other goals of the changed tasks keep at least four indispensable BE: in N5 `5f289cdc` 10 BE in parts 4 to 6,
in N6 `a0aaedcb` 10 BE in parts 4 and 5, in N10 `94784e0a` 6 and `253a71d2` 6, in N12 `d168ae5d` and `0da13365` 6 each.
The samples that test the protection fail: N2-S6 15, N4-05 15, N5-04 14, N6-04 10, N10-04 12, N12-05 15, K3-S02 9 and
K3-S11 7.

## Knowledge context of the new content

`npm --prefix app run knowledge-context -- <goal> --full` on 1 December 2026 for every goal whose task text changed:
`09029573` (65 secured, 18 not yet), `31a2ef52` (52, 16), `a94cfe1c` (53, 17), `ad984bb6` (54, 17), `a0aaedcb` (55,
16), `91c49019` (68, 21), `2eecd0e2` (84, 22), `2d3f849e` (80, 18).

| New content | Where it comes from |
| --- | --- |
| Assumptions of the free-fall model and the sign of air braking in a $t$-$v$ diagram (N2) | `09029573` itself ("im Modell ohne Luftwiderstand", "nahe der Erdoberfläche"); no force is used, `d9a6ea85` and `d6dc0e02` (U3) are not needed |
| Assumption that the air table is an inertial frame (N4) | `31a2ef52` itself ("In einem Inertialsystem"); `00245a43` is not needed for naming it |
| Conditions of validity of the second law (N5) | `a94cfe1c` itself ("für einen Körper konstanter Masse in einem Inertialsystem") |
| The third law as an equation (N6) | `ad984bb6`; the minus sign stands for the opposite direction. Finding: "Grundgleichung der Mechanik anwenden" (`5f289cdc`) and the balance on a line (`6ba20688`) are not secured for `ad984bb6`, so the rubric accepts the arrow equation or a signed axis equation without further sign rules |
| The car alone is not a closed system (N10) | "Mechanische Arbeit als Energieänderung" (`c1c71daa`, secured for `91c49019`) and the potential energy of the system Earth–body (`6affc2ea`, required by N10) |
| When the conservation laws fix a collision (N12) | `2eecd0e2` itself ("die Rolle von Erhaltungssätzen in der Mechanik erklären"), with `d168ae5d` and `0da13365` required by N12 |
| The work of the net force as the kinetic energy (K3 edition) | `c1c71daa` (secured below `2d3f849e`) and `2d3f849e` itself, whose text names $E_\mathrm{kin}$ |

## Bindings of revision 2

Computed with `readLearningUnitAssessmentSource` and `assessmentReviewRevisions` (a `tsx` script in the worktree's
`tmp/`, not committed). The step ids follow the declared `stepIdPrefix`. Every source parses; every pass mark is at
most 85 % (17 of 20, 10 of 12).

| Task | Assessment id (proposed) | Source SHA-256 | Section hash | `taskRevision` | `rubricRevision` | Points, pass | Changed in revision 2 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| N1 | `ae738de0-ef12-5e93-8451-150d6adf2881` | `7099cd6967803b3d3d760aa56ca6390a9644e6b50684e1d232dfe2fa4ce4d344` | `777ad5eab878bbf00a0b5019b74b6a9ffaff8e3ee72ba10f989ca974fe7af6c7` | `sha256:4452b3a5122994bb153e2d8d8d5ccca5255d3a0b806a8fd887fd3e470a3f6fe2` | `sha256:219b65562aa3b573444f21c3b94b7b809060d16f7e5474ecfbd6c1440be8e2dd` | 20, 17 | yes |
| N2 | `11181525-072f-53cf-8c9a-6d9e8008a443` | `b9f3b0d12aa9a25edc1e8b48b36da536e69e2b82015a77c6863c799fbaa59f8d` | `77114861a3878be8728c85db8268d87d4d062f0218e0e9d15806fdec89da3b74` | `sha256:612bad587264b80a52822cbd8a32d0f8c9aabfd80a8cd84d7c159dcf7f30a3cf` | `sha256:9943ce1628ac4698662111af47996aca29ed02d59c204416984e3a45a516bea9` | 20, 17 | yes |
| N3 | `1445bb91-3427-5d5e-840a-852e27083eaf` | `c72796da44bf8fd7fab524edd12ef487696598e0dd58777cd88bc7d37333cfb2` | `070fa18ccee6397abb629ede652b1deee570a1a3de48ab0c15ce4a22dc47faca` | `sha256:3321f9da7a826ca25dc3f70018285f7c56f235fb1e740e384513945a2ff9728a` | `sha256:27ed2e8f5c9bbcdb748449fbc9705b003eb0d5bea1e75b3f81f650596f0c0222` | 12, 10 | yes |
| N4 | `13fffbeb-529c-5dd9-8c35-e6b777469f86` | `612bbf7b024ac0034786b4e3fd31f4ddeda413e943bf2219f2f92c9abbfdec0a` | `b0f8eff97fb0a569777b99d73a4c358225eb5302a8097dc578d871d1fd69d418` | `sha256:331ba456a6d53059a45e5344bfdb03cee6372ab8388d81648f590ce8a6aa5400` | `sha256:317b742cba7dc5ed136d40c99642e94125495dcd8c3b46a73c187bf84f34c08b` | 20, 17 | yes |
| N5 | `bec98215-8718-5065-8abb-6401926e143a` | `a296cf6502ddc9e261ea6c6e85a52e3dda88f2451a4dfc9f8c9c4b8f222bdca2` | `eefc5be28355de1a31aaf73b9519311f61b61db429ac42d9e254a2f1e9d95dfb` | `sha256:7fa9ad476daeef09c532adc99b7f2e5dcb6e4fb6d2215b703c7a166b2f94130a` | `sha256:f1524cee88e4058b1149ab93d21849afc472cdc06e57b0d15bebf0d66a061195` | 20, 17 | yes |
| N6 | `cc941074-42f5-5c0a-8416-adc2ea6ad5c8` | `e2130f44bff9955e61cc6541d2a6ad48062400ab40c4a9771cda644893d6d035` | `5ffc75bd844f8cf9b12c3795aa75272066c5000570bec66bc4c107475041db98` | `sha256:9c741c91c2af30eebfdba6023a57874116fe3075c7d15a66beb207a670ffd9ea` | `sha256:c29d16df71a21f74ed195f61824f9bd9f4e68a89b30074130e09b574f8c6ef80` | 20, 17 | yes |
| N7 | `90c1eaca-f54d-5d18-8639-d7c6a0d0abf6` | `93716237e20edd1d7f8e8282776caffdeb39bdd1b2f4b09a37607b83d8c70b1e` | `91d356bf6de6790afd49a389dfc447bfb30e518b2ea44d9da24ed4faf5bc35a4` | `sha256:dab61b50a1451414e44138ba89f4137eee654833dc1b54a6c68a9304990c3754` | `sha256:52575d5f32d4e2ec66cf5bbbb4b5244b8cd8b4c5a1efc1924305c86c06c40312` | 20, 17 | no (declaration only) |
| N8 | `e4a5a5a3-d97a-5dc6-8386-80fa8f3d5ba3` | `ac92c83fd9add57b419537be7f11e26ce8369cb1cb26d9d6a3c977dd0c28959b` | `9cc898e14ceb6642a007ffbf1c7ba733adf344df3d07bf63f34ce8c732787929` | `sha256:c2b9da26c3d0f7ebfcb1c983ce88b737e9b5747efae555850938f11a0bed5e47` | `sha256:265d5d7942cf23c71b95935d93096aa8f34afb95ce3a0af3e0236603986d5d28` | 20, 17 | yes |
| N9 | `9ec0f399-1b95-5b4f-8bbe-81b33a3c1b05` | `fcd7b965811633cdaea1fb6d73e45a53396090fa2fb78028a5707d6c13cbf81f` | `a23f2b2ea2cc6884231987f31b57aedb485f2fe707c7667a33efef3f248e0f98` | `sha256:1a1639e05118fe5fbf1416e65f062c4adef096e7aa5ab6823153d1fa18bbebae` | `sha256:263b03d4dfe6bc02b7b03bfde6c9b3dbb32620794dbd2f36307e0f8823a3c16f` | 20, 17 | no |
| N10 | `5aec5059-3d82-581b-82fe-e27ef10c5e9a` | `518a06192a65d12bf8eba74d4be29fe8c42df9ac6c76caa03830cda5d43768f6` | `2d30208fa0b1060e6fecbc7d6f0594ce426371427a3fc1cbda36af06602025a8` | `sha256:84421c67a5e8d88eb5241154bf4db100bdb7b7ca78e5e91d9d402db7088ca9e8` | `sha256:9c249049a43d8b26ab864c556afd7e08f6c4e1dd2454f7ffca0af8390d1d55e5` | 20, 17 | yes |
| N11 | `212ef2a4-33ab-5572-8ddd-15a864ff957d` | `a30919d04c73835d90e80c8bfb13fb43b1d8528ca4d9b2308396fcbec3b7ee8b` | `fc250374ec6da67a9c4eade0632741281bb75103644e3d8fa1ccc74839e91cb8` | `sha256:d6228a75d47f586c43ec99c71c986d64ed4ebcecc55a91007e3cb4cf528c371a` | `sha256:a37ebc0ac8132857b3a8d1992527504909eae689e4bd6809dec7ab4a9b692eeb` | 20, 17 | no |
| N12 | `206ef70e-1e96-5320-8340-bebcd5f59bbf` | `1dbbdeff53dbc5c090aba9a2373250413262a655deabbeaab31d53d453a7d7df` | `d393dcd45c590389b47f2ed535e4484697f71d374b223e30a62b67c3ad9a3596` | `sha256:1b61687e5272796f89608fd6bf549df721fda0600791cc9d77e4df25cab70adb` | `sha256:b03180c7408c2a5e58903d33371bb21ebee01f3bd03d22a7b91cae5001246aee` | 20, 17 | yes |
| N13 | `4e94f87b-cd46-502b-80c3-54738c6c0c6f` | `4f3853bd5a2f546f781309795bd585083e558f5a4497b11bd7df3d4f61e32027` | `e3d6ae814a73f5acfa87f41f6a07c326ffe45dec51986f70e5a25980df210393` | `sha256:306de99e46de34d63dedf7634301c72bfc5e03b824dc0a1de2ff5a29cf078b3f` | `sha256:f8ebf4a4777f98f039674c3ab51f7edff973a55cf61b2529ef82b2b166c60d4d` | 20, 17 | yes |
| N14 | `82b6a779-8126-5090-8ca2-ec1efebe09f9` | `9d6945972d890323083d6fe6efe64080bc0a87a7fa4e6708c1ecc1e638d7939b` | `7b1f79ee2d6aac86ae382767ebe1eed968b8bbe68479b25f73864385bfab666c` | `sha256:3137d7235decb212017a7472fc9f8838859e1751c7d7aea35eb472cf5d73d4f2` | `sha256:6329b52ed29e7ccd4823e6ef51f6f4bb5ec6d6bf8dd727dc7170a042dfd40ab5` | 20, 17 | no |
| N15 | `3bd5cf5e-bf2d-5229-8e48-34dbf843449a` | `5a6cddeeb583695295a11d52befb1545ba4fb98d555290f10a590202432cdaef` | `576c7e9a87f87c2bfc9ea36c8845540a9e9126e116720be1978f55c428ae724f` | `sha256:60e1b83b08b983aa3d98a40024fac96e89091885c0c92a911479b8b1212c90bc` | `sha256:2ae8cb96a6036dc90e7b140e8283b09ae4bc6f66083f104d1e675fd2e6536c17` | 20, 17 | yes |
| N16 | `ff194dd3-4c7d-509f-89ff-279aaa34957f` | `ed6ef195b2d0e3ece16bedf70422e79c3a87fa7ebbc067b7733cafd81893a619` | `36b0661d1ccbf8f05cd88addc53be6ec3ae99d23070811cc2ed449af5a9abdde` | `sha256:8dd4f5d8aaf1b6a633029c25afc8afcbf46fb80f57cdf891c7b292c4f27e1dec` | `sha256:10913bab59237d3d7a8b22b026352ef56656a5d6a5d9c083735bd8a031397a80` | 20, 17 | yes |
| K3 new edition | `367dd1be-5f2d-5d95-878c-7e0c8da57da3` | `781e752a6a3515dbab8d8cafe198e6da6f98f64a506a7555df196f0589a6d0a6` | `feec55bf9a74fef55388971261e751101b139e6d40e780f6635bc16cd1e71ed2` | `sha256:78fc3d9626610259a4c1311d8c955b62d974fae65b58e315339dc2fa34d4488b` | `sha256:a1dd59a6e0696815c14c3c8ff4521bd930f61986cffe4024dd198d6bb95eca8e` | 12, 10 | yes |

## Open points for the next review

- Two independent markers on the revision-2 sample sets (without the `r2-*-author-scores.json` files) and two coverage
  reviewers on the changed tasks N2, N4, N5, N6, N10, N12 and the K3 edition, bound to the revisions above.
- The common marking rules are strict on visible working; the rescoring moved several answers below the pass mark
  that both markers had passed or failed for other reasons (N12-06: 17 / 12 / 11, now 9). A marker trial should
  confirm that a learner who understood everything and writes the working passes (the revision-2 samples of the four
  kinds are built for this).
- N7, N9, N11 and N14 keep the marking notes of revision 1; whether they take the common rules is an integration
  decision that needs a rescoring of their samples.
- Reviewer B's suggestions for N8 that the review table does not require (the end gap in 4 (a) as the smallest gap;
  separate contributions for the 70 km/h value in 3) are not made; N8 waits for its source decision.
- The prerequisite of N13 lies in E.3 (`68c90ba6`); if the extension of `d30fd37b` is placed in U10, N13 must come
  after U11's frame goal, or `d30fd37b` itself gets the edge in a subject review.
