# Level comparison · Markov-Matrizen und stationäre Verteilungen

| | |
|---|---|
| Block | Markov-Matrizen und stationäre Verteilungen (`aac58c3a-f1f2-5bbd-85c9-2651a368b2ac`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:973375408d0298a90ac7c68a293494013d9c6a282f9e81e93d107a35cecd2b12` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

## 1. Skills

Each skill is mapped to the exam problems that examine it or use it as a step.

| # | Skill in the closing task | Exam problems |
|---|---|---|
| S1 | Recognise a Markov matrix (nonnegative entries, column sums 1) | No problem examines it. Final, Problem 4(a) builds such a matrix with columns summing to 1. |
| S2 | Show without a determinant that 1 is an eigenvalue (dependent rows of M−I); find a 3×3 eigenvector by elimination | Quiz 2, Problem 3(a) (alternative solution via row sums) and 3(c). Quiz 1, Problem 2(a) and Final, Problem 1(c) for the elimination step. Final, Problem 4(a) for the eigenvector at λ=1. |
| S3 | Prove that every real eigenvalue has |λ|≤1, and show the bound is attained | No problem examines it. The nearest are the short proofs in Quiz 3, Problems 1(a), 1(c), 2(a), 2(b), and in Final, Problems 8(a) and 8(b). |
| S4 | Conservation of the component sum: why an eigenvector with nonzero sum forces λ=1 | Nothing directly. The nearest are the "entries add up to zero" eigenvector facts in Quiz 2, Problem 3(a), 3(c) and 3(d). |
| S5 | Second eigenvalue via the trace, and an eigenvector without the characteristic equation | Quiz 2, Problems 1(c) and 3(d). Quiz 3, Problem 1(d). |
| S6 | Model a two-state chain with a column-stochastic matrix | Final, Problem 4(a). |
| S7 | Steady state from the balance of inflow and outflow plus conservation of the total | Final, Problem 4(a), where it appears as the λ=1 eigenvector and the limit. |
| S8 | Closed formula for u_k from the initial vector (steady part + deviation × (3/5)^k) | Final, Problem 4(b) and Quiz 3, Problems 3(a)–(b). Both expand the initial vector in eigenvectors, but for differential equations. Final, Problem 4(a) asks only for the limit. |
| S9 | Reverse questions: the (3,3,1) argument (S4) and finding a rate from a prescribed steady state | Quiz 1, Problem 1; Final, Problems 2(c), 3 and 4(c). |

The link to Final, Problem 4(a) is correct, but it covers only S1/S6/S7. S2, S5, S8 and S9 are examined elsewhere, and S3 and S4 not at all.

## 2. Demand

- **S1:** Routine. Final 4(a) uses it only as a construction step.
- **S2:** Routine plus a small transfer. The "dependent rows" argument is the row-sum idea of Quiz 2, Problem 3. The elimination with fractions on a 3×3 is as hard as Quiz 1, Problem 2(a) or Final, Problem 1(c), a little more tedious.
- **S3:** Justification and proof, with a non-obvious idea (maximum component of a transposed eigenvector, or an ℓ1-norm estimate). The exam proofs are one-liners that apply a known test. Nothing in the exams asks for a multi-step inequality proof. The bound is also restricted to real eigenvalues, whereas the exams use complex eigenvalues (Quiz 3, Problem 3; Final, Problem 5(b)). The sharpness part is trivial once the eigenvector is known.
- **S4:** Short justification, comparable to the reasoning in Quiz 2, Problem 3(d). It is taken as a reverse/negative question ("can it ever be?").
- **S5:** Routine with a trick, the same trace trick as Quiz 2, Problem 3(d) and Quiz 3, Problem 1(d). The task adds "no characteristic equation", which matches the exam practice.
- **S6:** Routine, equal to Final, Problem 4(a).
- **S7:** Routine computation (h=3b, h+b=1200) plus a verbal justification of balance and conservation. It is slightly more explanatory than Final 4(a), whose solution just gives the eigenvector.
- **S8:** Transfer. The learner must see that the initial deviation is a pure mode and find its factor 3/5. The structure is the same as Final 4(b) and Quiz 3, Problem 3(b), with real eigenvalues, which is easier than the complex case in Quiz 3. It goes beyond Final 4(a), which stops at the limit. A correct general formula is needed, and I verified the model solution: k=0 gives (300,900), k=1 gives (540,660), k=3 gives (3852/5, 2148/5).
- **S9:** The (3,3,1) question is a real justification. The rate question is one linear equation, h/10 = f·b with h=4b, so f=2/5. That is easier than the reverse questions in Final, Problems 2(c) and 4(c), which need a projection or eigenvector idea.

## 3. Steps and workload

I counted about 40 solution steps and estimate 30–40 minutes for a well-prepared student.

| Part | Steps | Minutes |
|---|---|---|
| Item 1: three matrix checks, eigenvalue 1, eigenvector, bound proof, sharpness, (3,3,1), second eigenvalue of R | about 22 | 18–22 |
| Item 2: matrix, balance, justifications, u_k, initial vector's role, f | about 18 | 12–16 |

Comparison with the exams:

- **Quizzes, pro rata.** 12 points is about 7 minutes at 100 points per hour, so the task is roughly 4–5 times heavier. Its points are on its own scale, but the content is about the size of one quiz hour: the pieces correspond to roughly 100 exam points.
- **Final, by content.** One problem of 11 points holds 3–4 sub-questions. Final 4 contains the Markov step, the eigenvector expansion for u(t) and the straight-line question. The closing task asks for about twice that content (two final-sized problems plus an extra proof) for 12 points.

The workload is heavy but not clearly unfair. The learner's available time is not stated, and the pass mark of 10/12 makes S3, S7 and S8 mandatory.

## 4. Judgement

| Skill | Judgement | Why |
|---|---|---|
| S1 | comparable | Trivial, and it carries only 0.5 points. |
| S2 | comparable | The same elimination and row-sum ideas as in the exams. |
| S3 | **above** | No exam analogue. It is a genuine multi-step proof, mandatory through the pass mark. |
| S4 | comparable | Short justification, like Quiz 2, Problem 3(d). |
| S5 | comparable | The same trace trick as Quiz 2, Problem 3(d). |
| S6 | comparable | Same as Final 4(a). |
| S7 | comparable | Same content as Final 4(a), with more verbal justification. |
| S8 | comparable to above | Same method as Final 4(b) and Quiz 3, Problem 3(b), but real eigenvalues and an explicit formula for every k. It goes beyond Final 4(a). |
| S9 | comparable for (3,3,1), below for f | The (3,3,1) question needs real reasoning. The rate question is one routine equation. |

No skill is clearly below the exam level.

## Findings

- **note** · general · The workload is high: about 30–40 minutes, 4–5 times the quiz pro rata for 12 points. It is not clearly unfair because the learner's time is unknown. State a recommended working time or consider trimming routine sub-questions, for example the three matrix checks or the f question.
- **note** · task item 1, bound |λ|≤1 · This proof has no exam analogue, and the pass mark makes it effectively mandatory. The level is above the exams. Make sure the course teaches the max-component or ℓ1 argument. The restriction to real eigenvalues is also easier than the exams' complex cases, so asking for complex λ would raise demand.
- **fix** · markov-size · The 2.75 points are not split between the bound proof and the sharpness witness. The sharpness witness is just the eigenvector already credited in markov-vector. It is unclear how much a correct bound proof without the sharpness remark earns. Give explicit sub-points and avoid double credit for the same vector.
- **fix** · markov-one · A verified eigenvector counts as proof that 1 is an eigenvalue. A learner can therefore earn the 0.75 points by plain elimination and skip the column-sum structure, although the task says "ohne Determinantenrechnung" to test that insight. Require at least one sentence on why column sums 1 force the eigenvalue.
- **fix** · task item 1, Markov definition · The column convention (nonnegative entries, column sums 1) is not stated in the task. The decision for Q, whose rows sum to 1, depends on it. A learner with the row-stochastic convention from probability would judge differently. State the course definition or the convention.
- **note** · chain-balance · 2.5 points go to a two-line computation (h=3b, h+b=1200), which is out of proportion to its demand. It is also unclear whether solving (A−I)x=0 without any flow interpretation drops to 0.25, as the wording suggests. Consider shifting weight to chain-uk or to the justification criteria.
- **note** · task item 2, rate f question · It is a single linear equation and below the exams' reverse questions (Final, Problems 2(c), 4(c)). To raise demand, ask for the rate so that the deviation decays with a given factor, or for the initial vector that gives a pure mode.
- **note** · general, course links · The block links only Final, Problem 4(a). Add Final, Problem 4(b) and Quiz 3, Problem 3 for the eigenvector expansion (S8), Quiz 2, Problems 1(c) and 3(d) for the trace trick (S5), and Final, Problem 8(a) for powers and |λ|<1.

Overall level: above

Verdict: confirmed
