# Chemistry, basic course (Grundkurs): reading of the course map on laptop and phone

Date: 26 December 2026. Readers: Claude Sonnet 5.6 for every picture and Claude Opus 5.6 for the judgement, both without tools and without the conversation of the authors. They took no part in building the map. No human learner was involved. Map state: `sha256:7fb3aa3c6f165238ef1e5952e24d8ec6b6c24325f0e3f9ebcde631eb8270f974`.

## What was looked at

Pictures of the real app with the real course. The map has 91 levels: the start, the grades or half-years, the folders and the building blocks. A program opened each of them in German and English on a laptop (1366 × 860) and a phone (390 × 844) and measured titles, boxes and arrows (`app/scripts/measureSchoolCourseMap.ts`). Sonnet 5.6 looked at all 376 pictures, among them a second picture of every level that is larger than the screen. Opus 5.6 looked at 44 pictures: every level the first reader had noted something about and the fullest levels of each screen and language.

| Screen | Language | Levels | Boxes | Arrows | Smallest title | Levels that scroll | Measured findings |
| --- | --- | --- | --- | --- | --- | --- | --- |
| laptop | German | 91 | 308 | 216 | 12.8 px | 0 | 0 |
| laptop | English | 91 | 308 | 216 | 12.8 px | 0 | 0 |
| phone | German | 91 | 308 | 216 | 13.2 px | 6 | 0 |
| phone | English | 91 | 308 | 216 | 13.2 px | 6 | 0 |

## First finding and its repair

An earlier look at this map found four things, which were repaired before this reading. The dots of a capital Ä, Ö or Ü at the start of a title were cut off. The numbered tasks of a paper stood in no order. On the phone the name of the level shown was cut, so that two levels with a similar name looked the same. The button that leads out of a level cut long names.

## Results

- **Does each level fit the screen?** On the laptop none of the 91 levels needs scrolling in either language, and the fullest level with 11 boxes fits at 106 %. On the phone 6 of 91 levels per language scroll, for example the top level, E1 and E2. They open at a readable 110 % and continue downwards in one column. The zoomed-out view shows all of such a level at once, down to 52 % for the 11 boxes.
- **Are the titles readable and complete?** All box titles in the pictures supplied are complete, wrapped over up to four lines and not cut. The smallest measured title is 12.8 px on the laptop and 13.2 px on the phone, which is small but readable. On the phone the last visible box can lie partly under the lower bar when a level opens, and scrolling brings it into view.
- **Can one see what comes before what?** Yes. Arrows run left to right on the laptop and downwards on the phone, with visible heads that end at a box. On the laptop top level the long arrow from Q1 wraps to Q2 in the second row and can be followed. On the phone, longer links run beside the boxes; in E1 two arrows from the first box share one line before they branch off, but both targets are clear. Boxes without arrows, such as 'Carbon goes round', simply have no stated order.
- **Can one find the way in and out?** Every level shown has the path at the top and a close button. The way up is a labelled button on the laptop and an arrow icon in the lower bar on the phone. Each box carries a small arrow that marks the way in.
- **Are formulas set correctly?** No raw code appears in any picture supplied, and the measurement reports no findings. The pictures supplied contain hardly any formula notation beyond 'pH', so they say little about how formulas are set.
- **Are both languages complete?** German and English both have 91 levels, 308 boxes and 216 arrows. In the pictures supplied, titles, labels and controls are in the right language throughout.

The first reader noted 0 points. The second reader looked at each of them and upheld 0; none of these keeps a learner from reading the map unless it is listed under "Must be corrected".

## Must be corrected

- none

## Known points

- Six phone levels per language need scrolling, for example E1 with 10 boxes.
- On the phone the last visible box is partly covered by the lower bar on opening, for example 'Halbjahr Q3' on the top level.
- The zoomed-out phone view is too small for comfortable reading, for example 52 % on the top level; it serves as an overview only.
- On the phone two arrows from 'Rechnen mit Stoffmengen' in E1 share one line before they branch to 'Reinheit und Ausbeute' and 'Konzentration und pH-Wert'.
- Long paths on the phone shorten the names of higher levels, for example 'E1 · Einführ…' and 'Rechnen m…'.
- Some German titles are hyphenated at line ends, for example 'Oxidati-onszahlen' and 'pH-/Wert' in E1 on the laptop.
- Some boxes have no arrows and so no stated place in the order, for example 'Energie aus Reaktionen' in Q2.
- English spelling is mixed, for example 'Oxidising alcohols' beside 'Interpret gas behavior'.

Result: confirmed
