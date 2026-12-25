Verdict: confirmed
Edition: sha256:e192f8715236d3789f785217b82e9a33c582fe1342d30eb63d8fc75de25c77fa

Prior knowledge: sha256:b570785838665ab1bef30320fe6c8ca883048fd8bbd2ff8b941b67535428b050

Path:
- Goal 1 (`269675a9`): signed areas and product sums on a scooter battery (+4 on 0..2 h, −1 on 2..3 h, −6 on 3..5 h; net −3 percentage points, working backwards from 23 % to start 26 %, fullest 30 % at 2 h, unsigned throughput 11), strip argument and conveyor-belt exercise (+4 + 6 − 4 = 6 m, distance 10 m) all recompute in German and English.
- Idea comic `e1-abl-04-orientierte-flaechen` (DE `sha256:ba0b47af2446e675ac651a4d035cacd7cd469260c1e8cf755ff747e648c03c04`, EN `sha256:3a449f7d8e4a05b6e57ddd5a8c85e8c44dafde25d8ff707ff55796de8e8a011c`) and package entry `math-e1-abl-04-orientierte-flaechen`:
  - Panel 3 visualizes the lesson's scooter-battery rate graph to scale with the jump at t = 3 h (solid dot at −2, open circle at −3) and exact signed areas +4, −1, −6. Panel 4 justifies the peak at 2 h from the rate staying positive before 2 h and negative thereafter (no false claim from rate = 0 alone).
  - Closing question (thermal storage tank finishing at 50 kWh at 6 h, power linear +6 → −2 kW on [0, 4] h with zero at 3 h, constant −2 kW on [4, 6] h): +1/2·3·6 = +9 kWh, −1/2·1·2 = −1 kWh, 2·(−2) = −4 kWh; net +4 kWh (unsigned 14 kWh), start 50 − 4 = 46 kWh, fullest at 3 h with 46 + 9 = 55 kWh. Recomputes in both editions.
  - Package `sections[0]` (DE and EN) matches the lesson and comic accurately.
  - Editions: German and English lessons, comic pictures, page texts and package entries are mathematically and pedagogically equivalent.

Closing task:
- fountain_1: goal 1; near transfer of working backwards (−6 + 12 − 3 = +3 L, start 27 − 3 = 24 L).
- fountain_2: goal 1; transfer from highest stock to lowest (18 L at 2 min), comparing interior and boundary candidates.
- fountain_3: goal 1; total flow (21 L) against signed net change (+3 L).
- fountain_4: goal 1; real transfer, distinguishing a rate difference q(3) − q(1) = −4 kg/min from a drop in paint mass.
- No comic image, page text or package sentence discloses the fountain numbers, the minimum comparison or the rate-difference counterexample.

Must fix: none.

Should improve:
- The single exercise has no unknown start and no extreme value.
- English edition: the goal-visualization alt-text remains German.
- Minor visual notes on the comic: DE panel 1 labels `Dauer · Rate` inside the inset diagram while EN panel 1 omits that caption (speech bubble and panel 3 give the products in both); EN panel 3 draws an open circle at the right endpoint (5, −3) versus a solid dot in DE (area unaffected); in DE panel 3 the tick `3` sits close to `−1`.

Edition change of 25 December 2026: One goal picture received English texts. A first reading earlier that day found no error, and single passages it had named were then made clearer. An independent reader (Claude Sonnet 5.6) who had no part in the block had the three reports, every changed passage, the goal pictures and the complete new edition in both languages, and compared it with the former edition sha256:070037bf11c6e9577683cb0a71b49118a661961a7a8397739e4cc2931cfc0f66. Only an English gloss and the English alt text changed, which resolves the report's note about German alt text, and the lesson, exercise and closing-task values still recompute. Changed passages: "(or oriented areas)" is correct, matches "orientierte Flächen" and links the lesson's "signed areas" to the goal title. The English alt text matches the German one and the picture: rectangles over 0–2, 2–5 and 5–6 min give 2·3 = +6, 3·(−1) = −3 and 1·2 = +2 litres, a total of +5 litres. Its wording is clear for a 16 year old.

Prior knowledge of 2026-12-25: read with the former edition sha256:070037bf11c6e9577683cb0a71b49118a661961a7a8397739e4cc2931cfc0f66. The later edition changes wording inside the block and leaves this finding untouched. Goals before it in the course were reworded, or gained or lost prerequisites. An independent reader (Claude Sonnet 5.6) who had no part in the block or the changes checked whether the path still holds. The dropped W1 and W8-W14 (angles, coordinates, counting, divisibility, heuristics) are not needed to sum signed areas under a rate graph; percent and multiplicative equations are still covered by the priors.

Idea comics, 25 December 2026: an independent reader (Claude Opus 5.6) who had no part in the block or its comics read this edition together with its present comics (e1-abl-04-orientierte-flaechen) in both languages. The block has one goal with one lesson and one exercise before the closing task, and lesson and comic use the same scooter battery: 1/2*2*4 = +4, -1/2*1*2 = -1 and 2*(-3) = -6 give -3 percentage points, so 23 - (-3) = 26 % at the start and 26 + 4 = 30 % after 2 h, unsigned 11. The exercise practises a signed rectangle and triangle and the difference between final place and distance (4 + 6 - 4 = 6 m, distance 10 m); the heat store of the comic practises the way back and the extreme value once more (9 - 1 - 4 = +4 kWh, start 46, fullest 55 kWh at 3 h, unsigned 14). The closing task needs the same steps for a water tank (-6 + 12 - 3 = +3, start 24 litres, lowest 18 litres after 2 minutes, 21 litres moved) and in part B the insight that q(3) - q(1) = -4 is a change of the rate and not of the amount. No exercise practises part B directly, but lesson and comic lay the ground for it, because the battery keeps filling while its rate falls from 4 to 0. The comic asks for the fullest state of a battery and a heat store, the closing task for the lowest state of a tank with its own rates, so the comic prepares the way and gives no answer away. A learner can walk this path with the comic.
