Verdict: confirmed
Edition: sha256:f8154660186c46a0ce2fb16d4f3d88ef338176e27879a13c2a899f409a39e13e

Path:
- f85419c4: prediction interval for a relative frequency, with σ>3 approximation and remaining uncertainty; coin example and sparrow exercise correct.
- 4d906967: the interval as a range for a future share at known p, typical misreadings; passenger example and third-group exercise correct.

Closing task:
- A: goal 1 (interval) and the independence rule; transfer: duplicate records and the complement share.
- B: goal 1 (width and size); transfer: recovering a size from a width difference at factor sixteen.
- C: goal 2 (midpoint, meaning of the limits); transfer: refuting the claim that p is only bounded.
- D: goal 2 (cumulative probabilities); transfer: two tails and judging an observed count of 78.

Must fix: none.

Should improve:
- "In n zählen dabei nur unabhängige Versuche" reads awkwardly. (solved)
- Equate "Sicherheitswahrscheinlichkeit" and "Niveau" once. (solved)

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:9655eb6194378a2025c3e4fd87cbf4a33391c5e32618e297c1e09e7f0f685b59 with this one. Only one German lesson paragraph changed: the rewording 'Für n zählst du dabei nur unabhängige Versuche' and the gloss 'auch Sicherheitswahrscheinlichkeit genannt' for the 95 % level, which matches the term in the goal text; the unchanged English says the same about n and level. Recomputed the coin example in that paragraph: sigma = sqrt(400·0.25) = 10, standard error 0.025, margin 1.96·0.025 = 0.049, interval 0.451 to 0.549, counts 181 to 219.

Prior knowledge of 2026-12-25: the block was unchanged at that check. Goals before it in the course were reworded, or gained or lost prerequisites. An independent reader (Claude Sonnet 5.6) who had no part in the block or the changes checked whether the path still holds. Coin-share forecast needs percent, percentage points and sigma rules: the dropped mean/percent goals (W30, W35, W36) are covered because de-prior still explains percent and percentage point and teaches histograms, and the block itself states the sigma approximation; no boxplot or median use.

Last reading of 25 December 2026, edition sha256:d4663c48fdae3e32acde43327ff1db7fbdef4b6a877be37697cb4a91b03e78cc: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I recomputed the coin interval 0.451 to 0.549 with 181 to 219 heads (binomial probability 94.90 %), the sparrow interval 0.1387 to 0.2363, n = 192 from the full width 1/8, and for 64 passengers the sums 0.0252, 0.0511, 0.9662 and 0.9819 with the difference 0.9410. My own solution of the closing task gave 448 independent birds, σ = 10.5 and [0.390625; 0.484375] in A, 1100 birds or 50 visits in B, the midpoint 0.64 in C, and 0.0219 + 1 - 0.9759 = 0.0460 outside 51 to 75 in D, and the four printed sums agree with the exact binomial distribution. Only picture texts changed, and they fit the drawings: the standard error 0.025 with the rounded limits 0.45 and 0.55, and beside 4d906967 an explanation with p, n and X/n in TeX that matches three points inside and one outside. Every question in A to D has its step, every core is asked for (each bird counted once, the difference of the widths, the known ring probability, a possible count outside), and leaving out one core gives 9 of 12 against the pass mark 10. The path, acceptance and level records name exactly these demands and stay true.

Edition sha256:f8154660186c46a0ce2fb16d4f3d88ef338176e27879a13c2a899f409a39e13e: an editor decided about the findings of that reading (0 to be fixed, 1 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. Only one English lesson sentence changed. Like the German it now says that dividing the spread of the count by the square root of n would be wrong, and the reason is right, because that quotient is the square root of p(1-p) and does not shrink as n grows. I solved the unchanged closing task as well and found 448 birds with a standard deviation of 10.5, a short plan of 50 visits, the ring probability 0.64 and the outside probability 0.0460. The records describe the interval, its width and its meaning, and the new sentence touches none of these statements. After this confirmation the improvement this reader proposed was inserted word for word: closing task, model solution, part A, sentence on the proportion, English only.
