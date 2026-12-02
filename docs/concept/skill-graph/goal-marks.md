# Goal Marks: Kind and State

**Status: Product Owner decisions of 1 December 2026, implemented.** Every
learner-facing goal, unit and section in the Cockpit has one mark. The same
mark appears in the goal tree, on the learning map with its rails and search
results, on the goal card and in the tree's header counter. The learning focus
region is shown by intensity alone, on every one of these surfaces alike
(section 5). This page states the scheme, the decisions behind it and where it
lives in the code.

## 1. Two channels

A mark carries two pieces of information on two separate channels.

- **The glyph says the kind.** No state ever replaces it.

  | Kind | Glyph (Lucide) |
  |---|---|
  | Subject goal | `Target` |
  | Opening | `Signpost` |
  | Assessment or exam | `ClipboardList` |
  | Deck | `GalleryVerticalEnd` |
  | Learning unit or section | `Layers3` |

  Every grouping node has the same glyph. After the conversion to units every
  goal lies in a unit, and the few grouping nodes above the top units (a stage
  or a phase, for example) use the same glyph as the units (Product Owner,
  1 December 2026).

- **Colour and a small badge at the lower right say the state.** The badge's
  shape carries the state also without colour, for colour-blind readers and in
  grayscale print.

Before this decision a check or a paper plane replaced the glyph, so four
passed kinds looked the same, and an open goal was drawn in red on the map
but in gray in the tree.

## 2. States

| State | Glyph colour, light / dark | Badge | Accessible name |
|---|---|---|---|
| open | ink `#475569` / `#cbd5e1` | none | "Prüfung, noch offen" |
| active | amber `#b45309` / `#fbbf24` | filled paper plane (`Send`) | "Prüfung, aktiv" |
| own evidence | green `#059669` / `#34d399` | filled disc with a check | "Fachziel, direkt nachgewiesen" |
| credited | gray `#525252` / `#a3a3a3` | open ring with the same check | "Fachziel, fachlich angerechnet" |
| unit or section, partly done | ink | pie: green own share, gray credited share | "Lerneinheit, 6 von 11 mit Nachweis: 5 direkt nachgewiesen, 1 fachlich angerechnet, 5 offen" |
| unit or section, complete | green or gray | disc with check if all evidence is the learner's own, ring with check as soon as one goal is credited | "Lerneinheit, abgeschlossen: alle Ziele direkt nachgewiesen" or "… teils fachlich angerechnet" |

Own evidence is the learner's own successful result for that goal. A credit
means that assessed work on another goal is documented evidence for this one.
Units and sections have no result of their own: their badge is derived from
the atomic goals below them, with the same counts as the tree's progress bar
and the box on the map.

## 3. The matrix

The matrix is rendered from the component itself, light and dark.

![Goal marks: kind by state, on a light and a dark background](assets/goal-marks-matrix.png)

## 4. Decisions

The Product Owner approved the scheme on 1 December 2026 together with these
decisions:

1. **Active wins.** When a goal is active and already has evidence, the paper
   plane is shown; the accessible name carries both ("Fachziel, aktiv, direkt
   nachgewiesen").
2. **Credit is a shape, not only a colour.** The open ring distinguishes a
   credit from the filled disc of own evidence.
3. **Units and sections show their share as a pie badge everywhere.** The
   tree keeps its progress bar for now, at the right end of the row.
4. **One glyph for every grouping node** (`Layers3`), see section 1. The
   mapping from kind to glyph lives in one function.
5. **The focus region shows by intensity alone** (variant C, decided later
   the same day; it replaces the sky line at the rows). Inside the focus the
   titles are strong; outside it every glyph is pale and every title regular
   and gray, while the badge keeps its state colour. Section 5 gives the rule
   and its values.
6. **"Not yet reachable" is not shown**, and never as a lock: browsing and
   direct assessment stay open.
7. **The goal card counts a unit like tree and map**, own evidence and credit
   together, instead of an amber bar of own evidence only.

In addition:

- **No mark is ever red.** Only successes are stored, so a goal or unit has no
  state that red could show. Red appears only apart from the marks: failure
  messages (loading, saving), irreversible deletion, the "Noch nicht gewusst"
  answer in card practice, a large lag on the plan dial, and the dotted arrow
  of a backward dependency (Rückgriff) on the map, which marks the course's
  order.
- **One green**: `#059669` light, `#34d399` dark, also for the progress bars.
- **Light colours have at least 3:1 on white.**
- **The learning map's board follows the dark mode**; before, it stayed white.
- **Section certification stays a separate seal** beside the unit title. The
  mark counts only the goals; progress of goals and the certification of a
  section are never one sign.

## 5. The learning focus region

The learner sets a learning focus: a goal, a unit or a section. The focus
region is everything under it; the rest lies outside. The Product Owner
decided on 1 December 2026 to show the region by intensity, never by another
hue, with a very clear difference, and uniformly in the tree, on the map's
boxes, on the rails, in the map's search results and on the goal card
("Variante C").

| | Light | Dark |
|---|---|---|
| Glyph and badge inside | as without a focus | as without a focus |
| Glyph outside, every state (open, active, own, credited, units) | `#76869c` | `#718197` |
| Badge outside | unchanged shape and state colour | unchanged shape and state colour |
| Title inside | `#0f172a`, weight 600 | `#f1f5f9`, weight 600 |
| Title outside | `#5a697f`, weight 400 | `#91a0b5`, weight 400 |
| No focus set, or an entry that contains the focus | as without a focus | as without a focus |

The figure is rendered from the component itself, light and dark.

![Goal marks inside and outside the learning focus, on a light and a dark background](assets/goal-marks-focus-region.png)

- **No line at the rows.** The sky line at the left of the rows in the focus
  is gone; the title's weight is the second channel. The sky dot stays at the
  focus root in the tree (the control that sets the focus) and in the tree's
  header.
- **Inside means strong.** A goal with evidence inside the focus keeps a
  strong title; the gray title of passed goals is gone there.
- **The goal card** shows the same mark and one line of text: "Im Lernfokus:
  <Titel des Fokus>" with the sky dot, or "Außerhalb des Lernfokus" (English
  "In the learning focus: …", "Outside the learning focus").
- **The map** draws a box outside the focus also with a neutral left edge in
  place of the kind's colour. Its selection spotlight, the fade of boxes not
  connected to the selected box, stays a transient fade of whole boxes and is
  not the region.
- **The rails** name a goal the map does not show by its place line ("Nicht
  auf dieser Karte"); its title follows the region like every other title.
- **One region for all surfaces.** It is computed once over the goals and
  children the tree shows. A row that stands in for a focus the view does not
  show (the tree's sky dot at a unit around a hidden section) is the region's
  root. The map carries the region onto its own hierarchy: an entry below one
  inside is inside, and a unit of the map that contains the focus looks as
  without a focus.

## 6. Accessibility

- Every mark is an image with an accessible name of kind and state. The same
  text is its tooltip.
- Inside a control that already has a name (the goal card's button that sets
  or reveals the active goal, the header counter, a search result) the mark is
  decorative and the control carries the state as its description.
- The badge's shape distinguishes the states without colour: no badge, paper
  plane, filled disc, open ring, pie.
- All state colours reach at least 3:1 on white and on the dark board.
- The focus region keeps the floors on every surface, hovered and selected
  rows, boxes and entries included: the pale glyph at least 3:1 (the lowest
  values are 3.0:1 on a hovered tree row in light and on a hovered rail entry
  or search result in dark), a title at least 4.5:1 (lowest 4.5:1 at the same
  places), and every state colour of a badge at least 3:1.
- Every goal entry carries its region in its accessible description ("Im
  Lernfokus" or "Außerhalb des Lernfokus"): the tree row's mark, the map box,
  the rail entry and the search result; the goal card says it in its visible
  line. An entry that contains the focus has none.
- The badge overhangs the glyph's box by a quarter at the lower right, so the
  layout keeps the glyph's size: 14 px on the rails, 16 px in the tree and
  header, 18 px on the map boxes, 28 px on the goal card. At 14 px a very
  small share of a pie is drawn at no less than 8 percent of the circle, and a
  set that is not complete is drawn at no more than 92 percent, so that a
  started unit never looks untouched and an unfinished one never looks done;
  the accessible name gives the exact counts.

## 7. One component

- [`GoalMark.tsx`](https://github.com/enpasos/skillpilot/blob/main/app/src/components/GoalMark.tsx)
  draws the glyph, cuts the badge's place out of it with a mask and draws the
  badge.
- [`goalKindMarks.ts`](https://github.com/enpasos/skillpilot/blob/main/app/src/components/goalKindMarks.ts)
  holds the pure `resolveMarkState()`, which turns kind, result, credit,
  active goal, counts and focus region into state, the state's tone, the
  glyph's tone, badge and name, and `markGlyphFor()`, the one mapping from
  kind to glyph.
- [`focusRegion.ts`](https://github.com/enpasos/skillpilot/blob/main/app/src/utils/focusRegion.ts)
  computes the focus region over a hierarchy (`buildFocusRegions`).
  `LearnerView.tsx` computes it once for the tree, the map and the goal card.
- The tones are CSS tokens `--mark-*` in
  [`index.css`](https://github.com/enpasos/skillpilot/blob/main/app/src/index.css)
  for light and dark mode, with `--focus-ink-inside` and `--focus-ink-outside`
  for the titles of the focus region. The map's board has its own `--lum-*`
  tokens for surfaces and lines in `learningUnitMap.css`, which also follow
  the dark mode.
- Users: the tree (`CompetenceTree.tsx`), the map boxes (`MapNode.tsx`), the
  rails (`OutsideConnectionRails.tsx`), the map search results
  (`LearningUnitMap.tsx`), the goal card (`GoalCard.tsx`) and the header
  counter (`LearnerView.tsx`). A credited goal's mark sits inside the tooltip
  that explains the credit (`CompletionWaiverIcon.tsx`).
- The test hooks stay: `learning-map-direct-evidence`,
  `learning-map-credited-evidence`, `completion-tree-direct-evidence`,
  `completion-tree-waiver`, `completion-goal-card-*`. They follow the result,
  not the badge, so an active goal with evidence keeps its evidence hook. A
  mark also states `data-mark-kind`, `data-mark-state`, `data-mark-badge`,
  `data-mark-region` and, on its glyph, `data-mark-glyph`; a goal entry states
  `data-focus-region`.
- `npm --prefix app run test:goal-marks` checks kind × state: the glyph in
  every state, the badge, the accessible name, the tones (no red, at least
  3:1, one green) and the identical check of disc and ring; and the region
  rule for every kind × state inside and outside the focus: the pale glyph,
  the unchanged badge, the contrast floors on every surface and no other hue.
  The browser tests of the tree (`testLevelCompletionBrowser.ts`,
  `testLearnerViewStartupUi.ts`) and of the map
  (`testNativeLearnerMapUi.ts`: boxes, rails, search, goal card) check that
  inside and outside differ in the glyph's tone and the title's weight on the
  rendered page.

## 8. What a mark never does

A mark is display only. It reads results and the backend's credit and never
writes mastery, never shows a lock and never stands for a section's
certification. Persisted goal results remain the only source of progress.
