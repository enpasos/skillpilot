# English editions of the goal images

## Purpose

Every main image of a learning goal exists in German and in English (Product Owner, 28 December 2026). Whoever uses
SkillPilot in English sees no German text in an image. From that day on a new or changed German image brings its English
edition with it.

This page describes what is recorded for an English image, how a package of images is entered, and the special cases. It
covers the goal images of the canonical Gymnasium subjects. Linear Algebra keeps the English files of its images in its own
record, `curricula/US/MIT_OCW/18.06-aligned/goal-visualization-qa.json`: 83 of its 115 images have one, and the other 32 show
only formulas, numbers and symbols (looked at one by one on 28 December 2026). The idea comics exist in both languages already.

## What is recorded

| What | Where |
| --- | --- |
| The English file | `<goal-id>.en.png` or `.jpg` in the folder of the German one, with the same bytes under `curricula/DE/Gymnasium/visualizations/` and `app/public/assets/goal-visualizations/` |
| Its small version for the learning map | `app/public/assets/map-pictures/`, made and compared by `scripts/make_map_pictures.py` |
| Its link | `urlEn`, `reviewStatusEn: "pilot"`, `titleEn`, `descriptionEn` and `altTextEn` of the `goal-visualization` link in the catalog |
| Its review | one record in the register of the subject, `curricula/DE/Gymnasium/quality/goal-image-editions/<subject>.json` |

A record names the goal, the SHA-256 of the German file and of the English file, those of the three German and of the three
English texts, the tool and its provider, every pair of German and English text, who made the image and who reviewed it (each
as a model with the name of its run), the date, the verdict and a note of what was checked. `formerTexts` keeps what the link
said in English before. An image without text to translate gets `"edition": "languageNeutral"` and no second file. It needs two
runs as well, one that says so and one that confirms it.

`npm --prefix app run check:goal-image-editions` compares the registers with the catalog and the files. It fails when

- a file is missing, or the German image, the English file or a text of the link has changed since the review,
- the reviewer is the run that made the image, or two images share one note,
- an English file has no record, another size in pixels or another format than its name says,
- an English file is the German one, serves two goals with different German images, or has a status that hides it,
- a link lacks one of its English texts, or they set other formulas between `$…$` than the German ones,
- a register is larger than 5 MiB, or earlier evidence does not read it (see below).

It also counts per subject how many images still lack an edition. A register with `"complete": true` refuses such gaps. Each
subject gets this mark with its last package.

## How an English image is made and reviewed

1. Write down every German text of the image with its English version: short school English in British spelling, with the
   technical terms of the goal's English text.
2. Replace only the text. A program drawing gets its text in the drawing program. Elsewhere the text is replaced locally in
   the picture, so that every other pixel provably stays. An image tool with the original as its template is for texts that
   cannot be replaced this way.
3. Keep the notation of the original: decimal point, narrow space in large numbers (54 321), raised dot, colon for a
   division, points as (2 | 4). Where German separates numbers with a semicolon, English takes a comma: [−2, 2]. Place-value
   charts read Th, H, T, O. Prompts contain no IDs and not the name SkillPilot.
   In the texts of the link a formula stands between `$…$` exactly where the German text sets it.
4. Save a JPEG of quality 90 in the size of the original, or a PNG where JPEG visibly harms fine lines. A transparent ground
   becomes white before the text is replaced: the goal card shows every image on white, and a JPEG keeps no transparency.
   Fifteen German images have such areas (counted on 28 December 2026).
5. Another run, which did not make the image and does not know the maker's notes, compares both images: every number, sign,
   arrow, axis, label and unit, German remains, the look at phone size, and the English alt text. Every image gets a verdict
   of its own.

An error of the German original is not copied. The English edition waits and the finding goes to the Product Owner.

## How a package is entered

`scripts/enter_goal_image_editions.sh <list.json>` enters a package and renews what names the new files or the bytes of a
catalog. The list has one entry per image: the fields of its record except `formerTexts`, the three English texts and the path
of the reviewed file. The digests are those of the review, so nothing enters that the reviewer did not see. The head of
`scripts/goal_image_editions.mjs` describes them.

The script can run again with the same list. An entry that changes an image already recorded names the present record in
`replaces`; the script prints the value it asks for. So an earlier list never takes a correction back. When a file or a text
changes, the entry also brings a new review, by another run and with a note of its own. When an image of the package shall not
enter after all, put the working copy back to `main` and run the script with the shorter list. An edition that already stands
on `main` is withdrawn by hand: its record, its files, `urlEn` and `reviewStatusEn` go, and the texts of `formerTexts` come
back into the link. Otherwise the block loses M9.

Its steps:

1. `goal_image_editions.mjs add` writes the record, the file to both places and the link. It writes nothing unless every image
   of the list passes the check. An image outside the list that no longer holds does not stop it.
2. `make_map_pictures.py` makes the small versions for the boxes of the learning map, a transparent ground in white as well.
3. The receipt of the Physics arrow check, which names the bytes of the Physics catalog, and the source inputs of the goal
   books of Chemistry and Biology, which name those of their catalogs.
4. The copies of the images that the backend serves, which are generated and lie outside Git, and the transparency inventory
   that reads them, `docs/legal/ai-transparency-inventory.json`.
5. In Mathematics the curriculum package, which embeds every image: contracts 1.3 and 1.5, digest and redistribution ledger.
6. The reports: units, blocks of Linear Algebra, blocks of the school courses, levels.

Before a package look at the open pull requests. When one changes the same catalog, wait there and take another subject. A
package holds 150 to 200 images of one subject.

Then run the checks of a curriculum change ([QA lanes](index.md)) and compare the levels and the number of blocks with M9
with `main`. For Mathematics the package run `scripts/run_curriculum_release_model_conformance.sh` belongs to it. Pull requests
skip the full standalone package, which is checked only after the merge. So start "Optional Package CI" on the branch by hand
when a package of Mathematics brings program drawings.

## What other evidence sees

An English edition has a review of its own, so no other evidence is renewed for it. The one exception is the completion pilot
of the dot product, see below.

- Evidence that binds a goal or a whole catalog reads the goal as it was before its English edition. The functions are
  `goalsBeforeEnglishImages` (`app/scripts/lib/goalsBeforeEnglishImages.ts`) and `goals_before_english_images`
  (`scripts/goals_before_english_images.py`). They take the former texts from the register. New evidence of this kind uses
  them too.
- The digest of a school block (`contentSha256`) reads its goals this way, so a block keeps M9 when its image gets an English
  edition. The address of the German image and its texts belong to the digest. So does an English text that no record covers yet.
- Other examples are the reviews of the learning units, the inputs of the Physics goal books, the evidence of earlier sprint
  goals and the earlier catalogs that the view generators replay.
- The frozen registry of the prerequisite reviews (`AGENTS.md` §2.2) counts a goal as unchanged when only its image got an
  English edition. The reviewed goal that it hands to other readings is the goal without the edition. An English edition
  without a register entry is an ordinary change of the goal.
- The same holds for the review status of a German image. Until 29 December 2026 the coach left out 79 approved images of
  Mathematics, Chemistry and Biology, because their links still had the status of an earlier stage, such as `candidate` or
  `draft`. They have `pilot` now, and `formerStatuses` in the register keeps the earlier status for the evidence that binds
  it. `check:goal-visualization-approval-coverage` fails when an approved image has a status that hides it.
- In Linear Algebra, whose blocks were read in both languages, the digest covers the English edition as before.

## Special cases

**Images without text in the learning map.** The English map shows a picture only where the link has an English edition
(`app/src/utils/goalMapPicture.ts`), so the box of an image without text stays without a picture during the series. Once all
registers are complete, a missing `urlEn` always means an image without text. The last package then lets the map show the
main image there.

**Program drawings of Mathematics.** For 44 images the package carries the proof that a program of the repository drew them.
Their English edition needs the same proof, or the package refuses it. The program
`curricula/DE/Gymnasium/quality/goal-visualization-review/math-english-drawings-20261228-renderer-v1/replay.py` covers the
labels of the German drawing and sets the English ones. A plan per image, `<goal-id>.json` beside it, holds areas, colours,
fonts and places. On dotted paper, on a grid line or for a formula at a new place an area names a piece of the German drawing
instead of a colour, and the program repeats that piece. Name a new manifest as second argument of the entry tool, for example
`manifest-20270104.json`. The tool names drawings without a plan before it writes anything. It records the new plans in the
manifest and registers its digest in `ENGLISH_MANIFESTS_BY_SUBJECT` of `scripts/curriculum_image_renderer_provenance.py`. The
manifests of earlier packages stay as they are. The licence note of a drawing in the manifest is the one of its image in the
catalog, and the redistribution review refuses any other.

**The measuring strip** (`2c97548a`) is rendered from an SVG of the assessments. Its English edition needs an English SVG and,
in its `.en.prompt.md`, the same lines about source, command and digests as in the German `prompt.de.md`. The entry tool keeps
what stands below its own text there. So write these lines into the file first and enter the image then.

**The completion pilot of the dot product** (`3016ec37`). The profile
`curricula/DE/Gymnasium/completion-profiles/math-dot-product-projection.json` binds this goal as a whole, and the server
reads it without the register. The package with its English edition therefore adds a short review note beside
`curricula/DE/Gymnasium/quality/assessment-completion/math-dot-product-projection-2026-12-25.md` and gives the profile a new
revision with this note and the new `scopeRevision`. `CompletionCatalogTest` checks it.

**The film in the README.** `docs/readme/learning-path.en.webp` walks along the path to `00245a43` and shows the small pictures
of its boxes and the image of `af3d6bff`. When one of them changes, `npm --prefix app run render:goal-path-previews` draws the
film anew. The command needs ffmpeg and a running backend, whose address it takes as its argument. It also writes the previews
under `app/public/path-previews/`. Commit those only when they look different.

**Origin beside the image.** For Mathematics the entry tool writes `<goal-id>.en.prompt.md` beside the image. The package reads
the goal, the file, the address and the provider of the original there.

**C2PA markers.** An image tool may put a C2PA marker into its files. Saving the picture after a local replacement removes it.
The transparency inventory therefore counts the markers of the German and of the English files separately, and the register
names the tool of every English image.
