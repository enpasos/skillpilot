# Level comparison · Kleinste Quadrate

| | |
|---|---|
| Block | Kleinste Quadrate (`454f042d-d860-5ce6-bce2-c7883585301e`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:5e391eb9d047e43f853bc092a398207cd823d6971bfe37c1c5f47dbadc4cccd8` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5), independent of course construction |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, high effort, no tools. A fresh independent reading of the original materials, initial responses and objections. The [MIT exams and keys](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) are referenced by exam and problem number. |
| Original call · blind | `sha256:f893c11fa92fff9fd45f45b963d32487bb4690c568c31cca82797cc7217af037` |
| Original call · english | `sha256:8da443a84cc4e53a29b2ec0c8a457e6ed3d3f8f6061b38b9a8e55b2c1c2c2492` |
| Original call · level | `sha256:51895c43ad99d0c8db24e1dc3bdb378672b2a7cd4dfbd32d5f7663c30ffcef15` |
| Original call · path | `sha256:c53e4587ac785596bb23ba34ac8620ca8189134afd62ea259427fd034dd0163d` |
| Original review · level | `sha256:a724569cf908105e829fcaaa1b829840b106035d963324d1b70d7756647c7f83` |
| Original review · path | `sha256:3ebcf230b2409b3c7754abc29965de626af453739e0a3e36fc1af2c8f296e1a1` |
| Objections and screening | `sha256:7ab8981abeb0a4bb3b195e6f4bd9b204d248191fac4db5e285fe074bac5f92a4` |
| Original file inventory (canonical JSON) | `sha256:2975c9a1da6e8a6c445d9bec3d4d6b668ef945f5bb5dd3894da844857406e86a` |
| Second reading receipt | `sha256:afa8ee41589649c5273dadaf00ce29ebf8470907203e9b5c4ed26b89b4395be8` |

The complete second answer follows unedited.

## Comparisons

All four papers and keys were read. The course links resolve correctly: "Exam 2, Problem 2 (a)" is Quiz 2, 2(a), and "Final exam, Problem 2" is Final, 2. Quiz 3 has no least-squares item. Quiz 1 has only a solvability item. Quiz 2, 1(c) and 2(b)–(c) use eigen-concepts and orthonormal-column tools, which this block's prior knowledge does not secure. Final 6(c) involves later positive-definiteness reasoning. None of these is a same-stage comparator. This is not a part exam, and its closing task adds almost no cross-topic integration.

| SkillPilot item | MIT reference (marks) | Common skill | Given / required / intermediate or optional | Differences in help, proof, transfer, reverse reasoning, scale |
|---|---|---|---|---|
| Task 1, unsolvability (`ls-normal`, 0.25) | Quiz 1, 4(a) (10) and 4(b) (14), marked separately | Decide solvability or column-space membership and justify it | SkillPilot gives A and b and requires a justified conclusion. Quiz 1 gives matrix and vector and requires a decision with reasoning. Elimination or a two-row argument is an optional route in both. | Both are introductory, Quiz-1-stage work with no proof and similar size. SkillPilot's version is a small sub-step. This comparison is direct for this constituent only. |
| Task 1, normal equations, x̂, p, e | Final, 2(b). Marks belong to the whole Final 2 group (11); 2(b) has no separate mark. | Least-squares coefficient determination | SkillPilot gives the matrix and explicitly requires normal equations, x̂, p and e. In the Final, formulation is the learner's own work in 2(a). 2(b) requires the coefficients, the route is open, and p is not required. | The Final needs formulation for a fitting model other than a straight line, and its system format differs from the 4×2 one. SkillPilot asks for more outputs but uses simpler arithmetic and gives the matrix. Both are routine. Overall comparable. |
| Task 1, optimality proof, minimum, equality (`ls-split` to `ls-equality`, 2.75) | No direct item. Constituent comparator: Quiz 2, 2(a), within the 2(a)–(c) group (30). | Verbal justification of what least squares delivers | SkillPilot explicitly requires a general argument for every x. A cited, taught theorem is accepted if it is linked to the verified normal-equation solution. | No MIT item asks for a minimality proof. The inference from Quiz 2, 2(a) is large and covers only the conceptual level. The key's treatment of dependent columns in 2(a) is imprecise, so I do not use it as a benchmark for the unique-projection versus unique-weights distinction. |
| Task 1, extra column (`ls-dependent`, 0.5) | Final, 1(d) (inside the Final 1 group of 12) for a full parametrised solution set. Quiz 2, 2(a) touches dependent columns only verbally. | Parametrise all solutions with a free parameter | SkillPilot gives the new column and requires an unchanged p and the full family. The nullspace vector is intermediate. The family can also be found from the prediction equations. | Final 1(d) involves an exact system and requires the same particular-plus-free-parameter structure. Goal 1 already works this exact pattern with another dependency, so transfer is small. The key to Final 1(c)–(d) contains an invalid nullspace vector, so only the paper's requirement is used. |
| Task 2a, line fit, heights, errors (`fit-normal`, `fit-errors`, 1.0) | Final, 2(a)–(b), within the Final 2 group (11) | Formulate and determine a least-squares fit | SkillPilot requires the set-up (0.25) and accepts any valid route to the line. The Final requires formulation and coefficients. Neither prescribes one method. | The task matches the goal-2 worked example with new numbers and uses only a straight line. The Final's model-class transfer is not examined. Scale is comparable. |
| Task 2a, sums, interpretation, R⁴ picture (`fit-sums`, `fit-picture`, 3.0) | No numerical-check item. Quiz 2, 2(a) (verbal least-squares geometry) and 2(c) (symbolic plane projection) are indirect. | Residual-orthogonality reasoning | SkillPilot gives the line and requires two concrete sums with an interpretation of each, plus the vector picture. Nothing is optional here. | The MIT items are verbal or symbolic and have no numerical verification. The SkillPilot checks are short arithmetic, and goal 2 teaches both sums and both pictures explicitly. Indirect, comparable. |
| Task 2b, reverse question (`fit-backward`, 3) | Final, 2(c), within the Final 2 group | Characterise data that produce a specified fit | SkillPilot gives two predictions, which are not data points, and requires the line, then all data vectors, then a justification in both directions. The Final gives its target and requires a characterisation. Whether it demands exhaustiveness is not stated, so none is inferred from the key. | The SkillPilot item adds a derivation stage and an explicit two-direction proof demand, which are higher assistance-free work and proof. Teaching only works a one-added-point reverse case. Reverse reasoning is above the MIT item. |

Verification of the SkillPilot task, done once. The unsolvability argument, the normal equations, x̂, p, e, ‖e‖²=6, the split 52=6+46, the dependent family, the fit, the two sums, the line b=4−t and both family directions are all correct. The scoring steps total 11, and the three gate ceilings are each 8.75. The teaching-text examples are also correct.

## Workload

Independent steps are roughly 22–24 gradable results, mapped onto 11 scoring steps. The estimate assumes a prepared learner and includes reuse. Reuse covers A and p, e in Task 1, the decomposition in the extra-column part, and the line, sums and errors in Task 2a.

| Item | Work | Range (min) |
|---|---|---|
| Task 1 | Unsolvability 1–2; normal equations and x̂ 5–8; p, e 2–3; general proof 3–7; minimum and equality 1–3; extra column 4–9 | 16–32 |
| Task 2a | Set-up and sums 2–4; solve 2–3; heights and errors 2–3; two checks 2–3; interpretations and picture 4–8 | 12–21 |
| Task 2b | Line 2–3; heights 1; constraints 3–5; family 3–5; both directions and exhaustiveness 5–10 | 14–24 |
| Sum | 16+12+14 = 42 and 32+21+24 = 77 | 42–77 |

MIT scale, using paper marks and proportional estimates only. These are not time limits.

| Unit | Marks | Proportional minutes |
|---|---|---|
| Final 2, whole | 11 | 19.8 (180 min per 100) |
| Quiz 2, 2(a)–(c) group (the key shows 34, which I do not use) | 30 | 18 (60 min per 100) |
| Final 1(a)–(d) group | 12 | 21.6 |
| Quiz 1, 4(a) and 4(b) | 10 and 14 | 6 and 8.4 |
| Whole quiz or final | 100 | 60 / 180 |

The closing task is about 2.1–3.9 times Final 2 and 2.3–4.3 times the Quiz 2, 2(a)–(c) group. It is about 0.7–1.3 of a whole quiz. Its content is a single block, so it is heavier per topic than MIT.

On fairness, SkillPilot states no time limit ("Es gibt keine Zeitvorgabe"). It also states no aid rules, so no ban or permission follows. The MIT conditions of 60 minutes with no calculators or notes are documented for the quizzes. For the Final, only the 3-hour slot is documented here. SkillPilot arithmetic is by hand and small, with a pivot of 26 and sums up to 90. The pass mark of 9/11 has three gates at 8.75, so the load is heavy but not clearly unfair.

## Level by skill

| Skill | Judgement | Reason and limitation |
|---|---|---|
| Unsolvability justification | comparable | It matches the Quiz 1, 4 decision at the same stage. It is a small sub-step and the benchmark is a direct constituent. |
| Normal equations, x̂, p, e | comparable | It matches Final 2(b) in routine computation. MIT adds formulation and a model change, and SkillPilot adds outputs. |
| Optimality proof, minimum, equality | comparable | There is no MIT proof comparator. The standard is met by inference, because the exams use the fact only conceptually. The rubric accepts a taught theorem linked to the verified solution, so "above" is not supported. Weight uniqueness is separately rewarded correctly. |
| Dependent-column family | comparable | It matches Final 1(d) parametrisation plus a least-squares link. Goal 1 already teaches the pattern, so "above" is withheld. |
| Line fit | comparable | The core matches Final 2(a)–(b). Model-class formulation transfer is not examined, which is consistent with the goal's line-only scope. |
| Orthogonality checks and pictures | comparable | The comparison is indirect. The rubric rewards the arithmetic (2.25) far more than the interpretation (0.5). |
| Reverse data family | above | Final 2(c) gives its target. SkillPilot requires a derived target and a two-direction proof, and the rubric rewards both (2.25 for the full derivation). |

## Review of objections

level1: Agreed with listed (E), because the rubric separates a cited theorem linked to the verified normal-equation solution from a bare claim. It also accepts the known minimisation theorem applied to the verified solution, so the border is thin but consistently applied and shifts demand toward recall.
level2: Agreed with listed (E), because the sentence follows the two checks and `fit-sums` rewards interpretation only for those two, so extra commentary neither earns nor costs points.
level3: Mostly agreed: 0.5+1.75 = 2.25 and the further 0.25+0.25 give 2.75, but "fully credited by one short application" overstates, since the minimum must be tied to the bound and unique weights need their own argument.
level4: The arithmetic is verified (11−2.75+0.5 = 8.75; 8.25 with no contribution; 2.25 for two correct checks), and the weighting remark stands because interpretation carries only 0.5.
level5: The caps are verified (0.75 and 11−3+0.75 = 8.75), and an equivalence chain can supply both directions, so there is no grading error, only a pass-gate cliff.
level6: The sum and marks (19.8 and 18 minutes) are right, my own range is 42–77, and the aids remark is corrected per objection18.
level7: Agreed, since goals 1 and 2 work Task 1's extra column and Task 2a's sums and pictures. The Task 1 proof also repeats goal 1's decomposition, and only Task 2b is new.
level8: Agreed, since the line-only scope matches goal 2, but formulation transfer for another fitting model is not examined, which I record as a limit and not a shortfall.
complete: I rechecked every comparison against the papers, and the earlier errors are corrected under objections 1–24. No change to the task is indicated, and the earlier "above" for S2 and S3 is not carried over.
objection1: Upheld, because Quiz 1, 4(a)–(b) is the nearest comparator for the unsolvability justification and now has its own row. It supports only that introductory constituent.
objection2: Upheld as a wording defect, because Quiz 2, 2(a) has more requirements than the earlier S2 line named. None of them is a minimality proof, so the S2 conclusion stands.
objection3: Upheld as a disclosure risk, because the passage in the earlier S2 row mirrors Quiz 2, 2(a)'s phrasing. Assess instead by the broad skill (verbal least-squares characterisation, no numerics) and the 30-mark group.
objection4: Upheld, because the positional reference within Quiz 2, 2(a) in the S3 row discloses the part's structure, and the exact subpart plus the broad skill suffice.
objection5: Upheld, because the S4 row added a concrete description of Quiz 2, 2(a). The skill mapping is fair, but the added description was unnecessary and is not reused here.
objection6: Upheld, because "the Final" lacks an exact subpart and Quiz 2, 1 and 2(c) require building a projection rather than supplying one as a given. No given-step benchmark supports S2.
objection7: Upheld, because Quiz 2, 1(a)–(b) use secured prior knowledge, while 1(c) and 2(b)–(c) use later tools. They are not stage comparators.
objection8: Upheld, because Final 6(c) goes beyond the secured invertibility criterion (goal 00a19968) into positive definiteness. It is indirect at best and not a comparator for S1.
objection9: Upheld as an attribution error: a prescribed sequence and an extra output were attributed to Final 2(b), which requires only coefficient determination after the learner's own formulation.
objection10: Upheld as a mild disclosure, because an ordered procedure was attached to Final 2(b). Assess by marks (11 for Final 2) and the broad skill, as the rows above do.
objection11: Upheld, because formulation in Final 2(a) is independent work and not assistance, and it belongs to the unsplit 11-mark group.
objection12: Upheld, because Task 1 does not require an e⊥C(A) check (the rubric treats it as one equivalent route), while numerical checks are required only in Task 2 (`fit-sums`).
objection13: Upheld, because method and requirement were conflated for Final 2(a)–(b), and neither the paper nor `fit-normal` prescribes one route.
objection14: Upheld as a disclosure risk with the same flaw as objection10, and it is handled by skill and marks only.
objection15: Upheld, because the phrase conveyed a given data feature of Final 2(a)–(b), and scale is compared here by marks and model class only.
objection16: Upheld, because the earlier row attached a partial answer to Quiz 2, 2(a), and the broad skill (verbal least-squares geometry, no numerics) suffices.
objection17: Upheld, because a comparative statement about free parameters bounds the answer of Final 2(c). Assess S5 by structure only: derived target and two-direction justification versus a given target.
objection18: Upheld, because calculators-and-notes rules and 60 minutes are documented for the quizzes and 3 hours for the Final, with no Final aid rule. SkillPilot states no time limit and no aid rule, so none is inferred.
objection19: Upheld, because the Final 2(b) format differs from the 4×2 task, so the earlier S1 statement contradicted the paper and its own comparison row.
objection20: Upheld, because "no extra transfer" ignored that the Final requires formulation and a different model, while SkillPilot adds justification, p and e. The net result is comparable and not identical.
objection21: Upheld, because "above" for S3 is not secured: Final 1(d) is a same-stage parametrisation comparator and goal 1 teaches the pattern.
objection22: Upheld, because the earlier text admitted no direct item for S2 and the numerical checks, so those are judged by constituents with an explicit inference.
objection23: Partly upheld, because 2.25 comes from the theorem application alone and the remaining 0.5 needs the minimum tied to the bound and unique weights, so "fully credited" overstated.
objection24: Upheld as a duplicate of objection4, since a position inside Quiz 2, 2(a) is unnecessary and the exact subpart suffices.

## Findings

- listed (E) · step `ls-inequality` · Accepted wording (taught theorem linked to the verified normal-equation solution, or the known minimisation theorem applied to it) sits close to the rejected bare claim · Reason for the label: a careful grader separates them by whether the link to the verified solution and to Ax∈C(A) is made, so no correct or wrong script is mis-scored.
- listed (E) · Task 2, "Deute jede Rechnung geometrisch" · "Every computation" could mean more than the two checks · Reason for the label: it follows the two checks and `fit-sums` rewards only those readings, so a careful learner loses nothing.
- note · steps `ls-split`, `ls-inequality`, `ls-minimum`, `ls-equality` · The proof demand can be met by applying a taught theorem, and no MIT item asks for a minimality proof, so "above" is not supported · Reason for the label: a remark on demand with no wrong result.
- note · step `fit-sums` · 2.25 points for two short sums against 0.5 for interpretation, and a drop to 0.25 when one sum is missing · Reason for the label: a distribution of points, not a grading error.
- note · step `fit-backward` · Without a justified converse the step is capped at 0.75 of 3, which together with the 9/11 pass mark acts as a gate · Reason for the label: the rule is explicit and consistent.
- note · general · Estimated workload is 42–77 minutes, about 2.1–3.9 times Final 2 (proportional 19.8 minutes), with no stated time limit and three gates · Reason for the label: heavy but not demonstrably unfair.
- note · Task 2a · Formulation transfer to a fitting model other than a straight line, as in Final 2(a), is not examined · Reason for the label: goal 2 limits the skill to lines.
- note · general · Task 1 and Task 2a mirror goals 1 and 2 with changed numbers, and only Task 2b is new · Reason for the label: a remark on novelty.
- note · general · Quiz 2 key marks (33/34/33) differ from the paper (30/30/40), Quiz 2 key 2(a) is imprecise on dependent columns, and the Final key 1(c)–(d) contains an invalid vector · Reason for the label: only the paper requirements and paper marks were used, so no comparison is affected.
- note · general · Aid rules for the Final are undocumented here and SkillPilot states none · Reason for the label: no claim about aids is made.

Overall level: comparable
Verdict: confirmed
