# Chemistry, grades 8 to 10: reading of the course map on laptop and phone

Date: 26 December 2026. Readers: Claude Sonnet 5.6 for every picture and Claude Opus 5.6 for the judgement, both without tools and without the conversation of the authors. They took no part in building the map. No human learner was involved. Map state: `sha256:43b3d830695e52093ca77aa3965d22be0b238128ff2b2300f0b176ece1eebd49`.

## What was looked at

Pictures of the real app with the real course. The map has 93 levels: the start, the grades or half-years, the folders and the building blocks. A program opened each of them in German and English on a laptop (1366 × 860) and a phone (390 × 844) and measured titles, boxes and arrows (`app/scripts/measureSchoolCourseMap.ts`). Sonnet 5.6 looked at all 384 pictures, among them a second picture of every level that is larger than the screen. Opus 5.6 looked at 48 pictures: every level the first reader had noted something about and the fullest levels of each screen and language.

| Screen | Language | Levels | Boxes | Arrows | Smallest title | Levels that scroll | Measured findings |
| --- | --- | --- | --- | --- | --- | --- | --- |
| laptop | German | 93 | 311 | 219 | 9.1 px | 1 | 0 |
| laptop | English | 93 | 311 | 219 | 9.1 px | 1 | 0 |
| phone | German | 93 | 311 | 219 | 13.2 px | 5 | 0 |
| phone | English | 93 | 311 | 219 | 13.2 px | 5 | 0 |

## First finding and its repair

An earlier look at this map found four things, which were repaired before this reading. The dots of a capital Ä, Ö or Ü at the start of a title were cut off. The numbered tasks of a paper stood in no order. On the phone the name of the level shown was cut, so that two levels with a similar name looked the same. The button that leads out of a level cut long names.

## Results

- **Does each level fit the screen?** On the laptop 92 of 93 levels fit the screen in each language. Only Year 8, with 22 boxes, scrolls, and it has an overview button and a mini-map. On the phone 88 of 93 levels fit and 5 scroll downwards. The program reported 0 findings on both screens.
- **Are the titles readable and complete?** All box titles in the pictures supplied are complete; those at the lower edge of a scrolling level come into view by scrolling. The smallest title measures 9.1 px on the laptop, which is small but legible, and 13.2 px on the phone. In the zoomed-out phone view of Years 8 to 10 (26 to 30 %) titles are too small to read comfortably, but the levels open at 110 %.
- **Can one see what comes before what?** Yes. Arrowheads show the direction, from left to right on the laptop and from top to bottom on the phone. On the phone, long arrows run in separate tracks about 10 px apart at opening size, and arrows that share a track start at the same box or run in separate sections. In the zoomed-out view they are only a few pixels apart, but they can still be followed after zooming in.
- **Can one find the way in and out?** Every box has an arrow icon as the way in. The way out is a labelled button at the top left on the laptop and an unlabelled arrow icon in the toolbar on the phone; the path above the map also names the higher levels.
- **Are formulas set correctly?** No raw code is visible in the pictures supplied. The one formula seen in a box title, CO2, has a normal 2 instead of a subscript, but it remains understandable.
- **Are both languages complete?** Yes. Both languages have 93 levels, 311 boxes and 219 arrows, and no title in the wrong language appears in the pictures supplied.

The first reader noted 10 points. The second reader looked at each of them and upheld 4; none of these keeps a learner from reading the map unless it is listed under "Must be corrected".

## Must be corrected

- none

## Known points

- CO2 is written without a subscript, e.g. 'Explain fossil CO2 increase with the carbon cycle' in both languages.
- Long arrows on the phone run close together when zoomed out, e.g. Year 8 at 26 %.
- Titles are too small to read comfortably in the phone overview of large levels, e.g. Year 10 at 27 %.
- Laptop titles are small on full levels, e.g. 9.1 px in Years 9 and 10 at 76 %.
- Year 8 on the laptop opens with only part of its 22 boxes in view and much empty space at the top.
- One German word is split awkwardly on the phone: 'Reakti-onswärme' in 'Brennstoffe und Kohlenstoffdioxid'.
- The way out on the phone is an icon without a label, e.g. at the left of the toolbar in Year 8.
- The hint 'Vorbereitung zur Anwendung' also appears where there are no arrows, e.g. 'Abschlussarbeit'.

Result: confirmed
