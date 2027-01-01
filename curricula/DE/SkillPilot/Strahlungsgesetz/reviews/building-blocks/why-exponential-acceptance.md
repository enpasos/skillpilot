# Acceptance · Warum exponentiell?

| | |
|---|---|
| Block | Warum exponentiell? (`40d08abe-e486-5b74-a4fa-b62bbe7a70fe`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:c4efa915e8035f81a389a39ff08feb5c8f06d7272928f64ed2fa991b43e9c3c0` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `why-exponential-path.md` `sha256:86c87dbc557cb979e66d2d36931cce7dec3b7edf0ca81810fec437266b09645d`, `why-exponential-level.md` `sha256:e801da20db8075d76616f84d6eff727d006b5dacac195b0c6a025f8d53a0a333`, `why-exponential-chat-manual.json` `sha256:785b74b86f7f510e426debe9af13e08889d8a371094427697d36f629c5204868`, `why-exponential-chat-autopilot.json` `sha256:9fd2a389228d7e4e87e9468e15251c13879d753db6619cf8f0ab4b861c79eb90` |

The reader’s answer follows unedited.

## 1. One idea

Yes. The block has one idea: count the ways left to the reservoir. A large reservoir then keeps the same fraction at every step, and equal fractions give the exponential function. The three goals build on each other, and the school mathematics assumed is enough. One step is demanded but not shown: in 1b the learner must replace "equally many givers and takers" by "at least" and "at most".

Recomputed and correct:
- Goal 1: 10, 5, 1, sum 16.
- Goal 2: 20/4 = 5; 2000/4001 = 0.4999; 1999/4002 = 0.4995; 1000/5001 ≈ 0.2.
- Goal 3: √½ = 0.71; (½)^¾ = 0.59; 0.7 and 0.24; the straight line gives 0.07.

## 2. Both editions

Both are correct and mean the same. I compared goal texts, task, model solution, deductions, zero rules and cards, and found no difference in condition or number. "Every other energy" can be misheard as "every second", but context settles it.

## 3. Closing task

- **1a:** the counts for 1 to 5 portions are 5, 11, 14, 11, 5. The probabilities are 0.47, 0.37, 0.17, reversed in case B.
- **1b:** at least 4 givers and at most 2 takers. There are 21 transitions from either side, and 11 ≥ 2·5.
- **2:** the factor is right; 2/7 = ⅔·3/7. For 2c the exact bound is N ≥ 448, and the change is 1.49 % at N = 300 and 1.00 % at N = 450. Then 3/8 and 0.36/1.96 = 0.184.
- **3:** w(3) = 0.421, w(1) = 0.751 ≈ 0.75, β = 2.9·10²⁰ J⁻¹, and 0.875² = 0.766 ≠ 0.75.
- **Sum:** 5 × 2.25 + 0.5 + 5 × 0.25 = 13.

| Performance | Best script lacking the core | Other valid method | Small slip, later work correct |
|---|---|---|---|
| Count the reservoir | right probabilities, no counting: **10.75** | listing, or mirror symmetry: **13** | one count wrong: **12.5** |
| Why rarer, and when not | both sentences judged, argues with 5 → 11: **10.75** | average givers ≥ 4, takers ≤ 2, argued for all types: **13** | one bound unjustified: **12.5** |
| Count from both sides | 2a by binomials: **10.75** | ordered pairs on both sides: **13** | N−m empty atoms, own value in 2b: **12.5** |
| Same fraction | size without reason, or reason without size: **10.75** | 1/m + 1/(N−m) = 9/(2N): **13** | arithmetic slip giving N = 540: **12.5** |
| Product rule to exponential | exponential only asserted, or 3d not refuted: **10.75** | derivative route plus 3d: **13** | w(1) = 0.70, carried on consistently: **12.75** |

All omission scripts stay below 11 and match the declared ceilings.

## 4. Level

It supports the verdict, with a limit. A counterpart in kind is reported for 1a, 2c and 2d (5 points). For 1b, 2a–b and 3 (8 points) the reading itself reports no exam on the content, so "comparable" there is the reader's judgement and not a comparison. From the tasks themselves, I see nothing that puts them too low: 1b and 3d need an idea the learner has to find.

## 5. Chat path

| Phase | Without AutoPilot | With AutoPilot |
|---|---|---|
| Entry | correct goal | correct goal |
| Instruction | three goals saved after learner work; one overstatement on half filling | three goals saved after learner work; reversal above half filling practised well |
| Pause and resumption | resumed at goal 3 | resumed at goal 3 |
| Closing task | complete, no help, no early judgement | no help; I see no omission despite coverage 0.962 |
| Feedback | 12.75; planned slip found; 0.25 generous | 13; 0.25 generous |
| Next step | area chosen, next goal started | area chosen, next goal started |

**Saved goals.** Neither learner counted transitions from both sides for goal 2, or justified the product rule for goal 3, while being taught. Both did show the central explanation or derivation, so I accept the saves.

**Score.** Neither hand-in says that all distributions are equally likely. The criterion deducts 0.25 for that, so strict scores are 12.5 and 12.75. Both still pass.

**Practice against the task.**
- **1a:** the coach practised a reservoir of identical atoms. The molecule is new.
- **1b and 2a:** the bound argument and the pair counting were never practised.
- **2c:** the explanation was practised almost as asked. Finding the size from a 1 % tolerance was not.
- **3:** with AutoPilot, the coach's second exercise closely parallels 3a–d. The derivation is the learning goal. The 3d proposal, however, agrees at every whole number and at zero and never goes negative, so none of the three practised refutations works. The learner must test inside a piece.

No core step can therefore be earned just by repeating practised work with other numbers. Both learners are language models, so their ease says little about how hard human learners will find 1b.

## 6. Items of the readings

P = path reading, L = level reading.

| Item | Status | My view |
|---|---|---|
| P: no model for the bound proof in 1b (first blocking, later listed) | left | accept: elementary, and it keeps 1b a real test |
| P: straight-piece argument in 3d (blocking) | settled | the third accepted reason covers it |
| P: missing normalisation in 1a (blocking) | settled | now zero points |
| P: ordinary case of "why rarer" not asked | partly settled by the gas consequence | accept: 1a uses the same link |
| P: silence on a sentence of 1b | settled | both now have a deduction |
| P: rule justification worth only 0.5 | left | accept: the core is the derivation |
| P: earlier block's "never more common" against case B | left | accept: that rule concerns an ordinary heat reservoir; one sentence would still help |
| P, L: formula reason plus mention of givers only | left | accept: the formula already suffices |
| P, L: gas premise gives "never more common", scoring says "rarer" | left | accept: 0.25, and the reason asked for gives "rarer" |
| P, L: "equal differences, not equal factors" | left | accept: falls under the third reason |
| P: "why rarer" rests on two 0.25 items | left | accept, as for the ordinary case |
| L: no reason required against sentence 1 | left | accept: case B is computed in 1a |
| L: formula-only explanation in 2c | settled | now counts |
| L: bare √0.75 = 0.866 | left | accept: it is the two-half-steps argument unless taken from the formula |
| L: derivative route left open | settled | decided |
| L: copied monotonicity hint suffices | left | accept: the specific rule governs; 0.25 |
| L: proof without any word on rarity earns 1.25 | left | accept: the core is the transition proof |

## Remarks

- **listed** · Goal 2 against 1b · Only the equal-number case is taught: "denn vorher haben alle Verteilungen gleich viele Geber und nachher alle gleich viele Abnehmer". · Reason for the label: the task demands validity for every distribution, and the step to bounds is elementary.
- **listed** · Turn 0, both conversations · The coach drops "gewöhnlich": "Mit weniger Energie hat der Speicher weniger Möglichkeiten, sie zu verteilen." and "Dann bleiben dem Speicher weniger Möglichkeiten, die restliche Energie zu verteilen." · Reason for the label: the goal card has the restriction, later teaching restores it, and both learners rejected the general claim.
- **listed** · Turn 4, without AutoPilot · "erreicht genau bei halber Besetzung 1". At half filling the fraction is 4500/4501; it equals 1 at m = (N+1)/2. · Reason for the label: the table is marked as approximate and concerns a large reservoir.
- **listed** · Turn 11, both conversations · Full marks without the required sentence: "Dein Satz „die Häufigkeit folgt allein aus der Zahl der Möglichkeiten“ sagt dasselbe wie „alle Verteilungen sind gleich wahrscheinlich“." · Reason for the label: it does not say that, but 0.25 changes neither result.
- **listed** · Turn 11, with AutoPilot · "Das Gas-Argument mit der Pfeilzählung (n Abnehmer, höchstens n Geber) ist sogar strenger als in der Musterlösung." The argument models particles holding whole portions, not a gas with continuous kinetic energy. · Reason for the label: the conclusion and the points are right.
- **listed** · Goal 2 saved, both conversations · The learner applied the ratio without deriving it: "Nachher halten 2 Atome eine Portion, also gibt es 7 − 2 = 5 Abnehmer." · Reason for the label: the goal's explanation of near-constancy was given, and 2a tests the two-sided count.
- **listed** · Turn 3, without AutoPilot, against 2c · "von denen **3000** eine Portion halten. Berechne die Anteile für die ersten beiden Schritte. Erkläre, warum sie hier fast gleich bleiben" uses the same one-third filling. · Reason for the label: the size calculation was not practised, and the step earns nothing without it.
- **listed** · Turn 7, with AutoPilot, against 3 · "Woran sieht man, dass die Gerade für einen Speicher nicht stimmen kann?" rehearses refuting a straight line. · Reason for the label: the 3d proposal survives the practised tests.
- **note** · English goal 3 and model solution · "Every other energy" is ambiguous; "Any other energy" is clearer. · Reason for the label: context settles the meaning.

Verdict: approved
