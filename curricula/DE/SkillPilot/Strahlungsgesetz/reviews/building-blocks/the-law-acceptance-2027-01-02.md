# Acceptance with the new idea comic · Das Gesetz aus drei Faktoren

| | |
|---|---|
| Block | Das Gesetz aus drei Faktoren (`56366ec8-72b0-5eec-bc2f-272b2550aefb`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:f507c59bbd3ce1b92ef93bc5a054d6fc5b9f65fbb9eb5e920b2d55eb740b6f5f` |
| comicsSha256 | `sha256:7aa6a165225104eb71a1e37cfb405a1721d7fc33b508dfe4607ecf405c98fdce` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course or its comics |
| Date | 2027-01-02 |
| Verdict | approved |
| Occasion | An idea comic was added to the goal “Derive Planck's radiation law from three factors” (pull request #772: `p2-05-plancksches-gesetz-und-grenzfaelle`) and corrected before this reading. |
| Method | Claude Code 2.1.358, effort high, no tools. One fresh call got the current packets A and B in both languages, the prior knowledge, the new comic as a picture in both languages, its other texts and its package entry, the exact facts on what the coach gets, the [reading of the path with the comic](the-law-path-2027-01-02.md), the [level reading](the-law-level.md) and the [approval of 31 December 2026](the-law-acceptance.md), which assessed both chats turn by turn. The two chats were not repeated. |
| Inputs | `the-law-path-2027-01-02.md` `sha256:6a4cfb14fe0f758f172ee9e2b832cda7cb2262e650bb20d3cf50a6a6ac2103b3`, `the-law-level.md` `sha256:6a2aa4b450d48c494ed958ca5ce32c6eb321a7d4f4e2e05804f356ead6ed2134`, `the-law-acceptance.md` `sha256:4d3fc7184837db143f40bd5b6819088662f28f6c94b659ffc49e33cadf2b6fc4` |

The reader’s answer follows unedited.

## Answer

## 1. One idea

**The comic serves its goal, but only partly.** Panel 1 assembles the three factors, which is goal 1. Panels 2–4 mainly explain the limits and the peak, which belong to goal 2. The assumptions behind each part, which goal 1 asks for, are barely named. Nothing said there is wrong, and the block still teaches one idea: the law is a product of three factors, and its peak follows from that product.

| Quantity | My value | Comic and lesson |
|:--|:--|:--|
| 55 THz, 1000 K: g, x, n̄ | 2.82·10³, 2.64, 0.0769 | agree |
| u_f; 10 THz band | 7.9 µJ/(m³·THz); 79 µJ/m³ | agree |
| Peak | x = 2.821, 58.8 THz | agree |
| Doubling table | 1; 2.67; 4.27; 2.01 | agree |
| Total energy at 1000 K | 756.6 µJ/m³ | 757 |
| Pilot: n̄₁, n̄₂, energy ratio | 1/19, 1/399, 8/21 ≈ 0.38 | agree |

The answer "right of the peak" is validly argued. Band 1 is itself just past the peak (x = ln 20 = 3.00), and nothing claims otherwise. The drawn curve fits its axis: it starts at zero, peaks near 59 THz and is nearly down at 200 THz.

## 2. Today's reading of the path

No finding was labelled blocking. All three **fix** findings are settled in what I see:
- The German Wien label now reads "e-Funktion schlägt f³".
- The English line now says "wins until the occupation falls more than eightfold".
- The books in panels 1 and 2 and the sheet in English panel 4 show no visible damage.

None of the findings left open is more than a note.

## 3. The closing task

| Item | Result |
|:--|:--|
| 1a | third polarization; at most one photon |
| 1b | g = 8πf²/c³, product with hf and n̄ |
| 1c | (2/v)·hf/(eˣ−1), no peak |
| 1d | photon peak at x = 1.59, below the energy peak at 2.82 |
| 2a | 40.0 THz, n̄ = 0.269, x = 1.55, 1237 K |
| 2b | x = 1.686, 1139 K, 8.97·10⁻⁶ J/m³ |
| 2c | limit 4 |
| 3a, 3b | 953 K; x > 6.91, and x = 14.4 here |

The points sum to 13. **No indispensable performance is handed over.** What each core step still asks beyond the comic:

- **Derivation:** count travelling waves in the wall-free cube (whole shell, r = Lf/c, one point per unit volume, two polarizations), derive the mean occupation, and name the three assumptions. The comic gives only the result and the factor names.
- **Limits:** form the photon-number curve, simplify both ends, explain its peak, and place it against the energy peak with a reason. The comic treats only the energy curve.
- **Compute:** get hf and f from energy divided by photon number, then the modes, n̄ and T. The comic only calculates forward.
- **Invert:** set up the ratio with unknown x, solve it for T, and find the absolute band energy. This is the closest overlap, because Panel 4 also compares f and 2f and gives q₂ = q₁². The scoring accepts trial and error, so a learner could vary q in Pilot's calculation until the ratio is 1.25. They would still have to turn q into T, count the modes at 40 THz and compute the energy. The lesson's doubling table already shows the same forward calculation.

So I see no core step that can be earned by repeating practised work with other numbers.

## 4. Level and conversations

The level "comparable" still holds. Task, scoring and lessons are unchanged, and the comic adds no rehearsal of a core step that matters.

Both conversations still describe the default path, where the coach gets nothing of the comic. They do not show a coach with the optional package, or a learner bringing Pilot's question into the chat. The package's one sentence contains nothing about the closing task beyond the lesson.

## 5. Both editions

The law, data, table values, curve, question and answer mean the same. The layouts differ: English adds a subtitle, a cube and a factor list, and German adds an f³ paragraph. The bubbles in Panel 4 come in the opposite order, which changes the flow but no claim. Both fit their lesson, apart from the small wording points below.

## Remarks

- **note** · both, comic as a whole · mostly goal 2, e.g. "Wie lese ich direkt an dieser Formel beide Grenzfälle ab"; two polarizations and the Boltzmann factor are not named · a wish for more on goal 1; the lesson states them.
- **note** · English, panel 3 · "Per octave: mode count ×4" · holds for equal narrow bands, as the table title says; a whole octave-wide range has eight times the modes of the one before.
- **note** · German, panel 3 table header · "Photon" · "Energie je Photon" would be clear.
- **note** · German, panel 3 bubble · "um weniger als Faktor acht" · should be "den Faktor acht".
- **note** · English, panel 4 · Lena's "I'll combine the f³ doubling factor" stands above Pilot's "Weigh the growth factor" · her reply reads before his hint.
- **note** · English, panel 1 cube · "standing waves" beside curved arrows, with "hf" on a face · the arrows could suggest circulating waves; the sketch is schematic.
- **note** · English, comic · "Mode density" · the lesson says "density of modes".
- **note** · both, stumbling block · "die meisten Moden" against "almost every mode" · slightly different strength, both true near the peak.
- **note** · both, panel 3 table title · "Modelldaten" / "Model Data" · only the starting value q = ½ is chosen; the rest is computed from the law.
- **note** · both, panel 3 description · "(q = \tfrac{1}{2})" · true only of the first band.
- **note** · German, panel 1 description · "trifft bei $55\,\mathrm{THz}$" · awkward wording for "ergibt".
- **note** · package entry · "ohne Integrale" · appears only in German.

Verdict: approved
