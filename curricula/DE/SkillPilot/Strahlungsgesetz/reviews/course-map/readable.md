# Planck's Radiation Law: reading of the course map on laptop and phone

Date: 28 December 2026. Reader: Claude Opus 5.6, an AI reader independent of the
session that built the map and took the pictures. Map state (copied from
`messung.txt`, not recomputed):
sha256:22649a7bbc87af4f59b4203482002be22feaa7e96d8b38b635ac3f671cc3e2c6

## What was looked at
- First state (sha256:5d5c88e3…): all 45 sheets, that is 32 laptop pictures (16
  boards, German and English) and 13 phone sheets with 50 phone pictures.
- Second state (sha256:c288da02…), changed titles and questions: boards 4, 7, 8,
  10 and 13 again in all four versions.
- This state, one changed question: only board 15 again in all four versions
  (`laptop-de-board15`, `laptop-en-board15`, `handy-de-07`, `handy-en-06`), and
  `handy-en-04` with board 9. `inhalt.md` differs only in that question. By the
  reader's own comparison the other 15 boards have the same titles, questions
  and places; 28 of their pictures differ faintly, without a change of content.

`messung.txt`, the goal texts of board 15 and the map's source code were used as
well. The map was not operated live.

## Results
**Is every box there, and does it fit?** Yes. All 71 boxes appear on both
devices in both languages, none overlap and no title is cut. On the laptop each
board fits one screen. On the phone 8 German and 6 English boards need
scrolling, and each box is fully visible at some step. The one measured issue
(board 6, German, box with $k_BT/2$) is 1 px of line height; nothing is cut.

**Are the titles readable, correct and free of raw code?** Yes. Titles measure
13.2 px, on laptop board 8 11.75 px. Each picture is in one language. The
formulas on boards 2, 5, 6, 10 and 12 are set as mathematics. No raw TeX, no
placeholder.

**Does one see what comes before what?** Yes. All 59 arrows have visible heads
and none runs through a box. They match `inhalt.md`; the app adds those from the
introductions and to the flashcards. The order makes sense: Boltzmann factor,
spectrum, modes, classical failure, occupation, the law from three factors, then
two parallel routes that meet in the last block.

**Does one find the way in and back out?** Yes, as far as the pictures go. Every
box has an arrow to open it. The path of levels is on top, with a button to the
level above: named on the laptop, an arrow in the toolbar on the phone. The
pictures end at the goal boxes; no opened goal and no course list is shown.

**Is the question of each unit complete and fitting?** On 15 of 16 boards yes:
complete, a real question, and tied to the boxes. Board 1 shows no question.
Board 15 now asks "Why must light be able to make an excited atom emit even more
light?", complete in two lines, on the German phone in three. The block answers
it: without such emission the balance fails in a very hot oven. The neighbouring
boards 13, 14 and 16 ask something else.

## Known points
- Board 1, both devices and languages: the course question "How hot is the Sun,
  and why does its light tell us?" is missing. The app shows none on the top
  level. The three boxes can be used without it.
- Board 1: the grey contents lines of Part I and Part II are cut with "…" in all
  four versions. The introduction's title runs over the pale curve, readably.
- Course and Part II share the name "Planck's radiation law". The path cuts
  names: on the phone course and part on all boards below the top, on the German
  laptop Part II on boards 9 to 16.
- Phone boards 8, 9, 13 and 14: two side arrows cross at the right edge. Their
  heads are clear, but one has to follow the lines.
- "Connecting Part I" and "The whole law" do not say that they hold the exam of
  their part, nor that the first is about the speeds in a gas. The flashcards
  come after these blocks, so the map places them after the exam.
- Board 4, English: "the same fraction of the ways" is clear only with the first
  box ("the ways open to the reservoir"). The German question reads well.
- Board 9 asks about height and area, while two of its goals are about the oven.
  Board 5 uses $\beta$ in a title without saying what it is.
- Board 15 asks why light "must" do this, but not under which condition; only the
  first box names the equilibrium. The third goal, when light becomes stronger,
  goes beyond the question.
- $g(f)=8\pi f^2/c^3$ breaks after the equals sign in all four versions, the
  formula for $\bar n$ on the German phone.
- Small grey text: about 9 to 10 px under the titles, 8 to 8.5 px for the arrow
  legend on the phone.

Result: confirmed
