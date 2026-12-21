# Level comparison · Auffrischung: Rechnen mit Vektoren

| | |
|---|---|
| Block | Auffrischung: Rechnen mit Vektoren (`0910a75b-c873-5463-9b31-4c2a291b3dba`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:d9faca2c497081ea593bb301f373457d822dc5fb11a313f606eeccdcbdc71a44` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Review of the closing task "Selbsttest: Rechnen mit Vektoren"

**Basis of the review.** The block is the first of 38 and is a refresher with no prior knowledge. I checked the task, the model solution and the rubric against the four exams. The task's own arithmetic holds up. I rechecked every number in the model solution and in the rubric examples.

The course links no exam problems to this block. I searched all four exams and found no problem that examines any of the four skills as its main performance. In the exams these skills appear only as steps inside larger problems. The benchmarks below are therefore inferred from step use. They are not evidenced by a direct item.

## 1. Skills and mapped exam problems

| Task item | Skill | Closest exam places (step use only) |
|---|---|---|
| 1 | Read and write ordered components in the plane and in space, and interpret a signed entry under a stated rule | Final, Problem 5(a); Final, Problem 9(a); Quiz 2, Problem 3(c) |
| 2 | Displacement between two points, its reverse, and recovering a start point | Final, Problem 5(a); Final, Problem 9(a); Final, Problem 9(c) (sign reversal only) |
| 3 | Compute a linear combination and find one missing weight | Quiz 1, Problem 4(b); Quiz 1, Problem 1(a)–(b); Quiz 3, Problem 3(a)–(b); Final, Problem 4(b); Final, Problem 3(b); Quiz 2, Problem 2(c) |
| 4 | Dot product of numeric vectors and one missing entry from a given value | Quiz 2, Problem 2(c); Quiz 2, Problem 3(c); Quiz 2, Problem 1(b); Quiz 3, Problem 1(a),(d); Final, Problem 2(c); Final, Problem 6(a)–(c) |

## 2. Demand compared with the exams

| Task item | Common operation | Exam subpart | Differences in help, reasoning, transfer and scale |
|---|---|---|---|
| 1 | Read signed entries and fix their order | Final, Problem 5(a) | The exam gives the setting and only asks for a difference of two basis-vector images. The task adds an invented sorting rule. The learner builds a 3D arrow from a verbal change and then judges a protocol entry. This is a small transfer, and the exams have no equivalent. |
| 1 | Signed entries under a direction convention | Final, Problem 9(a) | The convention is stated in both. The exam is larger (six edges) but is a pure build task. The task adds a justified yes/no judgement. |
| 2 | End minus start, with the sign flipping on reversal | Final, Problem 9(a), 9(c) | The exams use it as a step, the first with many edges and a given convention, and give no help beyond that. The task asks for a reasoned reverse, the forward computation and an inverse question (the start point). Per item it is more explicit and more reversible than the exam steps. The exam steps are larger in count. |
| 3 | Scale and combine vectors componentwise | Quiz 3, Problem 3(a); Final, Problem 4(b) | In the exams the weights are found for a given target vector, but in the eigenvector setting. The task has a single unknown weight, determined from one component. That is easier than the exam weights but is the elementary core of them. Quiz 1, Problem 4(b) needs elimination and several weights. That belongs to a later topic and is not assigned to this skill. |
| 4 | Sum of entrywise products | Quiz 2, Problem 2(c); Final, Problem 6(a) | The exams use dot products with symbolic or larger data inside bigger tasks. The task works with numeric 3-vectors, where each computation is explicit and complete. |
| 4 | Solve for an entry from a dot-product value | Quiz 2, Problem 3(c); Final, Problem 2(c) | No direct item. In those problems a vector must satisfy a dot-product condition. The task's one-unknown linear equation is the same operation in its simplest form. |

Overall the task is routine computation throughout. It has two small transfers (the protocol rule and the reverse questions) and two short justifications (the reverse displacement and the protocol judgement). The exams place their proofs (Quiz 3, Problem 1 and 2; Final, Problem 8) in later topics. At this introductory stage the justification demand is adequate.

## 3. Steps and workload

**Rubric steps and operations.** There are 12 scored steps, three per item. A careful solution contains about 35 elementary operations: 9 coordinate differences in item 2, 6 products and 3 differences plus the equation and 3 result components in item 3, and 3 products, the sum and the equation in item 4.

**Time estimate for a well-prepared student.** This is the learner's own pace with every component written out, and I am uncertain about the individual steps.

| Item | Estimate |
|---|---|
| Item 1 | 3–5 min |
| Item 2 | 5–8 min |
| Item 3 | 7–10 min |
| Item 4 | 3–5 min |
| **Total** | **18–28 min** (3+5+7+3 = 18; 5+8+10+5 = 28) |

**Proportional MIT marks.** These show scale only, and I do not convert SkillPilot points into minutes.
- Quiz 1, Problem 4(b): 14 points, about 8.4 minutes, for a single decision involving elimination.
- Quiz 2, Problem 3(a)–(d): 40 points, about 24 minutes as a group.
- Final, Problem 9: 11 points, about 19.8 minutes for the whole problem. The final has 180 minutes for 100 points.

The task takes roughly the time of one full final problem but contains only elementary steps. The workload is fair. There is no time limit, and no workload finding arises.

## 4. Judgement per skill

| Skill | Level | Why |
|---|---|---|
| Components (item 1) | Comparable, with slightly more transfer than the exam steps | The exams use components only as a given. The task has a modelling twist that is fair for a refresher, because the sign and order meaning is spelled out in the task. |
| Displacement (item 2) | Comparable | The steps match the exam steps. The reverse and start-point questions add explicit reasoning that the exams do not demand. Final, Problem 9(c) is inconsistent as printed, and I did not rely on it. |
| Linear combination (item 3) | Comparable | The task has one weight from one component. Quiz 3, Problem 3(a) and Final, Problem 4(b) have harder weight-finding, but that sits in later eigenvalue topics. |
| Dot product (item 4) | Comparable | It is numeric and explicit, with one unknown entry. The exam uses are no higher than this. |

None of the four skills is clearly below the exam level, and the workload is not unfair.

## 5. Connecting-block check

This is a refresher at the start of the course, not a part exam. It does not integrate earlier topics, because there are none, and the four items are sequential and independent. Items 3 and 4 only share the vectors p and q. The "unfamiliar problem" requirement does not apply in the integrating sense.

Facts versus inference:
- Evidenced by direct items: nothing. No exam problem examines these skills on their own.
- Inferred benchmarks: all of the comparisons above, from step use.

## Findings

- **note** · general · No exam problem examines any of the four skills as a stand-alone performance; the exam comparisons rest on step-level use inside Final, Problems 5, 9, 4 and 6 and Quiz 1–3 problems, so the benchmark is inferred rather than evidenced · Reason for the label: this is a limitation of the evidence, not a defect of the task, and the instructions say to judge such skills by their step-level use.
- **note** · general · The block is a refresher, not a part exam, so there is no integration of earlier topics to verify; the four items are independent · Reason for the label: the integration check does not apply to a first block with no prior knowledge, and no defect results.
- **note** · general · The estimated working time of 18–28 minutes for 12 rubric steps and about 35 elementary operations is fair against the proportional marks of Quiz 1, Problem 4(b) (14 points, 8.4 min), Quiz 2, Problem 3 (40 points, 24 min as a group) and Final, Problem 9 (11 points, 19.8 min) · Reason for the label: it is a workload observation with no unfairness, so it does not reach category L.
- **note** · task item 1 · The sorting-rule context asks the learner to turn a verbal stock change into a 3D arrow and to judge an entry against an ordering rule; this is a transfer beyond the exam steps but is fully specified in the task text · Reason for the label: it is a remark on demand, and the task text spells out the sign and order meaning, so a careful learner is not misled.
- **listed (E)** · step `scale-vectors` · The task asks "Gib die beiden Vielfachen als Vektoren an", while the rubric also accepts three ordered component calculations without separately written vectors · Reason for the label: the rubric is more lenient than the task text, but the evidence for both multiples is equivalent, so a careful grader does not reach a wrong result.
- **note** · step `dot-product-sum` · If the sum is not marked as an addition, even with the correct value of the dot product and a solved t, Part 4 is capped at 0.75, so up to 2.25 of 3 points are lost · Reason for the label: the task explicitly demands "als Summe", so this is a severe consequence of an explicit requirement and not a lost correct route.
- **note** · general · The pass mark of 10 of 12 together with 0.5-point deductions for each small slip leaves little tolerance: five small errors would fail, in a task with about 35 operations · Reason for the label: this is a remark on the distribution of points, and there are no time limits to compensate.

Overall level: comparable

Verdict: confirmed

