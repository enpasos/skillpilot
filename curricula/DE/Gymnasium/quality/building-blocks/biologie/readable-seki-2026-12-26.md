# Biology, grades 5 to 10: reading of the course map on laptop and phone

Date: 26 December 2026. Readers: Claude Sonnet 5.6 for every picture and Claude Opus 5.6 for the judgement, both without tools and without the conversation of the authors. They took no part in building the map. No human learner was involved. Map state: `sha256:b9ba5b2072b49b3117d222181511ed2c9baf29ddc1f0f104e6692d981b1da8d2`.

## What was looked at

Pictures of the real app with the real course. The map has 93 levels: the start, the grades or half-years, the folders and the building blocks. A program opened each of them in German and English on a laptop (1366 × 860) and a phone (390 × 844) and measured titles, boxes and arrows (`app/scripts/measureSchoolCourseMap.ts`). Sonnet 5.6 looked at all 389 pictures, among them a second picture of every level that is larger than the screen. Opus 5.6 looked at 48 pictures: every level the first reader had noted something about and the fullest levels of each screen and language.

| Screen | Language | Levels | Boxes | Arrows | Smallest title | Levels that scroll | Measured findings |
| --- | --- | --- | --- | --- | --- | --- | --- |
| laptop | German | 93 | 375 | 261 | 11.3 px | 0 | 0 |
| laptop | English | 93 | 375 | 261 | 11.3 px | 0 | 0 |
| phone | German | 93 | 375 | 261 | 13.2 px | 9 | 0 |
| phone | English | 93 | 375 | 261 | 13.2 px | 8 | 0 |

## First finding and its repair

An earlier look at this map found four things, which were repaired before this reading. The dots of a capital Ä, Ö or Ü at the start of a title were cut off. The numbered tasks of a paper stood in no order. On the phone the name of the level shown was cut, so that two levels with a similar name looked the same. The button that leads out of a level cut long names.

## Results

- **Does each level fit the screen?** On the laptop all 93 levels fit without scrolling in both languages, including the fullest one, Year 6 with 15 boxes at 95 %. On the phone 9 of 93 levels in German and 8 of 93 in English need scrolling. In the phone pictures supplied the boxes stand in one column, so the learner only moves downwards, and the whole-level view shows everything at once.
- **Are the titles readable and complete?** No box title is cut in the pictures supplied, and the program reports 0 findings on both screens. The smallest title measures 11.3 px on the laptop and 13.2 px on the phone, which is small on the laptop but readable. Long titles wrap onto two or three lines, sometimes with a hyphen. Titles at the lower edge of the phone screen are only covered until the learner scrolls.
- **Can one see what comes before what?** Yes. The arrows have clear heads, end at boxes and show the same order on laptop and phone in the levels supplied. On the phone, several arrows from one box share a line at the side, for example from 'A bean germinates' in Year 5, but each branch ends in its own arrowhead and can be followed. Boxes without arrows have no stated order.
- **Can one find the way in and out?** Each level shown has the path at the top and a way up: a named button on the laptop, an arrow icon in the toolbar on the phone. Each box has an arrow icon for going in, and a cross closes the map.
- **Are formulas set correctly?** The pictures supplied contain no formulas and show no raw code. The program reports 0 findings, so nothing points to a wrongly set formula in the other levels.
- **Are both languages complete?** Both languages have the same 93 levels, 375 boxes and 261 arrows. In the pictures supplied, titles, labels and controls are all in the right language.

The first reader noted 0 points. The second reader looked at each of them and upheld 0; none of these keeps a learner from reading the map unless it is listed under "Must be corrected".

## Must be corrected

- none

## Known points

- Laptop titles are small on the fullest levels: 11.3 px is the smallest, and Year 6 and Year 8 open at 95 %.
- The whole-level view on the phone is only an overview: Year 6 shrinks to 38 % and its titles are hardly readable there.
- Arrows from one box share a line on the phone, for example the four side arrows from 'A bean germinates' in Year 5.
- Two arrows from different boxes end close together on the phone, for example at 'The hidden life of fungi' in Year 7.
- Some titles are hyphenated, for example 'Chromoso-menbild' in Klasse 10 on the laptop and 'identi-fication' in English on the phone.
- Many boxes have no arrows, so their order is left open, for example 'Species on our doorstep' in Year 6.
- The way up on the phone is an icon without a name, unlike the named button on the laptop.
- Capital letters in English titles are not uniform: 'Wild and Useful Plants' stands beside 'Document and evaluate observations'.

Result: confirmed
