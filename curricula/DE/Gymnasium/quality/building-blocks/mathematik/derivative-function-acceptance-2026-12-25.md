Verdict: confirmed
Edition: sha256:0108fdf30d5cdb761d079e91c3dfec60eb24ab38166fa360f36eba240a165db9
Comics: sha256:53cce435e247efc00671aef215a3098bb8b4976417f2be4feb325aa738fba668

Task and rubric: unchanged from the edition confirmed on 23 December 2026 (`12` points, pass mark `10`, four steps of `3` points: `A1`, `A2`, `B`, `C`). Solved anew from Part A and the stated prior knowledge; model solution agrees in both languages.

Comics & coach delivery review:
- Idea comics `e1-abl-02-differenzierbarkeit` (goal `7e613c02-b0e9-4eb3-8bc0-93c37c30bf44`, `de.png` `sha256:9f20dc6051ddb74661c99608cf48680469b6cd564641d40a5f2d243a3ae52d9b`, `en.png` `sha256:bef497c25475fff4ad904fca71d4b49493f0b4163825759985db5c7cbeb2bbd9`) and `e1-abl-03-ableitungsfunktion` (goal `01acfcc8-7204-5c22-8774-13f6383f4fd4`, `de.png` `sha256:7dbc08e0934562cf8e3cd7b63bbfe3d37ae9091b942b2ad13b360b3e9be6e15d`, `en.png` `sha256:71c0f4ac76a6245ba8861cefa18acdf327d3d4375f9b56c0d69f4e998890657a`) were checked in German and English across page texts, 2K pictures and `content/skillpilot-comics-mathematik/1.0.0/package.json` (`math-e1-abl-02-differenzierbarkeit`, `math-e1-abl-03-ableitungsfunktion`). Every slope, grid diagram, aligned $x$-axis, difference-quotient simplification ($h\ne 0$, then $h\to 0$) and interior-point differentiability condition is accurate and equivalent across both languages.
- Level carry-over: both comics stay on their lessons' own examples (poster-paper tariff, cycle-track profile and $g(x)=3x^2+1$) plus independent closing questions (hiking trail and $f(x)=4x^2-5$). Neither discloses any datum, function or scored step of the closing task, so `derivative-function-level-2026-12-23.md` remains valid.
- Coach & chat carry-over: by default the coach receives nothing from the comics. When a learner selects the optional package `"SkillPilot Ideen-Comics · Mathematik (Gymnasium)"`, the coach receives only the comic's title, public link and accurate `sections[0]` sentence for the active learning goal being taught—never for goals on offer and never during a closing task.

Omission scripts:
- `limiting-velocity`: 9/12, fails
- `velocity-graph`: 9/12, fails
- `repair-join`: 9/12, fails
- `instantaneous-reading`: 9/12, fails

Fair pass: 12/12 reachable from the path, including $4t$ through goal 5's worked example at a variable position. Small arithmetic, notation or unit slips cost at most half a mark each (`10/12` pass mark), and other valid methods count.

Remaining must fix: none.

Edition change of 25 December 2026: 5 goal pictures received English texts. A first reading earlier that day found no error, and single passages it had named were then made clearer. An independent reader (Claude Sonnet 5.6) who had no part in the block had the three reports, every changed passage, the goal pictures and the complete new edition in both languages, and compared it with the former edition sha256:822f55c3a4b9d1991ad6fada3c6288c4b57b5259394fbd8c943072c084f2baa5. No changed passage touches the task, scoring or comic texts, and nothing added gives away a scored step of the closing task. Changed passages: I recomputed (s(u)−s(2))/(u−2) = u+4 → 6, the birdseed tangent (−60 g/min, 780 g at minute 3), M′(t) = 2t−4, and the picture-text values (slopes 5, 4 and 2.5; D(h) = 2+h; y = 2x−1; slopes −2, 0, 2). German and English say the same, the added statements on discontinuity and the vertical tangent are correct, and the English picture texts match their drawings.

Edition change of 25 December 2026: After the reading above, the English text beside the picture of the first goal was taken out again. A change of that goal entry needs two new reviews of the goal, and they have not been made. Until then the English edition shows the German picture text at this one place. An independent reader (Claude Sonnet 5.6) who had no part in the block had the three reports, every changed passage, the goal pictures and the complete new edition in both languages, and compared it with the former edition sha256:953962c31d4f5e53afe2374fcc4afa8e5e22f4709c2b8d7c67885e5ff27802ae. The task solves to the model solution (6 mm/s, 4 mm/s, 4t and −2 with a gap at 3, 48 mm, −5 dB/s), leaving out any one step caps the score at 9 of 12, and the changed text gives nothing away. Changed passages: For f(x)=x², A=(2,4) and B=(3,9) are correct, the secant slope is (9−4)/1=5 and the tangent slope at A is 4; the drawn red and green lines match these values. The text now shown in English is the German one, so its content agrees with the German edition, but **the matter is not settled**: an English learner still gets this title and description in German.
