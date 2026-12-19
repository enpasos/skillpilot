# Level comparison · Ähnliche Matrizen und jordansche Normalform

| | |
|---|---|
| Block | Ähnliche Matrizen und jordansche Normalform (`37a275b6-7e31-5396-9e53-fe45ab88edc7`) |
| Criterion | M9 criterion 3 · the level is right |
| contentSha256 | `sha256:37feed550547189eaa18725bf28496ffaebc163aa834263956ca7e5820c490d6` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-19 |
| Verdict | confirmed |
| Overall level | above |
| Method | One call without tools in a fresh session (Claude Code 2.1.332, `claude -p`, effort high). It gave the closing task with its model solution and scoring, the exam problems the course links, the exam format as the course pages state it (three one-hour exams at class times, no length stated for the final), and the texts of the published MIT 18.06 Spring 2010 exams with their solutions (extracted outside the repository), and asked for skills, demand, steps and workload per exam problem, findings labelled blocking, fix or note, an overall level and a verdict, naming exam problems by exam and number only and never quoting them. |

The reader's answers follow unedited.

## Answer

# Review of the closing task "Ähnliche Matrizen und jordansche Normalform"

I recomputed every number in the task, the model solution and the alternatives. This covers the eigenpairs of P and R, M and both products, det M, the W-transfer, T₁, T₂, the c-values, the ranks of K₁–K₃ and L_t, the chain and M_G for G, and both example matrices for the last item. All are correct, and the point values sum to 15.

## 1. Skills and mapping to the exams

The linked problem Final, Problem 8 is a conceptual problem on similarity and diagonalization. Part (a) proves that similar matrices share eigenvalues and uses this for decay of powers. Parts (b) and (c) test subspace requirements and a basis built from a diagonalizing S. It fits only the "transfer to a similar matrix" and "build matrices from S" skills. It does not cover constructing a connecting matrix or anything about Jordan form.

| Skill in the task | Exam problems that examine it |
|---|---|
| A. Construct M with M⁻¹PM = R via two diagonalizations, and verify it with a product | None directly. Nearest are Final 3(a) (connecting matrix from AV = B with an independence condition) and Final 4(b), Quiz 3 3(a)/(b) (eigenpairs of a 2×2 as a step). |
| B. Transfer eigenvalues and eigenvectors to W⁻¹PW without computing it | Final 8(a) (similar matrices share eigenvalues, used in a proof). Final 8(c) (matrices built from S). |
| C. Decide similarity: refute with an invariant, confirm via distinct eigenvalues, find the parameter values in a family | No exam problem. Used as a step in Quiz 2 3(d) (third eigenvalue from trace or determinant), Quiz 3 3(a), Final 4(b) and Final 5(c). Diagonalizability with reasons is in Quiz 3 1(c). |
| D. Jordan blocks from ranks of A − λI, including a parameter family | No exam problem. Steps appear as rank and nullspace work in Final 1(b)/(c) and Quiz 1 2(a), and as diagonalizability reasoning in Quiz 3 1(c). |
| E. Jordan chain for a 2×2 with a double eigenvalue, plus verifying GM = MJ | No exam problem. The nearest step is verifying a matrix equation in the style of Final 3(a). |
| F. Reverse question: build a matrix similar to a given Jordan block | Final 8(c) (constructing S·D·S⁻¹), Final 3(a) (A = BV⁻¹). |

No problem in the four exams asks for a Jordan form, a generalized eigenvector or a decision on similarity. Skills C, D and E are therefore judged by the level at which the exams use their steps.

## 2. Demand per skill

- **A.** This is transfer plus a reverse question. The learner must see that a connecting matrix is S_P·S_R⁻¹, with matched eigenvalue order. The exams use diagonalization only as a step, never to link two matrices. Final 3(a) asks for a connecting matrix only symbolically. Here it is done numerically, and a verification with no inverse is required.
- **B.** This is transfer with a short justification. Final 8(a) demands a proof that similar matrices share eigenvalues. The task asks for the eigenvector map W⁻¹x with a one-line justification, which is similar in type. It also needs W⁻¹, a 2×2 inverse.
- **C.** This is justification and reverse questions: refute with the determinant, confirm with distinct eigenvalues, solve a quadratic in c, and explain why equal eigenvalues alone would not suffice. The 2×2 trace and determinant work is routine. It is at exam step level (Quiz 2 3(d), Final 4(b)). The conceptual layer (converse of the invariants, the distinct-eigenvalue argument) goes beyond what any exam asks.
- **D.** The computation is routine. It consists of ranks of simple 3×3 matrices by row inspection and one rank with a parameter. It is easier than Final 1(b)/(c). The classification into blocks is new content, but for 3×3 a single rank decides it.
- **E.** This is a new construction: choose z, compute v = Nz, check Nv = 0, assemble M and verify the product, with the invertibility reasoned. It has no counterpart in the exams. The work volume is that of a medium exam part, and the idea is a transfer beyond the exam material.
- **F.** This is a reverse or synthesis question, comparable to Final 8(c). The route via trace, determinant and "not 7I" is short.

## 3. Steps and workload

My estimates are for a well-prepared student without a calculator, writing the German justifications.

| Part | Content | Estimated time |
|---|---|---|
| 1 | Eigenpairs of P and R (about 4 min), M and its checks (about 6 min), W-transfer (about 3 min), T₁/T₂ (about 3 min), C_c and the reason (about 4 min) | about 20 min |
| 2 | Three Jordan structures (about 5 min), L_t (about 3 min), G with chain, M and check (about 8 min), constructed example (about 3 min) | about 19 min |

The total is about 40–45 minutes, with around 25 distinct steps for 15 points.

- **Quizzes, pro rata.** A quiz allots 0.6 min per point (100 points in 60 minutes), so 15 points would be about 9 minutes. The task asks for roughly four to five times that.
- **Final exam, by points and content.** The final's problems carry 11–12 points and have 3–4 sub-asks. The task has about 12 sub-asks for 15 points, so it is about three times as dense per point.

The load is clearly heavy. Whether it is unfair depends on the learner's time, which is not stated.

## 4. Judgement per skill

| Skill | Judgement | Why |
|---|---|---|
| A. Connecting matrix | Above | No exam requires this construction. It combines two diagonalizations, an inverse and a product check. |
| B. Transfer | Comparable | It matches Final 8(a) in type, with a concrete vector computation added. It is slightly more computational and slightly less general. |
| C. Decide similarity and parameter family | Above | The exam steps are routine. The reverse question and the argument that distinct eigenvalues are enough go beyond them. |
| D. Jordan blocks from ranks | Comparable (computation) | The computation is at or below exam routine. It carries new content that no exam tests, and the weight in points is high (see findings). |
| E. Chain and verification | Above | It is new content with a multi-step construction and verification. The exams contain no similar item. |
| F. Reverse construction | Comparable | It is at the level of Final 8(c). |

No skill is below the exam level. The overall demand is above the exams, mainly through A, C and E, and through the workload.

## Findings

- **note** · general · No problem in Quiz 1–3 or the Final examines Jordan form, generalized eigenvectors or deciding similarity of two given matrices. The linked Final 8 covers only the similarity and diagonalization side. These skills are therefore judged by step level, and the course's link list should say that Jordan form has no exam counterpart.
- **fix** · general · The task states no time budget, but it is about 40–45 minutes of work with about 12 sub-asks for 15 points. That is far above the quiz rate of 9 minutes for 15 points and about three times the Final's density per point. Fairness cannot be judged without a stated time. Either state the time or trim some of the routine sub-asks.
- **fix** · general · The pass mark of 12/15 lets a learner omit whole clusters and still pass. Skipping the W-transfer (sim-values, sim-vectors), the similarity decisions (sim-refuse, sim-accept, sim-values-c, sim-reason-c) and jor-similar costs only 2.5 points. The task's own goal names the transfer and the decisions as skills, so these could be left unproven. Make some of these items mandatory, or raise their weights.
- **note** · jor-blocks · It is worth 3.5 points for three quick ranks of 3×3 matrices that are visible by inspection. This outweighs the chain construction relative to its difficulty. Part of the weight could move to the parameter family or to a rank argument on a case needing more than inspection.
- **fix** · sim-values / sim-vectors · The rubric says an answer derived from a computed W⁻¹PW "does not prove the required performance on its own", but gives no score. It is unclear whether this means zero or partial credit, and whether the correct values with a computed matrix are accepted. State the outcome explicitly.
- **note** · general · The justification demand is concrete ("anhand der konkreten Vektoren…"). Unlike Final 8(a) and (b), no general proof of an invariance property is asked. The proof demand is slightly below the exam's, though other parts compensate. A one-line general proof for the eigenvalues or the determinant of similar matrices could be added if the workload allows.
- **note** · general · The task text repeats generic wording about "Einheiten-, Rundungs-" errors. Neither units nor rounding occur in this task, so the sentence can be dropped or adapted.

Overall level: above

Verdict: confirmed
