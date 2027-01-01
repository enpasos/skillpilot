# Reading of the level · Faktor 1 · Moden zählen

| | |
|---|---|
| Block | Faktor 1 · Moden zählen (`f9aac827-7b23-50bb-be41-b9979eba760b`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:f1031a8e519d407d43bf2326d4ef2a465b9614eb7b55453195cb92dce39e04df` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | confirmed |
| Method | Claude Code 2.1.358, effort high, no tools, two fresh calls. The reader saw the block with solution and scoring and the published exams of [MIT 8.044 Statistical Physics I](https://ocw.mit.edu/courses/8-044-statistical-physics-i-spring-2013/), spring terms 2003, 2004 and 2013. The exams are named by exam and number and never quoted. After corrections of the block, a second fresh call got the earlier answer, all passages changed since then in both languages and the current block, and gave the verdict again. |

The reader’s answers follow unedited.

## Call 1 · the block and the exams

# Level check: block 7, “Faktor 1 · Moden zählen”

I recomputed the model solution and it holds:

- **Item 1:** r² = 11, λ = 1.206 µm, f = 248.7 THz, and 6 modes, of which 2 are undisturbed.
- **Item 2:** the radii run from 2000 to 2020.2, the undisturbed count is 8.55·10⁷, and Anna and Ben are each off by a factor of 8.
- **Item 3:** the cuboid gives 8πf²/c³, the edge is L = 4.75 µm, and there are 6 actual modes in that band.
- **Scoring:** the points add to 12, and all three ceilings are 9.75.

Abbreviations: Sp03, Sp04 and Sp13 are the spring terms; E is an exam, F the final, P a problem.

## 1. Skills and exam problems

| Skill | Items | Exam problems | Kind of link |
|---|---|---|---|
| A. Turn a wall condition into allowed half-wave numbers | 1a, reused in 1c and 2a | Sp04 E4 P1(a); Sp03 E4 P2(a), Sp04 E4 P2(a), Sp13 F P3(a), P4(a) | Direct for P1(a), where walls fix the allowed waves. The others use periodic conditions: related step. None has an added plate. |
| B. Get λ and f from three numbers | 1a | Sp04 E4 P1(a), (b) | Needed as a step |
| C. Explain the angle dependence by projection | 1b | none | none |
| D. Count the modes of one frequency, with polarisations | 1c | Sp03 E4 P2(b), Sp13 F P4(b) | Only the degeneracy factor is a step. No exam asks for the count at one frequency. |
| E. Count the modes of a band in a shell and justify each factor (here for a subset) | 2a | Sp04 E4 P1(b), P2(c); Sp03 E4 P2(b); Sp13 F P3(b), P4(b) | Same skill |
| F. Judge two faulty calculations | 2b | none | none |
| G. Derive the density per volume and bandwidth for a new box | 3a | the problems listed under E, with their D(k) parts | Same skill |
| H. Conclude independence of size and shape | 3a | none | none |
| I. Reverse question: size from a required count | 3b | Sp04 E4 P2(d); Sp03 E4 P2(c) | Related: a count is fixed and solved for the unknown |
| J. Judge whether the volume approximation can be trusted | 3b | Sp13 F P2(c), (d) | Loose: the condition for replacing a sum by an integral is given there, not judged |

## 2. Demand

| Skill | In the task | In the exams | Distance from the block's worked examples |
|---|---|---|---|
| A | Application in a new situation, justification | Routine to application | Far: no plate appears in the block |
| B | Routine | Routine | Near: the (2,1,1) example |
| C | Justification, reproduced | not examined | None: it is the argument of goal 1 |
| D | Routine application | step only | Near: goal 1 names equal frequencies, goal 2 the polarisations |
| E | Application and justification | Application to a new dimension or dispersion relation | Medium: the 3 mm example gives the method, the factor ⅓ is new |
| F | Judging a given calculation | not examined | Medium: the Ben error is near the “ein Achtel” bullet, the Anna error needs transfer |
| G | Application in a new situation | Application in a new situation | Medium: the lattice must be rescaled; goal 1 only hints at the cuboid |
| H | Interpretation | not examined | Near: goal 3 |
| I | Reverse question, one inversion | Reverse question | Near to medium: the forward calculation is worked |
| J | Judging a claim | not examined as such | None: goal 2 and card 2 state the reason |

## 3. Steps and workload

The minutes are my judgement for a prepared person, not measurements. The exams print points per problem, not per part.

| Item | Points | Elementary steps | Minutes | Closest exam part (minutes; points of the whole problem) |
|---|---|---|---|---|
| 1a | 2.25 | 7: zero at plate, half-wave spacing, m_x/3 integer, choose triple, r, λ, f | 8–12 | Sp04 E4 P1(a) (3–5; 35) |
| 1b | 0.5 | 3: projection, half waves on it, dependence on angle | 3–5 | none |
| 1c | 0.75 | 4: decompositions of 11, orders, ×2, select m_x = 3 | 3–5 | none |
| 2a | 2.25 | 9: two radii, Δr, mean r, points per volume, ⅛, 2, ⅓, product | 10–15 | Sp04 E4 P1(b) (8–12; 35); Sp13 F P4(a), (b) (6–10; 20) |
| 2b | 1.25 | 5: half waves, both r and Δr halved, ⅛, no negative numbers, 8 | 5–7 | none |
| 3a | 2.75 | 10: third equation, rescaled axis, point density 2, ⅛, 2, r(f), Δr, divide, compare, conclude | 12–18 | Sp13 F P3(a), (b) (8–12; 20) |
| 3b | 2.25 | 6: set gVΔf = 1, evaluate g, solve for V, cube root, check validity, justify | 6–8 | Sp04 E4 P2(d) (5–8; 35) |

The whole task takes about 47–70 minutes. It is longer and more varied than the mode-counting parts of any one exam problem. Those parts lead on into thermodynamics, which belongs to other blocks.

## 4. Judgement per skill

| Skill | Judgement | Reason |
|---|---|---|
| A | above | The exams ask for the allowed waves of a plain sample. The task adds an inner boundary and asks which states survive. |
| B | comparable | Same routine relation between wave numbers and frequency. |
| C | no yardstick | It is recall. |
| D | no yardstick | It is a short, routine count. |
| E | comparable | The exams vary dimension and dispersion relation. The task varies the subset of points and asks for reasons for each factor. |
| F | no yardstick | It goes beyond what these exams ask in kind. |
| G | comparable | Both require one step of the learned method to be rebuilt. Here it is the point density in the lattice. |
| H | no yardstick | It is a short interpretation. |
| I | comparable | The inversion itself is one algebraic move in both, although the task starts from a memorised g. |
| J | no yardstick | The demand is low, since the reason is taught word for word. |

## 5. Connecting block

This does not apply here.

## Findings

- **listed** · `missing-factors`, Anna · The criterion asks for the explanation that half waves are counted, but does not say whether writing r = 2L/λ against Anna's L/λ is enough. · Reason for the label: a careful grader can accept it under the rule on equivalent notations, since the formula states the same thing.
- **listed** · `missing-factors`, both factors · Separate 0.25 points for each factor stand beside the general rule that a result without reasoning earns nothing. · Reason for the label: the task itself says that a result alone brings no points, so a careful grader gives nothing for a bare factor.
- **listed** · `pattern-frequency` · A deduction of 0.5 is set for a missing wavelength or frequency, but the case where both are missing is not spelled out. · Reason for the label: it arises only if a script skips both requested quantities after finding the pattern.
- **listed** · `same-frequency`, own pattern · “Its orders, its modes” can be read as the chosen triple only, but (3,3,3) shares its frequency with (5,1,1), and (6,1,1) with (5,3,2). · Reason for the label: the task asks for all modes of that frequency, so a careful grader counts them all, and the case needs an unintended pattern in 1a.
- **listed** · item 3a and `same-density` · One cuboid compared with a cube does not by itself show that no shape matters. · Reason for the label: goal 3 supplies the general equilibrium argument, so learner and grader still reach the intended answer.
- **note** · `trust` · The reason that earns 1.25 points is in goal 2 and on card 2, and counting the single points is accepted but not required. · Reason for the label: these points mostly show recall, but `box-density` is still needed to pass.
- **note** · `trust` · A further valid reason exists: in a cube every occupied frequency has at least 2 modes, as for (1,1,1), so no band can ever hold exactly one. · Reason for the label: the rule on equivalent ways covers it, and naming it would only help graders.
- **note** · item 1b · It reproduces the argument of goal 1. · Reason for the label: it is a small recall step of 0.5 points.
- **note** · items 2a and 2b · Item 2b prints 2·4πr²Δr and says that Ben's radii are right, which hands over the shell expression and the factor 2 for 2a. · Reason for the label: 2a still requires the radii, the factor ⅓ and the reasons for each factor.
- **note** · whole task · No item changes the dimension or the dispersion relation, which is how Sp13 F P3(b), P4(b) and Sp04 E4 P2(c) test transfer. · Reason for the label: the block is about light in a box, the task tests transfer through shape and subset, and the linked practice covers two dimensions.

Overall level: comparable
Verdict: confirmed

## One question on the corrections

# Does the verdict have to change? No

## 1. Blocking findings

The earlier answer had **no blocking finding**, only listed findings and notes. There is no script to re-score under this heading. Three of its listed points are now repaired:

| Earlier point | Script | Today |
|---|---|---|
| Anna | writes r = 2L/λ against her L/λ and gives ⅛ | 0.5 + 0.25, clearly |
| Both quantities missing | correct condition, reason and (3,1,1), but no λ and no f | 0 of 2.25, total 9.75, fail |
| Own pattern, e.g. (3,3,3) | counts (3,3,3) and the orderings of (5,1,1): 4 patterns, 8 modes, 2 undisturbed | 0.75, clearly |

## 2. Changed passages

**Model solution, 1c and 2a.** The new argument in 1c is correct. For m_x = 1 the parallel components vary as sin(πx/L), which is not zero at L/3. A field at right angles to a direction with k_x ≠ 0 cannot point purely along x. No criterion demands this argument. The new sentence in 2a rightly says that every third layer holds only *about* a third of the points.

**Scoring.**
- `pattern-frequency`: one missing quantity gives 1.75, both missing give 0. The boundary is now clear.
- `shell-count`: the box of volume 3 is correct, since the undisturbed points are spaced 3, 1, 1. Naming the volume per point is taught in goal 2 and asked for in 2a.
- `same-frequency` and `missing-factors`: clearer than before.
- `same-density` after a slip: a script with 16πf²/c³ that says "L drops out, it differs from the cube, so the shape matters" gets 1.75 + 0.5, total 11.5. This follows the course's follow-on rule.
- `same-density` after a conceptual error: the former explicit 0.25 for "L drops out" is gone, and the slip sentence does not cover this case. One grader might give 0.25 for "size does not matter" and another 0. The general rule on held errors points to 0 for whatever rests on the error. `box-density` is then 0, so the total is at most 9.75 and pass or fail cannot change.

**Points and ceilings.** The points still add to 12:

| Performance | Ceiling |
|---|---|
| `three-numbers` | 12 − 3.5 + 1.25 = 9.75 |
| `shell` | 12 − 3.5 + 1.25 = 9.75 |
| `density` | 12 − 5 + 2.75 = 9.75 |

I see no new way to pass without an indispensable performance.

**Languages.** The changed German and English passages have the same meaning. The other English edits in 1a, 1b, 2a and 2b change wording only.

**Difficulty.** The task text is not among the changes. The scoring is slightly stricter or more lenient only in edge cases, so the comparison with the exams stands.

## 3. The rest of the earlier answer

I see no reason to doubt it. I rechecked the key numbers: λ = 1.206 µm, f = 248.7 THz, 8.55·10⁷ modes, L = 4.75 µm and 6 modes in that band. The earlier note that a cube never has a frequency with exactly one mode also holds. I could not check the MIT problems against their source, so the level comparison rests on the earlier reader's description of them.

## Findings

- **listed** · `same-density`, deviating result not caused by a slip · The criterion covers only "differs from that for the cube only because of a slip" (German: "nur wegen eines Rechenversehens") and no longer says what a result wrong for another reason earns. · Reason for the label: the general rule on held errors settles what rests on the error, and such a script stays at 9.75 or less.
- **listed** · `missing-factors`, both factors (still open) · "finds the factor $\tfrac18$ ($0.25$)" stands beside the general rule that a result without reasoning earns nothing. · Reason for the label: the task says that a result alone brings no points, so a careful grader gives nothing for a bare factor.
- **listed** · item 3a and `same-density` (still open) · One cuboid compared with a cube does not by itself show that "the size and the shape of a large oven do not matter". · Reason for the label: goal 3 supplies the general equilibrium argument, so learner and grader reach the intended answer.
- **note** · `same-density`, slip case · Full credit is given for "reading from it correctly whether it depends on $L$ and by comparing it correctly with the cube", without the stated conclusion on size and shape that a correct result is asked for. · Reason for the label: the sentence is clear enough to apply, and it affects at most a small part of 0.5 points.

The earlier notes refer to unchanged text and still stand.

Overall level: comparable
Verdict: confirmed
