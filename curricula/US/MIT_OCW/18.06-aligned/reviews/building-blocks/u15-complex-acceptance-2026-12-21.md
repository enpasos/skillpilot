# Acceptance · Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen

| | |
|---|---|
| Block | Komplexe Zahlen, komplexe Vektoren und hermitesche Matrizen (`864ba1c6-4412-5295-a85c-6e57f4e05006`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:aecf107d3cc7e32dadb061e5208b4475fd208477018b6bd86936e4e365ffef3e` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u15-complex-path-2026-12-21.md` `sha256:fa6a0480964e861b66d95fa1ab5ef11859d36a661f6bd160f4b3d666b9b1511f`, `u15-complex-level-2026-12-21.md` `sha256:a789edb4e2e7d2bf9563007214f5e22046f9b430880e7dbe86d061ffa107613a`, `u15-complex-chat-manual.json` `sha256:95d623936abb56e7875c25aee9d7ec2db507c66dc9cfa5a34d349a588cea2bb6`, `u15-complex-chat-autopilot.json` `sha256:b54f008ea55d9a950badbdd347b939d096da819ad41c0af32ebc52ff9d354284` |

The reader’s answers follow unedited.

## Answer

## 1. One idea

The block teaches one idea coherently. The big question is how to measure lengths and right angles when entries are complex.

- **Goal 1 → goal 2:** Goal 1 supplies $z\bar z=|z|^2$. Goal 2 turns it into $\mathbf z^{\mathrm H}\mathbf z$, orthogonality and unitary matrices.
- **Goal 2 → goal 3:** Goal 3 reuses the conjugate transpose for hermitian proofs and for $A=U\Lambda U^{\mathrm H}$.
- **Prior knowledge:** Each teaching step uses only earlier goals or the secured prior knowledge. I recomputed every worked example in all three goals and found no error.
- **Closing task:** I recomputed every model-solution value. $|z_1|=\sqrt{29}$, $z_1/z_2=(-1-17i)/10$ and the eigenvalues $3\pm2i$ are right. So are $z_0=\sqrt3+i$ and the six roots, $\|\mathbf x\|=4$ and $\|\mathbf y\|=\sqrt{11}$, $\mathbf x^{\mathrm H}\mathbf y=0$ and $c=5i$. The same holds for $\mathbf f=(1+2i,1)$, $d=-6+3i$, $\mathbf s=(6-i,5-6i)$, $p,q,r$ and $G$.
- **Weights:** The weights sum to 20.

Two small teaching gaps remain, both flagged by the path reader (listed under item 6):
- $n=6$ is never worked. The learner must use $n=3$, factorisation or the power test.
- The "no further solutions" step is stated ("hat die $n$ Lösungen") but never argued.

Both are bridgeable. Both chat learners bridged them.

## 2. Both editions

- I spot-checked the English edition against the German. Examples, closing task, model solution, scoring weights, caps, five performances and four cards agree.
- Call 3 lists no divergences.
- The only wording difference is the Part III heading, which reads "Eigenvalues at work…" in English. It is not learning or grading content.
- Nothing is unresolved.

## 3. Closing task

The ceilings match the step language and the central report. "Rest" below means the other steps scored in full.

| Performance | Counterexample script | Max points | Valid other method | Small slip |
|---|---|---|---|---|
| `roots-of-z6-as-family` (`cn-roots-why`) | Bare six roots plus a checked $z_0$ only; every other step full (16.5). The step is capped at 0.25. | 16.75 | $(z^3)^2=-64$ with $z^3=\pm8i$ and the cube roots of unity, or the angle condition: 3.5, total 20 | Sign slip in $w^2$ costs 0.5 in the derivation part: step 3.0, total 19.5. No cap. |
| `complex-inner-products` (`cv-orth`, `cv-backward`) | Bare "orthogonal", bare $c=5i$, correct lengths. The shared cap gives 0.25 for both steps. | 16.75 | Reverse order $(1-3i)(2+i)+(1+i)c=0$: full | $(1-i)(1+2i)$ miscomputed: `cv-orth` 1.5, total 19.5 |
| `complex-eigenvectors` (`cv-eigen`) | Bare vectors without setup or probe. Capped at 0.25. | 16.75 | $(5,1-2i)$ from row 1 with a probe, or starting at $3-2i$: 3.5 | Sign slip in $R-\lambda I$ costs 0.5: 3.0, total 19.5 |
| `unitary-inverse-applied` (`un-inverse`) | Bare $V^{-1}$, $\mathbf s$ and probe, with no unitarity reason. Capped at 0.25. `un-backward` stays 0.25. | 16.75 | $s_k=\mathbf u_k^{\mathrm H}\mathbf b$ with $V^{\mathrm H}$ written out: full | Unconjugated $(2,2)$ entry: entries 0, own-matrix components credited, failed probe −0.5. Total about 19.0–19.5. |
| `hermitian-proofs` (`he-orth`) | Citation and example only: 16.25 + 0.25 = 16.5. One full proof and one missing: capped at 0.5, which gives 16.75. | 16.75 (declared; the bound is reached by the one-proof-missing script) | Quotient route $\mathbf a^{\mathrm H}K\mathbf a/\mathbf a^{\mathrm H}\mathbf a$ plus the orthogonality proof: 3.75 | $K^{\mathrm T}$ written for $K^{\mathrm H}$: −0.5, total 19.5 |

Every ceiling is below 17. All five performances can be bypassed only at a cost, except in the ambiguities listed below.

- **No cap on slips:** Slips cost at most 0.5 and trigger no cap.
- **Bypasses and ambiguities:**
  - **`cn-roots-why`:** A verified bare list plus the degree bound is mathematically a correct method. The rubric text allows either the 0.25 cap or 3.5.
  - **`un-inverse`:** The cap says "allein durch Elimination oder Determinanten". A script that names unitarity but computes by adjugate is not clearly capped.
  - **`cv-eigen`:** "Ohne zweite Elimination" is only worth 0.5.
- **Non-indispensable abilities:** A script can drop `he-build`, `he-define`, `cn-divide` and `un-backward` and still score 18.0, so $A=U\Lambda U^{\mathrm H}$ and complex division are not enforced. The declared performances are consistent, so I treat this as a design choice.

## 4. Level

- **Reading:** The level reader's verdict is "comparable". It rates S2 (the roots proof) above the exams and S6 (the hermitian proofs) at or above. Nothing is below.
- **Evidence limits:** Only the complex-eigenpair part has a direct exam match. The rest rests on inferred real-case analogues. I cannot verify the unlinked exam-problem mappings from the supplied materials.
- **Workload:** About 55–95 minutes, with no time limit.
- **Verdict:** I accept "comparable or above".

## 5. Chat path

**Manual mode**

- **Entry:** Goal 1 starts from a plain request to continue.
- **Instruction:** Goals 1–3 are each mastered after learner work. Mastery is saved by the coach.
- **Pause and resumption:** The pause is clean. On resumption the state is kept (two goals mastered, goal 3 open) and the cards are released in order.
- **Assessment:** Hand-in is single, with no hints before it. The planned slip ($\|\mathbf x\|^2=15$) was caught and cost 0.25.
- **Feedback:** My independent total is 19.25–19.75. The receipt shows 19.75, and it passes either way. The coach did not remark on a garbled, abandoned fragment in the $z_0^6$ verification.
- **Next step:** The learner's side question was answered correctly. The area was chosen in chat and the next goal set.

**AutoPilot mode**

- **Backend:** The backend chose the goals.
- **Coach:** The coach added a stricter third round for goal 1, covering $z^n=c$, powers of $i$ and information loss.
- **Pause and resumption:** State is kept.
- **Assessment:** The closing task was solved correctly at 20/20, and I verified the work.
- **Next step:** The follow-up goal was chosen as in manual mode.

There is no recorded failure and no recorded finding in either mode.

## 6. Fix items

The readings carry no blocking or fix item. The follow-up leaves the listed items unchanged without giving a reason. The current content therefore resolves none of them, and none is declined with a stated reason. I judge each myself, and none keeps the block from M9.

- **Listed (path call 2):**
  - **`cn-roots-why`, bare verified list:** The ceiling holds under the stated cap, and the lenient reading is also a correct method.
  - **`he-orth`, partial 0.5:** The bound is safe, and 16.75 is reached by the one-proof-missing script.
  - **`cv-eigen`, own eigenvalues:** It needs two independent errors to exploit.
  - **`un-inverse`, "allein":** The result is the same $V^{\mathrm H}$ and the task's ban is enforceable.
  - **0.25-point steps:** Only a contrived boundary script is affected.
- **Listed (level reading):**
  - **"Begründe… konkreten Daten":** The rubric requires general proofs.
  - **Either eigenvalue first:** It harms nobody.
- **Notes from the readings:**
  - **Exam evidence:** The level evidence is inferred.
  - **Point distribution:** Several skills are not enforced for passing.
  - **Missing cards:** No card covers the conjugation shortcut or the family $z_0w^k$.
  - **Release data:** Part B gives no release data for the cards. The chat shows that all four cards were released in order (2+1+1).
  - **Workload:** It sits at the upper end.
  - **Follow-through on $d$:** The follow-through on a wrong $d$ is lenient.
  - **n = 6:** The $n=6$ gap is bridgeable.
- **Editions:** The only call-3 difference is the heading.

## Remarks

- **note** · general · `cn-roots-why`: a bare list of six checked roots plus "degree six" could earn 3.5 or the 0.25 cap, depending on whether guess-and-check counts as "gleichwertige Herleitung". The ceiling holds under the stricter reading and the lenient reading is a correct method, so this does not break criterion 2.
- **note** · `he-orth` · The declared 0.5 and 16.75 are exact only for a script with one proof missing. A script with both missing earns 0.25 and reaches 16.5. The bound is safe and stays below 17.
- **note** · `cv-eigen` · "Gewertet mit den selbst angegebenen Eigenwerten" could credit a vector for a non-eigenvalue after a determinant slip. Exploiting this needs a second independent error, and the cap and probe requirement limit it.
- **note** · `un-inverse` · The cap says "allein durch Elimination oder Determinanten". A script that mentions unitarity but computes by adjugate is not clearly caught, although the task expressly bans determinants. The entries equal $V^{\mathrm H}$ either way.
- **note** · `cn-divide`, `cn-quadratic`, `un-backward`, `he-define` · The 0.25-point steps list several deliverables with no split. A boundary script scores 16.75 or 17.0 depending on reading, which is only a contrived case.
- **note** · general · A script can drop `he-build`, `he-define`, `cn-divide` and `un-backward` and still pass at 18.0. The closing task therefore does not enforce $A=U\Lambda U^{\mathrm H}$ or complex division, although both are in the goal statements.
- **note** · general · Cards: all four are correct, and the chats released them in order (2+1+1). The cards do not cover the conjugation shortcut or the family $z_0w^k$.
- **note** · Mit komplexen Zahlen rechnen · The $n=6$ case is never worked, and "no further solutions" is stated but not argued. The closing task needs both, and the exclusion gates a pass through the cap. Both learners bridged them, so this is not blocking.
- **note** · chat phase instruction (manual) · Goal 1 was mastered after two rounds without the family $z_0w^k$, the "no others" argument, powers of $i$ or conjugate equations. The AutoPilot coach added exactly these. In manual mode the learner met the family only through the closing-task text. The goal's "can" sentence does not include $z^n=c$, so the mastery judgement is defensible.
- **note** · chat phase feedback (manual) · The 19.75 receipt is consistent with the rubric. The coach did not comment on a garbled, abandoned fragment in the $z_0^6$ check, so my independent range is 19.25–19.75. The result is a pass in every case.
- **note** · chat phases (both) · Cards were rated "known" by the test program, and the host acceptance on claude.ai is untested. The card interface is therefore unobserved.
- **note** · general · The level evidence for the complex inner product, unitary matrices and hermitian proofs rests on real-case analogues. I cannot verify the unlinked exam mappings from the materials. The workload is at the upper end, but no time limit is set. I accept "comparable or above".
- **note** · closing task item 3 · "Begründe… anhand der konkreten Daten" sits next to a requirement for general proofs. The rubric and "ohne Eigenwerte zu berechnen" make the general proof clear.
- **note** · `cv-eigen` · The task fixes the eigenvalue with positive imaginary part first, but the rubric credits either start. The outcomes are the same.
- **note** · English edition, Part III heading · The English "Eigenvalues at work, the SVD and changes of basis" differs from the German heading. It is not learning or grading content.

Verdict: approved

