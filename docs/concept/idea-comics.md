# Idea comics

An idea comic shows the one idea a learning goal turns on, as a short conversation between a student learner (such as Mia, Leo, Amina or Noah) and the robot Pilot. Each comic has a public page and a printable sheet. Teachers find them through search engines, directories of open educational resources and AI assistants, and use them in class without an account and without knowing SkillPilot.

The comics are outreach. The sheet a teacher prints carries SkillPilot into the classroom, and its one job beyond the lesson is to lead back to SkillPilot and to make that step attractive (Product Owner, 14 December 2026).

## One comic, one learning goal

A comic belongs to exactly one learning goal, and a learning goal has at most one comic; not every goal needs one (Product Owner, 18 December 2026). The goal stays when a course is cut anew into building blocks or placed in another view, so its comic goes with it everywhere the goal appears. A building block has no comic of its own: its face is its big question, and where that question deserves a comic, the comic belongs to the goal that carries the idea. `scripts/comic_sets.py` refuses a manifest whose comic names no goal or a goal that already has a comic.

Inside SkillPilot a comic stands at its goal:

| Where | What |
| --- | --- |
| Learning map | A small comic mark on the goal's box. It is a hint and no link; the box opens the goal as before. |
| Goal card | The comic with its preview image and the printable sheet |
| Goal book | At its goal, on the page of the building block and in the PDF: the comic's title linking its page, the printable sheet, and in the PDF the page address for readers on paper. The book shows no comic image. |

An overview of all comics of a unit or building block belongs on the public comic pages, not into the map or the goal card.

## What a visitor gets

**The page** shows only what a visitor came for:

1. the title and one sentence that states the idea,
2. the printable sheet,
3. the comic,
4. Pilot's closing question with the answer behind a click,
5. the way on: the same goal with the SkillPilot coach, and the next comic of the unit.

Above the title a trail shows where the page belongs and leads up level by level:

> [SkillPilot](https://skillpilot.com/) › [Idea comics](https://skillpilot.com/comics) › [Linear Algebra](https://skillpilot.com/comics/linear-algebra/en) › [Systems of Linear Equations: Geometry and Elimination](https://skillpilot.com/comics/linear-algebra/u1/en) › Comic 1 of 7

The choice of a course and the overviews of a course and of a unit carry the same trail. Each name is the heading of the page it leads to, and the page itself stands last and is no link. Because the trail names the levels above, a heading names only its own page. On the long overview of a course the trail stays in sight while a visitor scrolls.

A step up leads to the place the visitor came from. From a unit and its comics the course opens at that unit. From the choice of a course the start page opens at its box for teachers, which offers the comics (`/#teaching`), and the browser's back button ends at the same place. A visitor who comes to a comic from a search engine or a printed sheet and follows "SkillPilot" from there begins at the top of the start page.

**The collection** (`/comics`) is the choice of a course. Each card names a course with the note of its manifest (`courseNote`) and the number of its comics, and shows three of them from different units. The courses of the visitor's own school system stand first: on the German page the subjects of the Gymnasium, on the English page Linear Algebra. The comics themselves stand one level below, in the overview of each course.

The pages follow the light or dark design a visitor has chosen in the application, and the setting of the device where nothing was chosen.

The text of the panels is available on request for readers who cannot see the image. Review marks, pixel sizes, unit codes and curriculum paragraphs do not belong on the page.

**The sheet** is a PDF of two pages that prints on A4 and on US Letter, because all content lies inside the area both formats share.

| Page | Content |
| --- | --- |
| 1 | The comic, and below it the invitation: a QR code beside the question "Your answer to Pilot's question?" |
| 2 | Notes for teachers: learning goal, the idea in one sentence, what students should know, a use in ten minutes, the closing question with its answer, where it fits, and the next comic |

The QR code resolves Pilot's closing question. Whoever scans it lands on the page with the answer open, and one step away from learning the goal with the coach. That is the pull toward SkillPilot: the comic ends on a question, and the answer lives on skillpilot.com.

## One manifest per unit

Everything published about the comics of a unit is read from one file, `oer-handouts.json`, beside the comic images of that unit. The list of all manifests is `scripts/config/comic-sets.json`. A further unit, course or language is a manifest entry and no code.

| Generated from the manifests | By | Kept in git |
| --- | --- | --- |
| A page per comic and language, overviews per unit and course, the choice of a course, the page for an unknown address | `scripts/generate_comic_pages.py` | No, built on deployment |
| Sitemap `comics/sitemap.xml` and catalog `comics/catalog.json` | `scripts/generate_comic_pages.py` | No |
| Printable sheets (`*.oer.pdf`) | `scripts/generate_comic_oer_pdfs.py` | No |
| The index the application links through (`app/src/generated/comicIndex.ts`) | `scripts/generate_comic_pages.py` | Yes |
| Web images of each comic (`web/` beside the originals) | `scripts/derive_comic_web_images.py`, by hand | Yes |

`scripts/deploy_comics.py` runs all of it except the image derivation as part of every application build. The generators use the Python standard library and call node with the application's `node_modules`: KaTeX sets the formulas, and the Chromium of the goal-book build prints the sheets. The image derivation needs Pillow and therefore runs by hand whenever an original is added or replaced; a test binds every derived image to its original by SHA-256.

## Formulas

Every formula in a text of a comic manifest is TeX between `$…$`, never an imitation with superscript characters or `e^(At)`. Pages and sheets show it set by KaTeX; the image description stays plain, because a screen reader reads it aloud. Fields only machines read (page title, description, Open Graph, structured data, sitemap, catalog, PDF metadata) carry the same authored source with its `$…$`. `scripts/check_course_formulas.py` holds every visible text of every comic to this rule and has KaTeX parse each formula; a formula KaTeX refuses also stops the build and names its text.

The pages are static files. The server delivers each one complete, so title, description, licence and structured data are in the first response and no script has to run. An address that names no comic answers 404. The application has no route for the comics and links to them with plain anchors. A package-consumer build of the application carries no comics: it gets the empty index `app/src/packageConsumer/comicIndex.ts` in place of the generated one, because the index names goals of the repository's curricula.

## Addresses

```text
/comics                                  the choice of a course
/comics/<course>                         the comics of one course
/comics/<course>/<unit>                  the comics of one unit
/comics/<course>/<unit>/<comic>          one comic
```

The first language of a course has the bare address, and every other language appends its two-letter code (`/comics/linear-algebra/u1/row-picture/en`). A last segment of two letters is therefore always a language, and no course, unit or comic may have a two-letter name. The choice of a course uses English for the bare address, because a visitor's language is unknown there.

An address is permanent once published. Printed sheets and directory entries point to it.

## Machine-readable description

The visible page stays small. What search engines, directories and AI assistants need stands in the head of each page and inside the files.

| Where | What |
| --- | --- |
| Page head | Title, description, canonical address, one `hreflang` link per language and `x-default`, `rel="license"`, a link to the PDF, Open Graph tags with a link preview image |
| Page head, JSON-LD | A schema.org `LearningResource`: name, description, language, licence, `teaches`, educational level, audience, position in its series, the image with its text alternative and digital source type, the PDF as `encoding`; and the breadcrumb trail |
| Overviews, JSON-LD | A `CollectionPage` with the list of its comics, for the collection the list of its courses, and the breadcrumb trail |
| `comics/sitemap.xml` | Every page with its language alternates and its image; named in `robots.txt` |
| `comics/catalog.json` | Every comic edition with page, sheet and licence, for agents that prefer one file |
| PDF, XMP | Title, description, keywords, language, licence (`cc:license`, rights statement), attribution name and address, digital source type |
| Web images, XMP | Title, text alternative, credit, the address of the comic page, digital source type |

Curriculum alignments (for example to the Common Core State Standards) are added to the structured data only after each one was checked against its official source.

## Images

The reviewed original of each comic (1512 × 2688 pixels) stays unchanged in the repository, bound by SHA-256 to its review record. It carries the mark of the image service in the white strip under the last panel.

What is published is derived from it: the page image (1080 × 1920, about 200 KB), a preview for overviews and a link preview image. The page image, the preview and the sheet show the frame signature of the manifest, `skillpilot.com`, in that strip (Product Owner, 14 December 2026). A manifest without `frame` publishes the images as they are.

That the images were made with a trained model is stated three times: in the visible line under each page and on each sheet, which names the image service; in the IPTC digital source type inside every published file; and in the structured data of each page.

## Licence

The sheet and the texts are CC BY 4.0, with the attribution line printed on the sheet. The licence claim is made for the sheet as a whole. Whether the comic image alone can carry a licence is left open on purpose, and nobody is asked not to take it out of the sheet.

A comic is made only from SkillPilot's own teaching texts, never from a third party's textbook or lecture. The Linear Algebra course is aligned with MIT 18.06 and keeps the vocabulary of that lecture.

## Adding comics

1. Put the reviewed images of a comic (one per language) beside the manifest of its unit and record their review in `comic-qa.json`.
2. Add the comic to `oer-handouts.json`: address name, learning goal, and per language the title, the idea, the closing question with its answer, the prior knowledge, the text alternative and the text of the panels.
3. Run `python3 scripts/derive_comic_web_images.py`, then `python3 scripts/deploy_comics.py`. The notes for teachers must fit on one page with a line to spare, because every build prints the sheets itself and may break a line differently.
4. Look at the result with `python3 scripts/preview_comic_site.py`.
5. Run `npm --prefix app run test:comic-site`.
6. Renew the M9 evidence of the building blocks concerned. A new comic, or a changed text of one, takes [M9](curriculum-quality-and-human-trial.en.md#sec-qa-learning-quality-m9) from its block until the path is read and the block is approved again. The level, the chats and the walk of the whole course keep their evidence (Product Owner, 23 December 2026).
    - A reader that took no part in making the comic reads the path again, with the texts and pictures in both languages. Every error is corrected and read once more. Then the block is approved again.
    - The comic's sentence in `content/skillpilot-comics-linalg` belongs to the reading, because the coach gets it once a learner has selected that package.

    The [renewal for U12 to U14](https://github.com/enpasos/skillpilot/blob/main/curricula/US/MIT_OCW/18.06-aligned/reviews/building-blocks/README.md#idea-comics-of-u12-to-u14-23-december-2026) shows both steps.

A new unit or course starts with its own manifest and a line in `scripts/config/comic-sets.json`.

## Being found

Search engines and AI assistants read the pages and the sitemap on their own. Directories and communities need one entry each, made by a person. An entry names the overview of a unit, not every comic.

| Reach | Step |
| --- | --- |
| Search engines | Register `comics/sitemap.xml` in Google Search Console and Bing Webmaster Tools |
| Worldwide directories | OER Commons, MERLOT; optionally a DOI through Zenodo for the collection |
| Worldwide communities | Places where teachers of the subject exchange material |
| German directories | OERSI, WirLernenOnline, Mundo |

These steps are the Product Owner's. The age limits of the AI services that run the coach do not hold the comics back: page and sheet need no account.

## Open

- Whether the comics may be embedded in other sites. Today every response forbids framing.
- Counting how many visitors arrive from a sheet. The sheet's links already carry `via=pdf` and its QR code `via=qr`; nothing counts them yet.
- A start page that greets a visitor who comes from a comic with the goal of that comic.
- The teacher notes of the first unit were written with AI assistance and await review by a person.
