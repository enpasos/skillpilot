# Level comparison · $d\mathbf{u}/dt = A\mathbf{u}$ lösen

| | |
|---|---|
| Block | $d\mathbf{u}/dt = A\mathbf{u}$ lösen (`59134b59-0941-5d10-b1be-d343c6ba8b77`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:b7a132f88b8d09ab0c2a1d03527eaf34fd5d4192679836dd17cc559fbcf21a26` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | confirmed |
| Overall level | above |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call compared the task, solution, scoring and named performances with the published [MIT exams](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/exams/) and solutions. The reader used the points on the question papers and the scheduled exam durations, including the [three-hour final](https://web.mit.edu/18.06/www/Spring10/announcements.html). |

The reader’s answers follow unedited.

## Answer

# Independent level review: closing task of block 27, "$d\mathbf{u}/dt=A\mathbf{u}$ lösen"

I recomputed every number in the closing task and its model solution. All results are correct: Part 1 (both parameter analyses), the first system, the second system with its boundary limit, $e^{At}$ and its evaluation at $e^t=2$, the reconstruction of $B$, and the second-order equation with its reverse question. The point values add to 20. The four ceilings (16.5, 16.75, 16.75, 16.75) follow from the steps they cite.

## 1. Skills and mapping to MIT

| # | Skill examined (closing item) | Exam problems that examine it |
|---|---|---|
| A | Scalar exponential: derive from value and rate at $t=0$, recover $(C,\lambda)$, case analysis in a parameter, decay by sign (Part 1) | None directly. Used only as a step: Final, 4(b); Quiz 3, 3(b). Final, 8(a) is the discrete-decay counterpart. |
| B | Solve $\mathbf{u}'=A\mathbf{u}$ from a start, find the limit, characterise straight-line starts, find the stability range of a parametrised matrix, find a boundary steady state (Part 2) | Final, 4(b) and 4(c) (the course's links, which I checked and which fit this skill). Also Quiz 3, 3(a)–(b). |
| C1 | $e^{At}=Se^{\Lambda t}S^{-1}$: derive it, evaluate it, apply it to an eigenvector, invert it (Part 3) | No exam problem asks for $e^{At}$. Step level only: Quiz 3, 3(a)–(b); Final, 8(b)–(c). |
| C2 | Recover a map from start/end pairs, with uniqueness and its failure (Part 3) | Final, 3(a) and 3(c). |
| C3 | Recover $B$ from $e^{Bt}$ and find its eigenvalues (Part 3) | None. |
| D | Second-order equation via a first-order system, the decay set of initial data, reverse question for $k$, derivation of the characteristic equation (Part 4) | None. Step level: Final, 4(b); justification style of Quiz 3, 1(c). |

The links cover only skill B. Skills A, C1, C3 and D have no direct exam comparator.

## 2. Demand and comparison

| SkillPilot item | MIT subpart | Common operation | Differences (help, reasoning, transfer, scale) |
|---|---|---|---|
| Part 1 | none; step level Final, 4(b); Quiz 3, 3(b) | Time factors with signs decide long-run behaviour | The exams never ask for the exponent to be recovered from two measurements. The closing adds a parameter, an exclusion case and a comparison of the two signals' decay. This is reverse and transfer work with some justification. It is above the step level. |
| Part 2, solve and limit | Final, 4(b) | Solve a 2×2 constant-coefficient system from a start | Both give no scaffold. The closing also requires the limit, a displayed decomposition, and either a derivation or a full verification. Routine core, slightly more justification. |
| Part 2, straight line | Final, 4(c) | Characterise starts giving straight-line motion | The closing uses a restricted family and asks why no other value occurs. It also asks for a direct check of a pure exponential solution. More justification. |
| Part 2, parameter $k$ and boundary | none | | Real-spectrum check, trace/determinant region, then a boundary steady state. This is a new combination. It was not seen in the taught examples with a parameter. |
| Part 3, reconstruction | Final, 3(a), 3(c) | Matrix from start/end data, a uniqueness condition, a formula | The closing adds an argument for insufficiency. Otherwise the scaffolding is similar. Comparable. |
| Part 3, $e^{At}$ entries and eigenvector action | none; step level Quiz 3, 3(a)–(b); Final, 8(b)–(c) | Product $S\,\mathrm{diag}\,S^{-1}$ | The closing has four time-dependent entries and a "valid for every start" argument. The steps are routine and the transfer is small. |
| Part 3, $B$ from $e^{Bt}$ | none | Reverse question | It was modelled in teaching. Short. |
| Part 4 | none; step level Final, 4(b); Quiz 3, 1(c) | Eigenpairs, weights, justification of an equivalence | The reduction to a system and the reverse question for $k$ are taught patterns. Moderate justification. |

**Taught proximity.** The first closing matrix has the same eigenvalue pair as the taught example. The $(c,2)$ question copies the taught $(s,2)$ pattern. The reverse question for $k$ copies the taught $(2,1)$ pattern. The novelty therefore lies mostly in the parameters ($s$, $k$) and in the data-reconstruction paragraph.

## 3. Steps and workload

Estimates are for a well-prepared student writing out the required justifications. Step counts are approximate.

| Item | Steps | Time | Rationale |
|---|---|---|---|
| Part 1 | about 11 | 12–20 min | Short computations plus a sign analysis and a case split. |
| Part 2 | about 14 | 25–40 min | Two systems, completeness argument, direct check, boundary case. |
| Part 3 | about 10, with heavy entries | 30–45 min | A 2×2 inverse and product, an evaluation, an inverse with justification, a reconstruction with a non-uniqueness argument, a backward step. |
| Part 4 | about 12 | 20–35 min | Setup, eigenpairs, weights, decay set, reverse question, general proof. |
| **Total** | about 47 | **87–140 min** | |

**MIT comparators.** The marks and proportional times below follow the question papers.
- Final, Problem 4 is worth 11 points, about 19.8 min for all parts together. Parts 4(b) and 4(c) have no separate allocation.
- Final, Problem 3 is worth 11 points, about 19.8 min as a whole.
- Quiz 3, Problem 3(a)–(c) is a 30-point group, about 18 min, and it includes the SVD part.

The closing task is therefore about 1.5 to 2.3 quiz lengths. That is roughly 1.1 to 1.8 times four full final problems. It is about 4 to 7 times the proportional time of Final, Problem 4 alone. SkillPilot gives no time limit. A pass mark of 17 of 20 and the four gating performances make omissions costly. Whether the workload fits the learner's available time cannot be confirmed from the materials.

## 4. Judgement per skill

- **A:** above the step level at which the exams use it. No exam item allows confirmation.
- **B:** above Final, 4(b) and 4(c). Fully supported by direct exam items.
- **C1 and C3:** comparable at step level, with extra justification. No direct item, so exam-level confirmation is withheld.
- **C2:** comparable to Final, 3(a) and 3(c). The scoring weight is very small.
- **D:** comparable at step level, with an added proof. No direct item, so exam-level confirmation is withheld.

No skill is below the exam level.

## 5. Integration

The task is a block closing, not a part exam. It combines eigenpairs, diagonalisation, 2×2 inversion, trace/determinant tests and a nullspace/left-nullspace uniqueness argument. The unfamiliar elements are the measurement ambiguity with parameter $s$, the stability region in $k$ with its boundary limit, the data reconstruction, and the general characteristic-equation proof. Evidence from direct exam items exists only for Part 2 (Final, 4(b) and 4(c)) and for the reconstruction (Final, 3). The rest are inferred step-level benchmarks. For Parts 1, 3 (the $e^{At}$ and $B$ parts) and 4, I withhold exam-level confirmation. This is a missing benchmark, not a finding that these parts fall below the exam level.

## Findings
- **note** · general · Only Part 2 has direct exam comparators (Final, 4(b) and 4(c); also Quiz 3, 3(a)–(b)). Part 1, $e^{At}$, the $B$ backward step and the second-order Part 4 have no exam item, so their level can only be judged at step level. The closing covers only the real-spectrum case, and I make no claim whether this scope matches every case Quiz 3, 3(a)–(b) uses. · Reason for the label: a missing benchmark is a limitation of the comparison, not a demonstrated shortfall.
- **note** · general · Estimated working time is 87–140 min for a well-prepared student, with no stated time limit, a 17/20 pass mark and four gating performances. This is well above the proportional time of the closest MIT comparators, and fairness for the learner's actual time cannot be verified. · Reason for the label: no time limit is given and the range is not clearly unfair, so this is a wish about demand and time.
- **note** · task item 3, reconstruction of the map from start/end data (steps `mexp-derive`, second quarter) · The skill closest to Final, 3(a) and 3(c) carries 0.25 of 20 points and is outside the gating performances. A learner can omit it entirely and still reach 19.75. · Reason for the label: the item does carry a point, so it is not (D). This is a distribution-of-points wish.
- **note** · steps `sys-solution` and `sys-line` · A flaw in the completeness argument of the straight-line question caps both steps at 0.25 each, even if the system solution is perfect. That loses about 3.25 of 3.75 points and drops the total below the pass mark. · Reason for the label: this follows the stated gating design, and the accepted routes (the criterion applied to both eigenlines, or an equivalent) are generous.
- **note** · general · The task mirrors taught examples closely (same eigenvalue pair, same $(s,2)$ pattern, same reverse question for $k$). Independent integration is therefore moderate. · Reason for the label: this is an observation about novelty, with no scoring consequence.
- **listed (E)** · task item 1 ("Entscheiden die beiden Messwerte allein, ob das gemessene Signal abklingt?") · "Das gemessene Signal" can be read as $f_s$ or as the matching $g$. · Reason for the label: both readings lead to the same answer, no, and the $s=1$ example shows it, so a careful learner or grader would not reach a wrong result.

Overall level: above

Verdict: confirmed

