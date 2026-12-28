# Chemistry, advanced course (Leistungskurs): reading of the course map on laptop and phone

Date: 26 December 2026. Readers: Claude Sonnet 5.6 for every picture and Claude Opus 5.6 for the judgement, both without tools and without the conversation of the authors. They took no part in building the map. No human learner was involved. Map state: `sha256:633a801018a000dfab5617e9dc0f0cf16ee57a1aeaf32c00257fdd598f36b5da`.

## What was looked at

Pictures of the real app with the real course. The map has 236 levels: the start, the grades or half-years, the folders and the building blocks. A program opened each of them in German and English on a laptop (1366 × 860) and a phone (390 × 844) and measured titles, boxes and arrows (`app/scripts/measureSchoolCourseMap.ts`). Sonnet 5.6 looked at all 974 pictures, among them a second picture of every level that is larger than the screen. Opus 5.6 looked at 60 pictures: every level the first reader had noted something about and the fullest levels of each screen and language.

| Screen | Language | Levels | Boxes | Arrows | Smallest title | Levels that scroll | Measured findings |
| --- | --- | --- | --- | --- | --- | --- | --- |
| laptop | German | 236 | 804 | 516 | 11 px | 0 | 0 |
| laptop | English | 236 | 804 | 516 | 11 px | 0 | 0 |
| phone | German | 236 | 804 | 516 | 13.2 px | 15 | 0 |
| phone | English | 236 | 804 | 516 | 13.2 px | 15 | 0 |

## First finding and its repair

An earlier look at this map found four things, which were repaired before this reading. The dots of a capital Ä, Ö or Ü at the start of a title were cut off. The numbered tasks of a paper stood in no order. On the phone the name of the level shown was cut, so that two levels with a similar name looked the same. The button that leads out of a level cut long names.

## Results

- **Does each level fit the screen?** On the laptop all 236 levels fit the screen in both languages; none scrolls, even with up to 15 boxes. On the phone 15 of the 236 levels in each language are longer than the screen and are read by scrolling down. The program reports 0 findings on both screens. The phone levels supplied in both views open at 110 % and can also be zoomed out to show the whole level (38 to 47 %).
- **Are the titles readable and complete?** In the pictures supplied, box titles are complete and wrap onto two or three lines instead of being cut. The smallest title measures 11 px on the laptop, which is small but legible, and 13.2 px on the phone. In the zoomed-out phone view titles are tiny, but that view is only an overview; the level opens at a readable size. Boxes at the lower edge of a long phone level are partly covered only until the learner scrolls.
- **Can one see what comes before what?** Yes. Arrows run left to right on the laptop and top to bottom on the phone, with visible arrowheads. On full phone levels such as Q1, Q3 and Upper secondary, long arrows run close together at the right, but arrows from different boxes keep separate lines and separate arrowheads, so each can be followed. Units without arrows, such as most of those in 'Extensions after Q3', have no order shown between them.
- **Can one find the way in and out?** Yes. Each box has an arrow symbol for going in, and each level shown has a button to the level above, a path at the top and a close button. On the phone the up button is a symbol without text in the bottom bar.
- **Are formulas set correctly?** No raw formula code appears in the pictures supplied, and the program reports 0 findings. 'SN1' and 'SN2' are written on the line without a subscript N, which is still understandable.
- **Are both languages complete?** Both languages have the same 236 levels, 804 boxes and 516 arrows, and no box title in the pictures supplied is left untranslated. A few English titles keep German abbreviations or terms ('LK', 'RGT', 'Abitur').

The first reader noted 16 points. The second reader looked at each of them and upheld 11; none of these keeps a learner from reading the map unless it is listed under "Must be corrected".

## Must be corrected

- none

## Known points

- Six English titles on the list keep the German course label 'LK', e.g. 'Analyze polyadditions (LK)'.
- One English title uses a German technical abbreviation: 'Apply the RGT rule'.
- On deep phone levels the shortened path can show two identical names, e.g. 'Extens… > Extens…'.
- Long arrows run close together on full phone levels, about 4 px apart when zoomed out, e.g. German Q3.
- Laptop titles go down to 11 px, and the line below them is smaller still, e.g. on 'Upper secondary'.
- 'SN1' and 'SN2' have no subscript, e.g. 'Distinguish SN1 and SN2 with reasons'.
- English spelling is mixed, e.g. 'Analyze polyadditions' but 'Analysing food'.
- On the laptop two arrows cross before the flashcard boxes, e.g. from 'Extensions with flexible timing' and 'Q4 · Revision and Abitur'.

Result: confirmed
