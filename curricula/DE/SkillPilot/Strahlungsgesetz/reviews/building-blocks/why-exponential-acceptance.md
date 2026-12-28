# Acceptance · Warum exponentiell?

| | |
|---|---|
| Block | Warum exponentiell? (`40d08abe-e486-5b74-a4fa-b62bbe7a70fe`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:b6db20223a86188eb80d2186c86e906fe3676f1c7d99d3a9782e6ddda4cf7b0d` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `why-exponential-path.md` `sha256:587b9ed1202938a376d4000df1840a9c8a32d20e1b7af49dc7cde27d2e47c747`, `why-exponential-level.md` `sha256:052cecd1da19cdee8bcafea61749413eb996ceef40fd78afe5b182d2a3861d23`, `why-exponential-chat-manual.json` `sha256:b3bb588244962b3ad4b78988de9fc717f546ca08ce620ad1a632d8d75c48ae3a`, `why-exponential-chat-autopilot.json` `sha256:eb527f2ef65d0d06b340ada38a4f737024359b04b0abde87ab7589af6b009d8a` |

The reader’s answer follows unedited.

# Independent M9 review: "Warum exponentiell? / Why exponential?"

## 1. One idea

Yes. The block teaches one chain:

1. Count the reservoir's ways, so that P₂/P₁ = Ω₂/Ω₁.
2. Givers and takers show that a large reservoir keeps almost the same fraction at every step.
3. Equal factors for equal steps give w(a+b) = w(a)·w(b), and hence the exponential function.

Each step uses only what came before, the two prior goals and school mathematics (binomial coefficient, logarithm, roots). The link to temperature is openly deferred. No closing item needs it.

The big question leaves out "for a large reservoir", although goals 1 and 2 show that a small reservoir behaves differently. The lesson itself makes the condition clear.

## 2. Both editions

They are correct and equivalent. I compared the goal texts, prior goals, task, model solution, scoring steps and cards, and recomputed the numbers. Call 3 lists no divergence, and I found none.

## 3. Closing task

The step points add to 12. All four ceilings (9.75) and partial-point values (0.25, 1, 0.25, 1.5) are exact and attainable. All ceilings are below the pass mark of 10.

In each omission script below, everything not mentioned is correct.

| Performance | Script without the core | Score by step | Total |
|---|---|---|---|
| `count-the-reservoir` | 1a gives bare 0.60 and 0.30. 1b says every atomic state counts equally and the reservoir makes the difference. | `equal-likelihood` 0, `no-preference` 0.25 | 9.75 |
| `givers-and-takers` | 1c divides 28/56, 8/28 and 1/8. 2a treats one reservoir atom as a two-state system, p/(1−p) = ¼. 2b is done. 1d is argued in words. | `givers-takers` 0, `excited-share` 0.5, `top-state` 0.5 | 9.75 |
| `same-fraction` | 1d handles the small reservoir, then says only that the large one is so big that one portion hardly matters. | `small-reservoir` 0.25, `size-of-reservoir` 0 | 9.75 |
| `product-rule` | 3b justifies 0.8ⁿ for whole steps and then asserts "likewise for fractions, so 0.8^(E/zJ)". | `product-check`, `beta-value`, `reject-line` 1.5; `every-energy` 0 | 9.75 |

In the last row, one could try to read this as "only one statement missing" (−0.25). The zero clause for "only whole steps justified" takes precedence, so it scores 0.

| Performance | Valid other method | Score | Small slip | Score |
|---|---|---|---|---|
| Counting | Ratios 1 : ½ : 1/7 : 1/56 from the step fractions, then normalised | 12 | Sum 95 instead of 93 (`equal-likelihood` −0.5) | 11.5 |
| Givers and takers | Arrow balance 56·3 = 28·6, 28·2 = 8·7, 8·1 = 1·8 | 12 | Third fraction 1/9 (`givers-takers` −0.5) | 11.5 |
| Same fraction | Compare m/(N−m+1) with (m−1)/(N−m+2) for large m and N−m | 12 | Takers written 6, 7, 9 (`small-reservoir` at most −0.25) | at least 11.75 |
| Product rule | w′(E) = w′(0)·w(E) | 12 | 0.512/0.640 = 0.82, then carried through (`product-check` −0.5) | 11.5 |

- **Required methods:** 1c expressly requires givers and takers, and dividing the counts is excluded. 3b requires a derivation. 2a and 2b require no particular method, so solving them another way is legitimate.
- **Consistent wrong counting:** Takers counted before the step (3/5, 2/6, 1/7) is a maintained error, not a slip. It scores 9.75, which I consider right.
- **One shortcut the step does not settle:** "ln w is additive, hence proportional to E" skips both whole steps and fractions. One grader may accept it as another way, another may call it assumed.
- **Light parts of goals:** Leaving out β (11.5) or the 1b explanation (11.75) still passes. Both are asked and scored, and neither is the core of a declared performance.

The task proves the ability.

## 4. Level

Comparable. I rely on the level reading for the exam content, since the exams are only linked. It finds no direct MIT item for the block's main skills.

- Counting, givers and takers, the large-reservoir explanation and the refutation are judged comparable. Some of these rest on indirect comparators such as 2013 Final, Problem 1 and 2004 Exam 3, Problem 2.
- Deriving the exponential form is above the exams, which take it as given.
- 2b alone is below, but it is a reused prerequisite step.

Transfer is limited, because several items stay close to the lesson's own arguments.

## 5. Chat path

Both modes are complete, and I find no phase failure.

| Phase | AutoPilot off | AutoPilot on |
|---|---|---|
| Entry | Goal 1 started on a plain request, with a question before any solution. | The backend chose goal 1; same quality. |
| Instruction | Fresh cases (6 atoms, 9000 atoms, w(ε) = ⅓). Mastery came after the learner's own work. | Mastery came after the learner's own work, but several prompts reuse the goal card's printed examples. |
| Pause and resumption | Two goals kept; goal 3 started in a new session. | Stopped at goal 3 and resumed there. |
| Assessment | Full task, no help, no verdict before hand-in. | The same. I read the presented text against the task and it is complete, despite the recorded coverage of 0.941. |
| Feedback | My score is 11.5, matching the coach. | My score is 12, matching the coach. |
| Next step | The learner chose and a goal started, but the coach's reason was false. | The learner chose the area, the backend the goal. |

**Planned slip (manual).** β was given as 0.232 instead of 0.223 per zJ. Taking the whole 0.5-point step is within the stated cap, and the follow-on work in 3b kept its points.

**Weak spots in the dialogue:**
- **Manual, turn 2:** The coach answered "Alles richtig" although the learner gave the reservoir being "larger" as one cause of the higher ratio. Size at fixed energy would lower it. The counting was right, and turn 6 later ties the ratio to the filling.
- **Goal 3, both modes:** The learner never argued the general-energy case themself. In the manual chat a conjecture was confirmed with no word on uniqueness. In the AutoPilot chat the coach supplied the monotonicity argument. The learner did show the product rule with its reason, whole and half steps, and β. The goal card holds the rest, and both learners then solved 3b.
- **Manual, turn 14:** The coach called "Zwei Zustände im Vergleich" the next section after this block. It is the preceding block. It still has an open goal, so the destination is sensible, the learner chose it, and nothing in this block is affected. I therefore do not count it as a phase failure.

**Recorded finding (Unicode outside TeX).** No meaning was lost, and I accept the decision to leave it. The follow-up also says first-round runs were discarded because the program did not recognise some tasks. I could check only the runs shown.

## 6. Listed and fix items

The readings contain no blocking or fix items, and the English comparison lists nothing. None of the listed items below is changed in the current content in a way that removes it. All are declined.

The general grading principle, given as the reason for declining, does not by itself settle the wording points. I accept those for the specific reasons here.

| Listed item | Disposition |
|---|---|
| Path and level: 3b needs continuity | Declined, accepted: the task names whole numbers and fractions, and no step demands continuity. |
| Path: β asked in 3a before 3b derives the form | Declined, accepted: goal 3 defines β this way, so the value is unambiguous. |
| Path and level: the "rule for two steps" is not written out in the task | Declined, accepted: the goal text and card 2 give it. |
| Path: "Gewicht" in 1b | Declined, accepted: only the stated reason has to be rejected. |
| Path: `small-reservoir` and a givers-only answer | Declined, accepted: the model solution argues this way, and only 0.25 points are at stake. |
| Path: `size-of-reservoir`, numerical example or givers only | Declined, accepted: the step names both numbers and gives a usable criterion. |
| Level: `every-energy` without a concluding sentence | Declined, accepted: the zero clause takes precedence. |
| Level: 1d and 3c omit "only little energy is taken" | Declined, accepted: the lesson states it, and no answer changes. |
| Level: `equal-likelihood` sentence costs 0.25 | Declined, accepted: the task asks for reasons. |

## Remarks

- **note** · general · The big question says the same fraction remains after every equal portion without saying that this holds for a large reservoir, although the block shows that a small one behaves differently.
- **note** · general · A script may omit β (11.5 points) or the 1b explanation (11.75 points) and still pass, although each is a named part of a learning goal.
- **note** · general · Items 1b, 1d and 3c stay close to the lesson's own arguments and examples, so transfer is tested weakly.
- **note** · every-energy · The one-line argument "ln w is additive, hence proportional to E" is neither clearly accepted nor clearly excluded, and 2.25 points decide pass or fail.
- **note** · every-energy · Whole steps and one fraction without a concluding sentence could be read two ways; the precedence of the zero clause settles it, so declining is acceptable.
- **note** · excited-share · This step and top-state can be earned without givers and takers although they are grouped under that performance; the declared ceiling already allows for it.
- **note** · beta-value · A transposed digit costs the whole 0.5-point step even with a correct approach and unit, which is within the stated cap.
- **note** · size-of-reservoir · One largely rehearsed argument carries 2.25 points all or nothing, and a numerical-only or givers-only answer needs grader care; the step's wording is usable enough to accept declining.
- **note** · small-reservoir · The step names givers and takers while the model solution argues with givers only; the effect is at most 0.25 points and declining is acceptable.
- **note** · equal-likelihood · Item 1a does not itself ask for the equal-likelihood sentence that costs 0.25 if missing; the general demand for reasons covers it.
- **note** · task item 1b · "Gewicht" in the quoted explanation can clash with the prior goal's unequal weights; declining is acceptable because only the reason must be rejected.
- **note** · task item 1d · The wording of 1d, like that of 3c, leaves out that only little energy may be taken from the large reservoir; the lesson states it and no answer changes.
- **note** · task item 3a · β is asked for before 3b derives the exponential form it belongs to; goal 3 defines it clearly enough to accept declining.
- **note** · task item 3a · The "rule for two steps" is not written as a formula in the task; the goal text and card 2 give it, so declining is acceptable.
- **note** · task item 3b · "Every other energy" strictly needs continuity or monotonicity, which the task does not state; no step demands it, so declining is acceptable.
- **note** · chat instruction · Manual mode, turn 2: the coach called everything right although the learner named a larger reservoir as one cause of the higher ratio, which is false at fixed energy.
- **note** · chat instruction · AutoPilot mode: several checks for goals 2 and 3 reuse the goal card's printed examples, so they are weak evidence, with only a little fresh application.
- **note** · chat instruction · In both modes goal 3 was saved as mastered without the learner's own argument for general energies; the manual coach confirmed a conjecture without asking why or mentioning uniqueness.
- **note** · chat next step · Manual mode, turn 14: the coach wrongly called the preceding block the next section after this one; the chosen destination still has an open goal and this block's state is unaffected.
- **note** · general · The coach wrote some mathematics in Unicode instead of TeX in the AutoPilot chat; no meaning was lost and leaving it is acceptable.
- **note** · general · The first-round chat runs are not shown, so only the confirmed reruns could be checked.

Verdict: approved
