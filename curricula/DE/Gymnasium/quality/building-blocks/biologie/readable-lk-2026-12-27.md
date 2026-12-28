# Biology, advanced course (Leistungskurs): reading of the course map on laptop and phone

Date: 27 December 2026. Readers: Claude Sonnet 5.6 for every picture and Claude Opus 5.6 for the judgement, both without tools and without the conversation of the authors. They took no part in building the map. No human learner was involved. Map state: `sha256:bd7487f33278c76a1843eab6dd89872fd3200f81e4949eae1649e2ddb05ae6e7`. The complete reading saw map state `sha256:c7aafc3f6b614b0e80d14b9245a773f813a5a5c23fa2616efc966f13695efc27`. How the present map was compared with it stands under "Comparison with the map of the complete reading".

## What was looked at

Pictures of the real app with the real course. The map has 138 levels: the start, the grades or half-years, the folders and the building blocks. A program opened each of them in German and English on a laptop (1366 × 860) and a phone (390 × 844) and measured titles, boxes and arrows (`app/scripts/measureSchoolCourseMap.ts`). Sonnet 5.6 looked at all 574 pictures, among them a second picture of every level that is larger than the screen. Opus 5.6 looked at 64 pictures: every level the first reader had noted something about and the fullest levels of each screen and language.

| Screen | Language | Levels | Boxes | Arrows | Smallest title | Levels that scroll | Measured findings |
| --- | --- | --- | --- | --- | --- | --- | --- |
| laptop | German | 138 | 501 | 337 | 9.7 px | 0 | 0 |
| laptop | English | 138 | 501 | 337 | 9.7 px | 0 | 0 |
| phone | German | 138 | 501 | 337 | 13.2 px | 11 | 0 |
| phone | English | 138 | 501 | 337 | 13.2 px | 11 | 0 |

## First finding and its repair

An earlier look at this map found four things, which were repaired before this reading. The dots of a capital Ä, Ö or Ü at the start of a title were cut off. The numbered tasks of a paper stood in no order. On the phone the name of the level shown was cut, so that two levels with a similar name looked the same. The button that leads out of a level cut long names.

## Results

- **Does each level fit the screen?** On the laptop, none of the 138 levels scrolls in either language, and even the fullest level (13 boxes, semester Q2) fits, at 80 % zoom. On the phone, 11 of 138 levels scroll vertically in each language, and the other 127 fit. The scrolling levels open at a readable 110 %, and a button shows the whole level, for example Q2 at 44 %. The program reported 0 findings on both screens.
- **Are the titles readable and complete?** All box titles in the supplied pictures are complete and wrap onto two to four lines without being cut. The smallest title measures 9.7 px on the laptop, which is small but legible, and 13.2 px on the phone. Titles at the lower edge of a scrolling phone level are only covered until the learner scrolls, and the whole view shows them in full. One German level has two nearly identical titles, but both can be read and told apart.
- **Can one see what comes before what?** Yes. Arrows run left to right on the laptop and top to bottom on the phone, with visible heads that end at a box. On the phone, several arrows from one box share a line at the side, for example from 'Von der DNA zum Merkmal' in Q1, but each branch can be followed to its target. Boxes without arrows, such as those in 'Extensions after Q2', have no order shown between them.
- **Can one find the way in and out?** Every pictured level has a way out: a labelled button to the level above on the laptop, an up-arrow button in the toolbar on the phone, plus the path and a close button. Every box carries an arrow icon as the way in.
- **Are formulas set correctly?** No raw code is visible in the supplied pictures. The only formula-set text there, '4 500 m' in Abitur D, is correct and readable, though its font differs from the rest of the title.
- **Are both languages complete?** Both languages have the same 138 levels, 501 boxes and 337 arrows. No title in the wrong language appears in the supplied pictures.

The first reader noted 16 points. The second reader looked at each of them and upheld 16; none of these keeps a learner from reading the map unless it is listed under "Must be corrected".

## Must be corrected

- none

## Known points

- Nearly identical titles on linked boxes: 'Genommutationen aus Karyogrammen ableiten' with and without 'und Folgen unterscheiden' (E2, German).
- Different font inside a title: '4 500 m' in 'Abitur D' is set in a thin serif maths font.
- Shortened path on the phone: two entries both read 'Extension…' or 'Erweiterun…' on the unit levels below the extensions.
- Shortened path on the laptop: 'Extensions after …' loses the semester, for example above 'Species boundaries and hybridisation'.
- Small type on the fullest laptop level: Q2 opens at 80 %, with titles of about 9.7 px and even smaller sublabels.
- The whole view on the phone is only an overview: Q2 at 44 % has titles too small to read comfortably.
- Shared arrow lines on the phone: four arrows from 'From DNA to traits' (Q1) run on one line before they branch off.
- Mixed capitalisation in English titles: 'Compare and Evaluate Systematics Approaches' beside 'Deepen speciation mechanisms'.

## Comparison with the map of the complete reading

Since the complete reading the closing task of one building block has a new edition with the same title. The map was photographed again. Every measured value of every level is the same. Of 574 pictures 500 are identical to the pixel and 64 differ only in the smoothing of edges. Opus 5.6 looked at the other 10 in both versions:

- laptop-de-sekii-lk-ology-q2-64629143: All four boxes are slightly taller, with more space above and below the titles. Titles, arrows and positions are otherwise unchanged.
- laptop-de-sekii-lk-ology-q2-6616ef13-dea6b399: All three boxes are slightly taller. The titles are complete, and the arrows still end at the same boxes.
- laptop-de-sekii-lk-ology-q4-y-abitur: '4 500 m' in Abitur D is set in a different, slightly wider maths font. The title is complete and shows no raw code.
- laptop-de-start: Three chemistry course links were added to the row at the top. All six fit on one line; the box is unchanged.
- laptop-en-sekii-lk-ology-q4-y-abitur: '4 500 m' has a different, wider maths font and now wraps to a second line. The title is complete inside its box.
- laptop-en-start: Three chemistry course links were added at the top, in English. All six fit on one line; the box is unchanged.
- phone-de-sekii-lk-ology-q4-y-abitur: '4 500 m' in Abitur D is set in a different, slightly wider maths font. Line breaks are unchanged and the title is complete.
- phone-de-start: Three chemistry links were added, making three rows of links. The box moved down slightly and is fully visible.
- phone-en-sekii-lk-ology-q4-y-abitur: '4 500 m' in Abitur D is set in a different, slightly wider maths font. It still fits on one line.
- phone-en-start: Three chemistry links were added, making four rows of links. The box moved down and is fully visible; no link is cut.

The ten pictures differ only in box height, the maths font of '4 500 m' with one new line break, and added chemistry links. No title is cut or in the wrong language, no arrow is hidden or misdirected, no way in or out is lost, and no raw code appears.

Result: confirmed
