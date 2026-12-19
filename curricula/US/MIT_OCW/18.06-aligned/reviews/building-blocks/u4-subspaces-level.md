# Level comparison · Unterräume und der Spaltenraum

| | |
|---|---|
| Block | Unterräume und der Spaltenraum (`93c6400b-bb83-5885-b7cb-648f5ca0e365`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:9898e5f4662cdc7cfb4db36eb0f905a4cc9b3212e1daacecafcc65f11067deac` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | comparable |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

No exam problem is linked to this block. I checked all four exams for the skills the task examines.

| Skill in the task | Exam problems that examine it |
|---|---|
| A. Test sets in R³ against the subspace conditions: prove one, refute three with a sum, a multiple or the zero vector, and decide a parameter question | Final, Problem 8(b) examines the proof of closure under combinations, for a set of matrices instead of vectors. No exam problem examines refuting a non-subspace or a parameter question. |
| B. Intersection and union of subspaces: a general proof for intersections, a concrete intersection of two planes, a union counterexample, and constructing a vector or line with a prescribed union or intersection | None. Subspace facts appear only as steps. Quiz 2, Problem 1(b) uses the nullspace as a plane perpendicular to a vector. Final, Problem 5(c) uses a plane as the set of eigenvectors. Quiz 1, Problem 2(a) describes a nullspace as a plane. |
| C. Column space: its ambient space, why every Ax lies in it, finding the parameter that makes a column dependent, describing the space, constructing a matrix for a given plane or line | Quiz 1, Problem 2(b) describes the column space of a given matrix. Quiz 1, Problem 3(b) describes the column space of a full-rank matrix. Quiz 1, Problem 4(a) and 4(b) decide whether a vector lies in the column space. Quiz 2, Problem 1(b) gives the column space of a projection matrix. Final, Problem 3(b) describes a column space in terms of given vectors. |

## 2. Demand

**A. Subspace test.**
- The task asks for routine closure checks, but also for transfer to three different failure modes: the missing zero vector, a sum that leaves the set, and a multiple that leaves it.
- It also asks a reverse question: for which k is the set a subspace. That needs the zero test plus a proof for the surviving case.
- Final, Problem 8(b) is a general closure proof in a more abstract setting, but it asks for no refutation and no reverse step.
- In the task, the proof in (a) is a concrete one-equation check and so is easier than the abstract proof in Final, Problem 8(b). The refutations and the k-question add demand that no exam problem has.

**B. Intersection and union.** The task asks for four kinds of demand:
- a general proof for arbitrary S and T;
- a routine computation (adding two plane equations);
- a union counterexample with concrete vectors;
- two reverse or constructive questions, which require seeing that u must lie in P and that the line must leave P.

The exams never ask a learner to prove or construct anything of this kind. This is more than the exams use at that level.

**C. Column space.**
- The computation is lighter than in Quiz 1, Problem 2(b) and Quiz 1, Problem 4(b). Those need elimination, pivot columns or an augmented system, while the task needs one substitution to find q.
- The task is heavier in transfer and reverse demand. It asks for a matrix with a prescribed column space, with a two-sided justification of equality, and for a 2×2 matrix with a prescribed line as column space. Quiz 1, Problem 2(b) and Final, Problem 3(b) ask only for a description.

## 3. Steps and workload

I estimate the time for a well-prepared student, with Quiz 1 as the pro rata yardstick (15 points ≈ 9 minutes).

| Part | Steps | Estimated time |
|---|---|---|
| Task 1 | about 8 | 10–11 min |
| Task 2 | about 8 | 9–10 min |
| Task 3 | about 8 | 9–10 min |
| Total | about 24, including 3 general proofs | about 28–32 min |

- Pro rata, the 15 points correspond to about 9 minutes in a quiz.
- The task takes about three times that, because the points are spread over many cheap steps: 0.25 to 0.5 points each, with several proofs.
- For comparison, Quiz 1, Problem 2(b) gives 10 points for one elimination plus a description, about 6 minutes.
- For the final exam I compare by points and content only. Final, Problem 8 (11 points) holds a subspace proof, a similarity argument and two bases. The task has more distinct deliverables than that.
- A single block closing task of about 30 minutes is plausible. It is heavy if the learner has much less time.
- The pass mark of 12/15 makes the load stricter. Losing the whole of `column-construct` (3.5 points) alone fails the task.

## 4. Judgement

- **A. Subspace test:** comparable. The proof is easier than the abstract proof in Final, Problem 8(b), but the refutations and the k-question add transfer and reverse demand.
- **B. Intersection and union:** above the exam level. No exam problem examines it directly, and the exams use subspace facts only as steps. The general proof, the two constructions and the union argument ask for more than that.
- **C. Column space:** comparable. The computation is below Quiz 1, Problem 2(b) and Quiz 1, Problem 4(b), but the constructions and their justification are above.

The overall level is comparable. No skill is clearly below the exam level. The workload is on the high side but is a closing task for one block, not a one-hour exam.

## Findings
- **fix** · Task 2 (Teilaufgabe 2) · The last sentence asks for a line whose intersection with P is "Z". Z is never defined in the task text (the zero subspace), and the rubric's `subspace-zero` depends on the learner knowing it. Define it, or write "nur der Nullvektor".
- **note** · general (workload) · About 30 minutes of work for 15 points, roughly three times the pro rata 9 minutes of a quiz. Together with the 12/15 pass mark (losing `column-construct` alone fails), the task is demanding if the learner has well under 30 minutes. Consider trimming steps or lowering the pass mark.
- **note** · Task 1 (task item 1) · The hint "Auch ein fehlender Nullvektor widerlegt die Unterraumeigenschaft" gives away the method for (b) and for the k-question. Removing it, or moving it to a card, would raise the transfer demand to the level of the exams, which give no such hints.
- **note** · `column-construct` · 3.5 points for a short step. The reachability argument (2.25 points) accepts "two non-collinear directions in the plane", which relies on the fact that two non-parallel vectors in a plane through 0 span it. Asking for an explicit parametrisation, such as solving z = x + 2y, would make the justification checkable and independent of dimension theory.
- **note** · Task 3 (task item 3) · The text refers to "Teilaufgabe 2" for the plane P, but the items are labelled Aufgabe 2. Use the same wording throughout.
- **note** · general (rubric boilerplate) · The small-error rule lists "Einheiten-, Rundungs-" errors, which cannot occur in this task. Dropping them would shorten the rule.

Overall level: comparable

Verdict: confirmed
