# Acceptance · Faktor 1 · Moden zählen

| | |
|---|---|
| Block | Faktor 1 · Moden zählen (`f9aac827-7b23-50bb-be41-b9979eba760b`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:f1031a8e519d407d43bf2326d4ef2a465b9614eb7b55453195cb92dce39e04df` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `counting-modes-path.md` `sha256:e221af16470f64a445ffa17a6b1c3c26e863916423dae30bcc96cfc8dcdefefd`, `counting-modes-level.md` `sha256:e62797e848ce1718131448db024c6fa02980a1bd87ff86c40973f8f998f2c60d`, `counting-modes-chat-manual.json` `sha256:0b1f7287aa26b70816f694be50dcb46eb8fefc681cedcda428fc81061c4bac16`, `counting-modes-chat-autopilot.json` `sha256:d01c39f4a2088334234f2404ed00723653d5c82df03e0048fedbc9e34136748e` |

The reader’s answer follows unedited.

# Approval report: block 7, “Faktor 1 · Moden zählen”

## 1. One idea

The block teaches one idea: count standing light waves as lattice points. It goes from three numbers, to points in a shell, to a density of modes. The path can be walked with the prior knowledge. The two new physical facts, the wall condition and two polarizations, are stated where they are needed.

Recomputed:
- **Goal 1:** r = √6 = 2.449, λ = 2.449 µm, f = 122 THz.
- **Goal 2:** radii 1000, 1100, 1200; π·1100²·200 = 7.60·10⁸; difference of spheres 7.62·10⁸.
- **Goal 3:** g(55 THz) = 2.82·10³ m⁻³Hz⁻¹; over 10 THz and 2.7·10⁻⁸ m³ this gives 7.6·10⁸.

All are correct.

## 2. Both editions

I found no error and no difference in meaning in lessons, task, solution, scoring or cards.

## 3. Closing task

- **1a:** m_x is a multiple of 3. For (3,1,1), r = √11, λ = 1.206 µm, f = 248.7 THz. For m_x not a multiple of 3, no combination of the two polarizations escapes the plate.
- **1c:** 11 = 9+1+1 only, giving 6 modes, 2 undisturbed.
- **2a:** radii 2000 to 2020.2; πr²Δr/3 = 8.55·10⁷.
- **2b:** both results are wrong by a factor of 8.
- **3a:** 8πf²/c³.
- **3b:** L = 4.75 µm. r² runs from 9.93 to 10.13, so there are six modes, from (3,1,0). At 4.7 or 4.8 µm there are none.

The step points sum to 12.

| Performance (core step) | Best script lacking the core | Other valid method | Small slip, later work correct |
|---|---|---|---|
| Three numbers (`pattern-frequency`) | Condition and (3,1,1), but numbers added instead of squared: 0 + 0.5 + 0.75 + 8.5 = **9.75** | sin(m_xπ/3) = 0 with wave-vector components: **12** | Arithmetic slip in λ, f follows from it: **11.5** |
| Shell (`shell-count`) | ⅓ missing or not argued from m_x: 0 + 1.25 + 8.5 = **9.75** | Plot m_x/3 with the squashed shell: **12** | 2.56·10⁸/3 given as 7.5·10⁷: **11.5** |
| Density (`box-density`) | Unit spacing along the long edge, 3b correct: at most 0.5 + 1 + 1.25 + 7 = **9.75** | Ellipsoid, N(f), derivative: **12** | V = L³, own g used in 3b: **11.5** |

All three scripts without a core stay below the pass mark of 10, and the declared ceilings of 9.75 hold.

## 4. Level

On its face the comparison supports “comparable”. By the reading's own judgements, about 7.75 points (1a, 2a, the cuboid derivation, the edge length) are comparable to or above the exam problems. The other 4.25 points (1b, 1c, 2b, size and shape, trust) have no yardstick. Nothing is judged below. I could not check the descriptions of the exam problems.

## 5. Chat path

**Without AutoPilot**
- **Entry and instruction:** sound. All three goals were saved after correct work by the learner. The application numbers are right (3.5·10⁸, 6.0·10⁷, 21 modes; 838 m⁻³Hz⁻¹, 1.7·10¹²).
- **Pause and resumption:** the learner resumed at goal 3.
- **Closing task:** presented completely, with no help before the hand-in.
- **Score:** 11.5 is right. The only loss is the division slip in 2a.
- **Feedback and next step:** sound. The coach left one wrong phrase of the learner uncorrected (see remarks).

**With AutoPilot**
- **Entry and instruction:** sound, and all three goals were earned. The application numbers are right (2.15·10⁸, 3 modes, 8.4·10⁸, factor 4, factor 512). The coach supplied the missing mean-energy link in the learner's shape argument.
- **Pause and resumption:** correct.
- **Closing task:** no help before the hand-in.
- **Score:** 12 is defensible. A strict grader might take up to 0.5 in 3a, and the script would still pass.
- **Next step:** works.

The program records no planned slip for this run, so slip handling is shown only in the first.

**Practice compared with the closing task**
- No core step was rehearsed. Neither run worked a plate or inner boundary, a subset of lattice layers, or a count in a cuboid lattice.
- Smaller steps were rehearsed: listing equal-frequency patterns (1c), the projection argument (1b, AutoPilot run), size and shape independence, and above all `trust`. Both coaches posed a 3 µm cube and asked whether or why the formula fails.

## 6. Items of the readings

| Reading and item | Status | Accepted? |
|---|---|---|
| Path, blocking: λ and f both missing could still pass | Corrected | Settled; such a script gets 9.75 |
| Path, blocking: a slip charged twice in `same-density` | Corrected | Settled |
| Path, listed: other chosen pattern in `same-frequency` | Corrected | Settled |
| Path, listed: transversality not shown | Added to model solution 1c; lesson unchanged | Yes; no step asks for the proof |
| Path, listed: `shell-count` required one particular sentence | Corrected | Settled |
| Path and level, listed: `same-density` for a wrong result that is not a slip | Left | Yes; `box-density` is then 0, so at most 9.75 |
| Level, listed: Anna's formula comparison | Corrected | Settled |
| Level, listed: bare factors in `missing-factors` | Left | Yes; the general rule and the task both say a result alone earns nothing |
| Level, listed: both quantities missing | Corrected | Settled |
| Level, listed: own pattern | Corrected | Settled |
| Level, listed: one cuboid does not prove shape independence | Left | Yes; goal 3 and the model solution give the general argument |

## Remarks

- **listed** · both runs, turn 5, against `trust` · The coach rehearsed it: “Würdest du hier der Formel π·r²·Δr trauen?” and “Warum wäre die Formel unbrauchbar, wenn der Ofen nur L = 3 µm groß wäre” · Reason for the label: `trust` is not the core of its performance, and goal 2 teaches the answer anyway.
- **listed** · turn 1 of both runs, against `same-frequency` and `projection` · “Nenne alle anderen Muster, die genau dieselbe Frequenz haben”; in the AutoPilot run the coach also gave “L cos α = mₓ · λ/2” with its reason · Reason for the label: only small steps (0.75 and 0.5 points) are touched.
- **listed** · AutoPilot run, turn 10 · “Zwei gleich warme Öfen, durch ein Loch verbunden, dürfen keine Energie austauschen.” They do exchange energy; only a net flow is excluded. · Reason for the label: the earlier block teaches the two-way flow (“than back”), so a careful learner reads “net”.
- **listed** · run without AutoPilot, turn 2, two zeros · “müsste das elektrische Feld überall verschwinden, wo es parallel zu einer Wand liegt” leaves out that the field does not change along the zero directions, which is why it vanishes inside too. · Reason for the label: the conclusion is right, and goal 2 gives the full argument.
- **note** · run without AutoPilot, turn 13 · The learner wrote “ihr Anteil wächst wie 1/r” about boundary points; the share shrinks. The coach answered “Alle Faktoren sind richtig begründet” without correcting it. · Reason for the label: the same sentence says these points do not matter, and the coach had taught “schrumpft” earlier.
- **note** · AutoPilot run, turn 13, 3a · “Die Halbwellenzahlen sind mₓ = 2Lf/c, m_y = 2Lf/c und m_z = 4Lf/c” gives the ellipsoid's intercepts as if they were the half-wave numbers, and the coach did not mention it. · Reason for the label: the ellipsoid and the result are right, and the script passes either way.
- **note** · turn 14 of both runs · “Was ein Spektrum zeigt” is listed under Teil II in one run and under Teil I in the other. · Reason for the label: navigation only.
- **note** · both runs · The program records mathematics written in Unicode outside TeX. · Reason for the label: it remains readable.

Verdict: approved
