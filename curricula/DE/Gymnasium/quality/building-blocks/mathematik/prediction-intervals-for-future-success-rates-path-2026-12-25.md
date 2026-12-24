Verdict: confirmed
Edition: sha256:0c462b3feb1867e74743a4dd0dfcb93615da7976143df5fc581ef9ae8f59f1b8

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

Prior knowledge of 2026-12-25: the block is unchanged. Goals before it in the course were reworded, or gained or lost prerequisites. An independent reader (Claude Sonnet 5.6) who had no part in the block or the changes checked whether the path still holds. Coin-share forecast needs percent, percentage points and sigma rules: the dropped mean/percent goals (W30, W35, W36) are covered because de-prior still explains percent and percentage point and teaches histograms, and the block itself states the sigma approximation; no boxplot or median use.
