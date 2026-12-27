# Biology, basic course (Grundkurs): reading of the course map on laptop and phone

Date: 27 December 2026. Readers: Claude Sonnet 5.6 for every picture and Claude Opus 5.6 for the judgement, both without tools and without the conversation of the authors. They took no part in building the map. No human learner was involved. Map state: `sha256:7064872fe1db45879a5ea69834a9d7e814931fe89794773d35a3119677787cb9`. The complete reading saw map state `sha256:cb055cdc61b032df89b3ff13fd89ab5f7345a20829e94e0bb8faeba2d6a19d5b`. How the present map was compared with it stands under "Comparison with the map of the complete reading".

## What was looked at

Pictures of the real app with the real course. The map has 74 levels: the start, the grades or half-years, the folders and the building blocks. A program opened each of them in German and English on a laptop (1366 × 860) and a phone (390 × 844) and measured titles, boxes and arrows (`app/scripts/measureSchoolCourseMap.ts`). Sonnet 5.6 looked at all 308 pictures, among them a second picture of every level that is larger than the screen. Opus 5.6 looked at 45 pictures: every level the first reader had noted something about and the fullest levels of each screen and language.

| Screen | Language | Levels | Boxes | Arrows | Smallest title | Levels that scroll | Measured findings |
| --- | --- | --- | --- | --- | --- | --- | --- |
| laptop | German | 74 | 266 | 190 | 12 px | 0 | 0 |
| laptop | English | 74 | 266 | 190 | 12 px | 0 | 0 |
| phone | German | 74 | 266 | 190 | 13.2 px | 6 | 0 |
| phone | English | 74 | 266 | 190 | 13.2 px | 6 | 0 |

## First finding and its repair

An earlier look at this map found four things, which were repaired before this reading. The dots of a capital Ä, Ö or Ü at the start of a title were cut off. The numbered tasks of a paper stood in no order. On the phone the name of the level shown was cut, so that two levels with a similar name looked the same. The button that leads out of a level cut long names.

## Results

- **Does each level fit the screen?** On the laptop, all 74 levels fit the screen in both languages without scrolling. On the phone, 6 of 74 levels in each language need scrolling, and the fullest level has 8 boxes. These levels scroll straight down, and the pictures ending in "-whole" show that each also fits when zoomed out. The program reported 0 findings on both screens.
- **Are the titles readable and complete?** The box titles in the supplied pictures are complete and wrap onto two or three lines instead of being cut. The smallest title measures 12 px on the laptop and 13.2 px on the phone, which is small but readable. Titles at the lower edge of a phone screen are partly covered only until the learner scrolls. One pair of English titles is hard to tell apart, but both are fully legible.
- **Can one see what comes before what?** Yes. Arrows run left to right on the laptop and mostly top to bottom on the phone, with arrowheads at the box they lead to. On the phone, longer arrows run beside the boxes and sometimes share a line, as in "Evolution and biodiversity", but each can be followed to its target. Boxes without arrows, such as "From nerve to muscle", have no stated order within their level.
- **Can one find the way in and out?** Every box shown has a small arrow icon for going in. The way out is a labelled button at the top left on the laptop and an arrow icon in the bottom bar on the phone, and the path above the map and a close button are also visible.
- **Are formulas set correctly?** The supplied pictures contain no formulas and show no raw code. The measurements report 0 findings, so there is no sign of a wrongly set formula.
- **Are both languages complete?** Both languages have the same 74 levels, 266 boxes and 190 arrows. The supplied pictures show no title in the wrong language.

The first reader noted 1 points. The second reader looked at each of them and upheld 1; none of these keeps a learner from reading the map unless it is listed under "Must be corrected".

## Must be corrected

- none

## Known points

- Two linked English titles are nearly the same: "Explain Protein Functions and Gene Chains for Traits" and "Explain Proteins and Gene Chains for Trait Expression".
- English titles mix capitalisation styles: "Connect Genetic Recombination and Biodiversity" stands beside "Gene flow and migration".
- Six phone levels per language open with the lower part off screen, for example "Semester Q3", where the last box is partly covered by the bottom bar.
- Long arrows on the phone run close together or share a line, for example the three from "How a gene pool changes".
- The path on the phone shortens higher levels, for example "Upper sec…" and "Evolution …" above "How a gene pool changes".
- Titles become very small when a full phone level is zoomed out, for example "Upper secondary" at 72 %.
- The way out on the phone is an icon without a label, while the laptop names the level above, for example "Semester Q2".
- Some boxes have no arrows and the map does not say when to take them, for example "Success rates at fertility clinics" in E2.

## Comparison with the map of the complete reading

Since the complete reading the closing task of one building block has a new edition with the same title. The map was photographed again. Every measured value of every level is the same. Of 308 pictures 270 are identical to the pixel and 33 differ only in the smoothing of edges. Opus 5.6 looked at the other 5 in both versions:

- laptop-de-sekii-gk-ology-q2-64629143: The four boxes are slightly taller, with more empty space above and below the text. Titles, arrows, icons and the way out are unchanged.
- laptop-de-start: Three chemistry course links were added to the row at the top. All six fit on one line; the box is unchanged.
- laptop-en-start: Three chemistry course links in English were added to the row at the top. All six fit on one line; the box is unchanged.
- phone-de-start: Three chemistry course links were added, making three rows of links. The box sits slightly lower and is still fully visible.
- phone-en-start: Three chemistry course links in English were added, making five rows of links. The box sits lower and is still fully visible.

The changes are only added course links on the start pages and slightly taller boxes on one level. No title is cut or in the wrong language, no arrow is hidden or misdirected, no raw code appears, and every way in and out is still there.

Result: confirmed
