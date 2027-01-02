# AGENTS.md – Skill Graph Memory & Design Guide

## Work order of 22 December 2026 · Mathematics and Physics up to M9

The Product Owner ordered M9 for both school subjects, the
level of the Linear Algebra course, and asked for an effective and efficient
procedure. Claude leads the work and may delegate to Codex. The procedure is
Claude's [working plan](docs/dev/m9-mathematik-physik.md): a trial run on the
five Path B blocks, then upper secondary half-year by half-year from E1 to Q3
with Mathematics and Physics side by side (Product Owner, 23 December 2026;
within a half-year GK before the LK core), then lower secondary and the
extensions. The lessons are the largest gap. A lesson with
a worked example stands beside the exercises in
`curricula/DE/Gymnasium/materials/`, never in the goal description, because a
changed description needs new M7 reviews. Bundle whole folders or half-years
in one pull request and keep one reading, one approval and the chat record
per block. One continuous walk per half-year, with a pause in every block,
serves criterion 4. The state per block is computed in
`docs/qa-ci/status/school-building-block-quality-status.json`
(`npm --prefix app run report:building-block-quality`), the evidence lies in
`curricula/DE/Gymnasium/quality/building-blocks/`.

The same day the Product Owner decided that he approves no paths or stories
in this work. He looks at samples of what is built, so every delivery ends
with links he can open. This replaces the path approval of 15 December 2026.
He set no usage limit and asked for efficient work. On 26 December 2026 he approved in advance everything that is
sensible and necessary on the way to M9 in both subjects, without questions back, and examines the result closely.
Each pull request therefore lists what leaves a course and why. Merging, publishing and deployment stay with him.

Lessons are built: `goalLessons` in `curricula/unit-learning-materials.json`
names the files (`materials/<subject>/lessons/`), each lesson with `de` and
`en`. The coach gets the lesson appended to the description of the goal being
taught (`CoachStateProjection`), never for goals on offer or an assessment.
The Cockpit loads it when a goal is opened (`/api/ui/goal-lessons/{goalId}`)
together with the shared exercise (`/api/ui/goal-exercises/{landscapeId}/{goalId}`),
so neither enters the application bundle. A changed lesson changes the
digest of its block.
`npx tsx scripts/schoolBuildingBlockPacket.ts --out <dir> --block <id>` in
`app/` writes the packets for an independent reader.

Grades 5 to 10 and the upper secondary from E1 to Q3 are built since 25 December 2026: 406 blocks with
lessons, exercises, closing tasks and the readings of path, level and approval. In Mathematics these 244 blocks and the
48 extensions have M9 since 27 December 2026. In Physics the 86 of the upper secondary have it since the same day,
the 76 of grades 5 to 10 and the 61 extensions since 28 December. Three blocks of grade 10 are new, for requirements of
the KMK standards of 2024. The new closing tasks of grades 5 to 10 and the goals the catalog lacked
stand in the views without a Land first. The quality status requires every closing task of the
course there (`courseTaskGoalIds` in `generateCurriculumQualityStatus.ts`). A Land view owes such a
task its complete route once it places it.

**Older tasks leave the course without a Land (25 December 2026).** Once every block of a half-year or grade closes
with its own task, the older tasks that examine the same goals a second time leave the views without a Land.
In the introductory phase these are 35 Mathematics and 34 Physics tasks,
from Q1 to Q3 another 45 and 36, and since 26 December 2026 another 85 and 73: 152 of grades 5 to 10 and six of
Q1 and Q3 whose last goals the closing tasks of those grades cover (`withdrawn-national-tasks-20261225.json`).
In Mathematics 27 single Abitur tasks of Q4 and the extensions followed the same day, because a complete paper for the
basic and one for the advanced course now stand in Q4 (`papers` in `canonical-course-mathematik.json`, 80 and 100 points).
A complete paper requires the subject's opening only and credits no goal. On 27 December 2026 another 31 tasks of the
Mathematics extensions left, 26 practice tasks and five former closing tasks, because every extension closes with its own task now.
In Physics the complete paper of the basic course replaced its two single proposals the same day, and grades 5 to 10 end
with a final paper of four tasks since 28 December 2026. The last 67 older tasks left that day too: those of the
extensions, the eight single Abitur tasks of the advanced course and `d0eb16e9` of Q3, whose last goal, Bohr's
postulates, a closing task examines now. The withdrawn tasks stay in the catalog, in the Länder and as stored results,
and a stored plan is read without them.
**Whole courses (26 December 2026).** The requirements of the KMK standards (Mittlerer Schulabschluss for grades 5 to 10)
and of the IQB for upper secondary Mathematics stand with their goals in `scripts/config/canonical-course-mathematik.requirements.json`.
Every folder of grades 5 to 10 and of the basic course has a question of its own and a last block whose closing task brings the answers of the others together. Such a task may
require goals of other blocks without examining them (`alsoRequires` in `scripts/config/mathematics-course-tasks.json`).
A new edition of a closing task has its own ID, and the former one goes into the archive of the catalog.
The basic course of Mathematics is the first school course with M8 and M9 (26 December 2026): 92 blocks, 17 folders, a
complete paper, a reading of the map and one of the whole course, and the walk in chat with every transition, the paper
and the free route, each with and without AutoPilot. Grades 5 to 10 of Mathematics followed on 27 December 2026: 118
blocks, nine folders and a final paper after grade 10 on the scale of the Mittlerer Schulabschluss (60 points). The
comparison with the standards brought ten goals and seven blocks, among them spreadsheets, dynamic geometry, simulation
and planning a survey. These goals stand in no Land view yet and name the Länder in which all their prerequisites apply.
A practice row with `closesTerm` comes after every block of its grade. The advanced course followed the same day as the
third and last course of Mathematics: 174 blocks with 48 extensions, 37 folders and a paper of 100 points that needs no
extension. All three courses stand under "Lernkarte erkunden", and CI stops a change by which one loses M8 (`courseFloors`).
The basic course of Physics is the first course of Physics with M8 and M9 (27 December 2026): 57 blocks, four folders and a
paper of four tasks with 30 points each, of which the learner works three. The comparison with the KMK standards of 2020
brought seven goals on research, argument and judgement in two blocks of E2. As in Chemistry each task of a paper is an exam
goal of its own, and it may require only goals that belong to its course. The advanced course of Physics is the last of the
six (28 December 2026): 147 blocks with 61 extensions, 28 folders and a paper of four tasks with 40 points each, of which
the learner works three. No part of it needs an extension. A Physics closing task names under
`taskPreparationIds` what it needs from earlier blocks, and a replaced edition stays with its block under `withdrawnPracticeIds`.
**Dissolved folders (27 December 2026).** Three folders of the Mathematics extensions held parts that need nothing from
each other: "Flächen und Mittelwerte", "Messprofile und Näherungen" and "Räumliche Körper und ihre Projektionen". They
are dissolved, and what they held stays in the course. How a stored plan reads such a folder stands under "Dissolving a
folder" in "Folders above blocks".

The learning flow of `S1.06` without a Land rests on the M9 of its four blocks since then (`nationalBlocks` in
`app/scripts/lib/learningFlowInventory.ts`).

## Work order of 23 December 2026 · Chemistry up to M9

Chemistry takes the same way, side by side with
Mathematics and Physics and led by its own [working plan](docs/dev/m9-chemie.md). The canonical
course is cut in `scripts/config/canonical-course-chemie.json` (273 blocks, 492 goals). The basic
level of the KMK standards decides the GK, the elevated level the LK core, everything else is an
extension: the Land counts for the Chemistry GK are known to be too high. The five views without a Land
follow this cut since 23 December 2026, and stored plans stay valid. Each Land has its own Chemistry view
for every stage, because a course without a Land never serves a Land (`CompositionViewServiceTest`). A goal
the Land's curriculum does not name is a preparation there and is learned where the course needs it. A plan that
already holds such a goal keeps it (`former-preparations-20261217.json`). A cluster with no goal in the learner's learning basis is no target
(`LearnerService`). After a change of Chemistry goals
or tasks run `npx tsx scripts/renewChemistryCourseBindings.ts --goal <id> --write` in `app/`. The first 247 blocks
are built since 24 December 2026: lessons, exercises, closing tasks and the readings of path, level and approval, with
the prerequisites of every goal read and completed, new goal images where the old ones were wrong and seven card decks
in both languages. The walk in chat has confirmed every block, so all 247 of them have M9 since 25 December 2026. When a learning
area has no goal left to start, the Claude context tells the coach to offer the next area in chat. Since 25 December 2026 sixteen
further blocks teach topics that several Länder require (ten in grades 8 to 10, six extensions). On 26 December 2026
ten more followed for requirements of the KMK standards the course did not teach yet. All 273 have M9. Every requirement
of the standards of 2020 and 2024 names its goals in
`scripts/config/canonical-course-chemie.requirements.json`, compared with the documents by an uninvolved model. Each of the three
courses ends with a complete paper (`papers` in the course file), checked as a whole for every permitted selection, and the
transitions between its grades or half-years are played in chat. Since 27 December 2026 all three courses have M8 and M9 as a whole: the older
tasks and nine folders left the views without a Land, both readings of map and course are confirmed, and a free run completes
each course with and without AutoPilot. `courseFloors` in `curriculum-maturity-floor-policy.json` holds the M8, so a change of a
title, question, place, order or prerequisite needs both readings and the run again before the merge. A Land requires such a goal
only where its official row names it. All 6186 official rows of the Länder have been read
again since then (`*.row-reading-20261225.review.json`). A mapping file with `replacesEarlierMappings: true` replaces the
earlier entries of exactly the rows it decides. This settles what is compulsory. The Länder a goal applies in still
follow all entries, so no goal leaves a Land. The compulsory goals of every Land follow this reading, and
`python3 scripts/place_course_tasks_in_land_views.py chemie --write` places the closing tasks of the course where a Land requires all
goals of a block. About 400 rows still lack a fitting goal, and their entry says what is missing.

## Work order of 25 December 2026 · Biology up to M9

Biology takes the same way as Chemistry and is led by its own [working plan](docs/dev/m9-biologie.md). The canonical
course is cut in `scripts/config/canonical-course-biologie.json` (183 blocks, 450 goals). The KMK standards decide the
GK and the LK core as in Chemistry; PCR, gel electrophoresis and genetic engineering belong to the elevated level only.
Everything else is an extension. The five views without a Land follow this cut since 25 December 2026, and stored plans
stay valid. Each Land keeps its own Biology views; a goal its curriculum does not name is a preparation there. Since the same day
every binding official row of the Länder has been read again (6611 rows, `*.row-reading-20261225.review.json`), the compulsory goals of every
Land follow this reading, and 40 new Land views cover the LK and the upper stage alone in every Land but Saarland. No goal leaves a
Land. For 950 rows no goal fits yet, and their entry says what is missing. Saarland from grade 7 on keeps its earlier mapping. The closing
tasks stand in the Land views wherever a view requires every goal the task examines; after a change of a view's targets run
`python3 scripts/place_course_tasks_in_land_views.py biologie --write`. The first 167
blocks are built since 25 December 2026: lessons, exercises, closing tasks and the readings of path, level and approval, with the prerequisites
of every goal read and completed and new goal images where the old ones were wrong. On 26 December 2026 sixteen more
followed in grades 6 to 10 for requirements of the KMK standards and topics of several Länder the course did not teach
yet. The walk in chat has confirmed every block with and without AutoPilot, so all 183 have M9. Every requirement of the standards of 2020
and 2024 names its goals in `scripts/config/canonical-course-biologie.requirements.json`, compared with the documents by an uninvolved model. Each of the three
courses ends with a complete paper (`papers` in the course file), checked as a whole for every permitted selection, and the
transitions between its grades or half-years are played in chat. Since 27 December 2026 all three courses have M8 and M9 as a whole: the older
tasks and twelve folders left the views without a Land, both readings of map and course are confirmed, and a free run completes
each course with and without AutoPilot. `courseFloors` in `curriculum-maturity-floor-policy.json` holds the M8, so a change of a
title, question, place, order or prerequisite needs both readings and the run again before the merge. Adaptations are explained by variation, inheritance and selection, never by an
intention of the organism, and tasks never ask about the learner's own body, health or family. After a change of Biology
goals or tasks run `npx tsx scripts/renewChemistryCourseBindings.ts --subject biologie --goal <id> --write` in `app/`.

## Work order of 28 December 2026 · Economics up to M9, then Politics and Economics

The Product Owner wants Wirtschaftswissenschaften and Politik und Wirtschaft on M9.

**Economics has M8 and M9 in all three courses (29 December 2026).** It took the same way as Chemistry, led by its own
[working plan](docs/dev/m9-wirtschaft.md). Its canonical course in `scripts/config/canonical-course-wirtschaft.json` has
217 blocks with 380 goals. Every block has a lesson, an exercise and a closing task in German and English, two independent
readings and a walk in the chat with and without AutoPilot. 18 goals rest because another goal says the same or no
curriculum asks for them. 29 goals on politics and society have their place in the course Politik und Wirtschaft.
`courseFloors` holds the M8. After a change of a title, question, order or prerequisite the readings of the whole course and the free
run are renewed before the merge.

**Politics and Economics has M8 and M9 in all three courses (1 January 2027).** Its
[working plan](docs/dev/m9-politik-und-wirtschaft.md) names every step. The course in
`scripts/config/canonical-course-politik-und-wirtschaft.json` has 281 blocks with 538 goals. 145 of them are whole blocks
of Economics, the other 136 teach politics and society. Every block has two independent readings and a walk in the chat
with and without AutoPilot. The reading of the whole course also found errors in 31 blocks shared with Economics. They
were corrected, read and walked again, and so Economics keeps its M9. `courseFloors` holds the M8 here too.
[The list of goals](docs/dev/m9-politik-und-wirtschaft-lernziele-2026-12-29.md) names the 198 goals that rest, the new
ones and the block that teaches each of the 29 goals from Economics. Those 29 rest as soon as the views of Economics take
over these blocks. The way of a Land follows only its political subject. The curriculum of a subject of its own for
economics decides the way in Economics.

**A block can belong to two courses.** The second course names it only by `id`, `from`, `term` and `level`. Idea,
question, goals and closing task always come from the course that owns it and are never copied. It is reviewed once, where
it was built, and its result counts in both courses. Only whole blocks are shared. `replacesGoalIds` in a block names the
goals of another subject that this block teaches by goals of its own, so they need no second place. Backend and Cockpit
know shared blocks since 29 December 2026: a goal belongs to every subject whose course names it as a target, so the
block stands in both trees, on both boards of the map and in both plans and counts once. The Cockpit shows it also to a
learner who chose only one of the two subjects, and there the map names what the course needs from the other subject as
prior knowledge ("Vorwissen aus Wirtschaftswissenschaften"; `testSharedBlocksInCockpit.ts`). Where the view of a Land
leaves the block out of its own subject, its goals count only in the second course.
A view names a goal of another subject as a target only as part of a whole shared block; every other one is a
preparation (`prerequisiteOnly`, rule `CPV-219`).

There are no KMK education standards for these two subjects. In both, the KMK examination requirements (EPA), the KMK
documents for the subject, the basic level of the Hessian core curriculum of 2024 and the topics that the Länder share
(at least eight Länder in grades 8 to 10, at least nine in the upper stage) decide grades 8 to 10 and the GK. Beyond the
EPA and the core curriculum a political topic enters the GK of Politics and Economics only if at least nine Länder
expressly require it at the basic level. The elevated level of the Hessian core curriculum and what at least four Länder expressly require decide the LK core.
Everything else is an extension. Every requirement names its goals or a reason in the `requirements.json` beside the course.

In both subjects a judgement is scored by its reasons and criteria, never by the position. Real figures name source and
date, invented ones are called Modelldaten, law and policy name their date. A task never asks about the learner's own
money, family or employer, and no lesson recommends a real product. Every exercise brings its own material and can be
solved completely in the chat, without a search on the internet, an interview or a visit. In Politics a contested
question appears with several positions and their best reasons, as the KMK demands. Human dignity, democracy and the rule
of law are not up for choice. No task asks about the learner's political conviction, religion, origin or health.

## Work order of 28 December 2026 · A course on Planck's radiation law, up to M9

The Product Owner had a course made from his own lecture notes on the physics of radiation. It follows directly on school
physics and is complete in itself, like Linear Algebra. His words on the aim: "Letztlich ist das Ziel, das Plancksche
Strahlungsgesetz vollständig zu verstehen. Der Boltzmann-Faktor ist quasi eine Voraussetzung, die vorher absolviert werden
muss." The course lies in `curricula/DE/SkillPilot/Strahlungsgesetz` ([README](curricula/DE/SkillPilot/Strahlungsgesetz/README.md)).
Part I leads to the Boltzmann factor and Part II to the law. Both languages are bound by `bilingualCheck: "gate"`.

- **The lecture is published with the course.** On 31 December 2026 the Product Owner released it: "ja, nimm die Vorlesung
  unter CC BY 4.0 mit auf (Englisch und Deutsch)". Text and pictures lie in `lecture/` of the course folder, and
  `app/scripts/deployLectures.ts` makes the page `/lectures/planck` from them. A block links its chapter. The lecture is an
  offer: the course stays complete without it, and no goal, task or coach asks a learner to open it. A change of the text in
  one language needs the same change in the other.
- **No integrals.** Scaling gives the growth with the fourth power of the temperature and the displacement of the peak.
- **Every picture is computed.** `render_figures.py` in the course folder draws them from the formulas of the course. A
  changed picture needs a new visual review.
- **Scoring.** Each indispensable performance has one core step. It earns nothing without its decisive idea, and its criterion
  names the price of a smaller gap. It is worth more than the points a passing paper may lose. No lesson works the decisive
  idea out in this form, because the coach practises what the lessons show.
- **The course fits the lecture.** On 31 December 2026 the Product Owner asked for it: "bitte stelle sicher, dass der Kurs
  zur Strahlungsphysik gut zu dieser Vorlesung passt." The three factors of the law now come in the order of the lecture
  (count the modes, energy in portions, occupation of a mode), names, symbols and sample numbers agree, and the block *From
  sunlight to sight* was added. When the lecture changes, compare the course with it again. The closing tasks kept their IDs:
  a stored pass keeps the fingerprint of the edition that was taken.
- **Tools.** Standalone courses are registered in `scripts/config/unit-courses.json`. The packet, evidence, understanding
  and walk scripts take the course with `--course planck`; without the option they work on Linear Algebra. A third course of
  this kind is one more entry there.

## Product decision of 17 December 2026 · M8 for the map, M9 for the learning

M0 to M7 check the parts of a subject. M8 and M9 check the whole. The
criteria stand in the
[quality concept](docs/concept/curriculum-quality-and-human-trial.md#sec-qa-unit-quality-m8).

- **M8, the map stands.** It is awarded to one course, for example
  Mathematics, Sek II, Leistungskurs. M7 holds for its goals. The course is
  cut completely into blocks of at most eight goals with their own closing
  tasks, its order works, its map is readable on laptop and phone, and a
  reviewer who took no part in the cut has read it as a whole.
- **M9, the learning holds.** It is awarded to the single block first: the
  path can be walked, the closing task proves the ability, its level is
  compared with real Abitur tasks, the path has been walked through in chat
  and the review is independent. A course has M9 when all its blocks have it
  and the whole path has been walked, in Sek II with complete Abitur tasks.
  M9 is the last level: nothing more can be checked without real learners,
  so a course with M9 is finished in this sense (Product Owner, 18 December
  2026). Each criterion names its evidence: the closing-task criterion is computed,
  the others are recorded readings, comparisons, walkthroughs or approvals
  by a person or a model that took no part in building the block. CI never
  stops a change for M9: a changed block loses M9 until its evidence is renewed.
  A new or changed idea comic takes only the path reading and the approval from
  its block. The level, the chats and the walk of the whole course keep their
  evidence, because the coach gets the comics only when a learner selects them
  as a package (Product Owner, 23 December 2026).
- **Public map.** A course appears under "Lernkarte erkunden" once it has M8.
  M9 unlocks and disables nothing. Trials with real learners remain a separate
  sign outside the ladder. The map opens in the Cockpit without signing in
  (`/explorer?l=<landscape>`, a school course with `&course=`, courses listed
  in `app/src/utils/publicLearningMap.ts`). It is the same surface a learner
  knows and neither reads nor writes anything about a learner. It starts with
  the choice of courses (`&map=courses`): every finished course is a box of the
  same form, filtered by subject and by level, and one click opens the course
  (Product Owner, 28 December 2026). The address of a course with `&map=1`
  opens its map at once. "Jetzt lernen" in the header leads from every map into
  the setup, and closing the choice leads back to the start page, because no
  course has been chosen yet (31 December 2026). In this choice the sign and
  the name tell the subject, and the colour only helps, because nobody tells
  more than about eight colours apart. Mathematics, computer science and each
  natural science have a colour of their own. All other subjects share one
  colour per field: languages, social sciences, art and music. A foreign
  language has letters as its sign, for example "En" (Product Owner, 28
  December 2026). "Andere Curricula" leads to the choice of all other
  curricula.
- **What a box of the map shows.** A box tells about its inside. A box that
  holds further units names them instead of only counting them. A goal shows
  its own picture, a unit the picture of one of its goals, and no two boxes
  of a board show the same picture while another one is there. All boxes of a
  course have the colour of its subject. An entry into a course, a card deck
  and an exam keep their sign. A board with more than 16 boxes stays plain.
  The English map shows a picture only when it has a reviewed English
  edition. The small pictures lie under `app/public/assets/map-pictures/` and
  belong to the bytes of their goal picture: after a new or replaced goal
  picture run `python3 scripts/make_map_pictures.py`
  (`check:goal-visualization-assets` compares them). Whatever is added to a
  page of SkillPilot for its looks carries information about the subject
  (Product Owner, 28 December 2026).
- **What a map may load.** A visitor loads the chosen course and nothing else.
  The catalogs of all subjects wait for the setup. The reasons of all goals,
  more than 30 MB per subject, wait until a goal card of this subject can be
  seen. The server compresses scripts, styles, vector images and the curriculum
  data (`server.compression` and `CurriculumDataCompressionFilter`). The
  answers of the coach endpoints, of OAuth and of the learning record stay as
  they are. Without these rules the way from the start page to one course map
  loaded 198 MB (31 December 2026).
- **The start page.** It answers in this order: what SkillPilot is (the story),
  how learning with it feels (the film beside "Jetzt lernen"), what there is to
  learn (the courses), what teachers find (comics, goal books, course plans),
  and the idea behind it. The first sentence of the story says what SkillPilot
  is. A phone and a tablet show "Jetzt lernen" without scrolling, a flat laptop
  window shows the stations of the story, and every view that opens from here
  begins at its top (31 December 2026). Each link stands there once; only the
  choice of courses is reached from the story and from the courses. The courses
  are the boxes of the map with their colours and signs: a school subject opens
  the choice of courses with this subject, a course outside the school opens
  its map at once. A subject appears there as soon as one of its courses is
  finished (`startPageCourses`). The English page begins with the courses
  outside the school, because the Gymnasium belongs to the German-speaking
  countries. One sentence says what it costs and what a learner needs, with the
  subscription and Windows where they are needed, and names no lane that is
  only being tried out. A film, a picture or a link that shows an older state
  leaves the page and keeps its address. The picture that others see when a
  link to SkillPilot is shared begins with the idea; it is
  `docs/readme/social-preview.png`, with a copy in `app/public/images/`
  (Product Owner, 30 December 2026).
- **The terms before the start.** One accepts the full Terms under `/legal`.
  The step before the start shows only their short form, for everybody who
  begins: free of charge, the ID is the only key, deletion after 365 days
  without use, the coach runs with the AI provider under its rules and prices
  and from 18 with Claude, AI makes mistakes. It names what could surprise a
  learner, in the words of a learner, and leads to the full text and to the
  privacy notice. Every further detail belongs into the full text. The checkbox
  and the button stand on the first phone screen, and
  `testPublicLandingContractUi.tsx` keeps them there. Only somebody who accepted
  an earlier version is told what is new. A shorter or clearer short form is no
  new version of the Terms and asks nobody again (31 December 2026).
- **"Jetzt lernen".** The way into learning asks one question per screen, with
  large answers, and asks only what it needs. The order follows who comes.
  Somebody with an ID enters it in the field at the top of the first page and
  goes on at once. Somebody new chooses the course first and gets the ID with
  the last answers, so whoever only looks around leaves nothing on the server.
  Somebody who asks for a new ID ("Neue ID erstellen", offered beside the
  present one) gets it at once and chooses its course afterwards, from empty
  questions. Until they go on, nothing changes for the present ID. An ID that
  stands in the field goes before a chosen course, so nobody gets a second one
  by mistake. A curriculum and its subjects are two things: a learner has one
  curriculum at a time and, in the Gymnasium, several subjects at once, each
  with its own level. The subjects of the Gymnasium and the courses outside the
  school therefore stand in two groups and never as equal boxes. Each subject
  has the sign, the colour and the picture of the map, and the last screen
  names every chosen value. Going back and a reload show what was said and
  store nothing. Answers in the history of the browser belong to one learner
  and one stored course, so they never fill the setup of another ID. When the
  server cannot open the ID of this tab, the page says so and asks for it
  again before any question, and it creates no second one. A change of the
  curriculum takes nothing away: the server keeps the setup and the focus of
  every curriculum, the last screen shows the others as „Deine anderen Kurse“,
  and one click brings one back as it was. What is under way ends with the
  change, such as the active goal or an exam. The page never writes its own
  copy of a course back: another device may have changed the course meanwhile,
  so only what the learner has just answered goes on top of the course that
  the server holds now. The last answer always counts, and correcting it costs
  nothing else: a question that is opened again takes the later answers along
  on the server, so the page remembers them until the setup is finished. The
  answer itself waits in the tab until the server has taken it, so neither a
  reload nor a failed call loses it. An answer that has waited changes only what
  is still as the page has left it: whatever the learner has settled with another
  device meanwhile stays (`KeptCurriculaIntegrationTest.java`,
  `courseWish.test.ts`, `testSessionSetupCompletionUi.ts`,
  `testSessionSetupSafetyUi.ts`; Product Owner, 1 January 2027).
- **The teacher area.** `/trainer` has the look of the start page, speaks of
  courses ("Kurs") and of the learners by their names, and says "du" to the
  teacher. Its address opens it, for a first visitor after the terms and also
  in a browser that remembers a learner. In the same way a link to the Cockpit
  opens the Cockpit, and the way back goes through both. A course is created
  with one question per screen, like "Jetzt lernen", and only courses that
  exist are offered. The Land decides about G8 and G9 unless it has both.
  Whoever is entered gets a SkillPilot ID that is already set up for this
  course, and one page for handing out the IDs can be copied and printed. A
  change of the course reaches these IDs too and leaves alone what a learner
  has settled, the learning focus included. What an ID still has to get stays
  in the browser until the server has taken it, so neither a reload nor a
  failed call loses it. Two open browser tabs show the same courses and plans,
  and none writes over the other. Whoever has no progress to show is told why:
  not set up yet, still with a choice, in another course, or the server does
  not answer. That is never a zero. A course has three tabs: the learners with
  their progress, the planning and the learning goals. **Planning and goals
  hold exactly the goals that the server gives the learners of the course**,
  also those that its subject shares with another one (`goalsOfCourse` in
  `app/src/utils/trainerTree.ts` follows `LearnerService.projectGoals`, and a
  change of one needs the other). One goal or one whole section becomes the
  learning focus of one learner or of all. It replaces the earlier one, and
  one click brings back the whole course. A plan section is prepared from what
  is not planned yet, follows the last section and proposes its length by the
  pace of the plan. What does not fit stands at the section that it concerns.
  When the course changes, its plan goes along, and a topic that the new
  course does not have is named. Tasks stand where the learner finds them, so
  the server takes every choice. Sections have their English names where the
  Cockpit has them, while a stored plan keeps those of the curriculum. An
  existing course keeps its curriculum, every other answer can be changed, and
  a step back in the browser leads to the course that stood there. Before an
  open section or typed names are lost, the page asks. The browser of the
  teacher stays the only place that knows courses and names, and an entry
  there that cannot be read stays and hides no other course. For a learner
  with an own ID nothing is written except the plan that the teacher confirms.
  The subjects of the Gymnasium are loaded only when the planning or the goals
  are opened (`trainerCourse.test.ts`, `trainerTree.test.ts`,
  `testTrainerLearnersUi.ts`, `testTrainerLinkedLearnerUi.ts`,
  `testTrainerNavigationUi.ts`, `testTrainerCoursePlanUi.ts`; Product Owner,
  2 January 2027).
- **The questions.** `/faq` answers what somebody asks who meets SkillPilot, in
  this order: what it is, how to begin, Claude and ChatGPT, learning with the
  coach, the own data, teaching. It speaks to learners, parents and teachers in
  the look of the start page. Every answer has an address of its own, such as
  `/faq#cost`; it opens the answer and stays when the words change. The names of
  buttons and courses come from the pages themselves (`namesOf` in
  `faqViewCopy.ts`), so no answer names a button that is called differently by
  now. `/faq/coach-setup` compares the coaches that are open to everybody, side
  by side, and begins with the advice by age. A lane that is only being tried
  out stands below them and is no third choice. Both pages name the day on which
  every answer was compared with SkillPilot and with the pages of the providers.
  Whoever changes an answer checks it against its source, and the day is renewed
  only after all of them have been compared again. A way that an answer
  describes is gone once as a learner goes it, and a sentence for the chat is
  tried with the real coach before it is printed (2 January 2027).
- **The story on the start page.** The start page tells by itself, in five
  scenes, what SkillPilot is: the map, the path to a goal, paper, the coach,
  the next step. It shows only what is true: every card is a goal of a course,
  and every step and arrow a prerequisite (`testLandingStory.ts` compares
  them). It is drawn on one canvas on which each card is painted once and then
  only moved, because many moving page elements stuttered on the computer of
  the Product Owner. The whole story stays below 500 KB, begins with one small
  sheet and goes on without the photos on a slow line. Visitors can stop it,
  and with reduced motion it waits for a click. After a change measure it in a
  real browser on Windows. `scripts/make_landing_story_pictures.py` renews the
  cards (Product Owner, 28 December 2026).
- **The learning scene.** The button beside "Jetzt lernen" opens a film of about
  70 seconds, which `/coaching` shows on its own page. It has no video file:
  the browser draws it on the map of the story, and only the voices are loaded,
  after the click and below 500 KB per language. It follows a test conversation
  with the real coach and says so, and that its voices are generated. Text,
  voices and pictures follow one timeline (`filmScript.ts`): after a change of
  the words record the line anew and run `app/scripts/makeCoachFilmSound.ts`. The
  voices sound lively, no silence lasts 1.8 seconds, and without sound the
  film goes on with its words (`testCoachFilm.ts`; Product Owner,
  28 December 2026). After a new take renew the entry of the film under
  `filmVoices` in `docs/legal/ai-transparency-inventory.json`.
- **One way to use the map**, in the Cockpit and without signing in. The
  first click on a box shows its connections, the second one opens it. The
  button in the corner leads back to the level above. The wheel moves the
  map, with Shift it changes the size. A phone shows one column from top to
  bottom, a wide screen reads from left to right and wraps long boards. A new
  control replaces an old one, because the surface must get simpler.
- **The whole path to a goal** (issue #693). Every learning goal shows
  everything it builds on: over the map through the button "Ganzer Weg
  hierher", and for everyone under its own address without an account, in
  German `/weg/<name>-<first eight characters of the goal ID>`, in English
  `/path/…`. The name may change, the eight characters find the goal. The
  longest path stands first, each step names how many further goals lead to
  it, and the rest opens on request. The path is read from `requires` in the
  course without a Land and never repeats a claim why a goal is needed.
  Without signing in it reads and writes nothing about a learner; a learner
  sees the own progress on it. This also holds for a sent link: whoever is
  signed in to the browser gets the display they shared, with the way back to
  their own map. The address itself never says anything about a learner
  (27 December 2026). The server computes the path
  (`GoalPathService`, `/api/ui/goal-paths/{goal}`), so a link loads one path
  and no catalog. The links named in the choice of courses and on a path stand
  in `goalPathExamples` (`app/src/utils/publicLearningMap.ts`), the start page
  leads to one path through its story; the preview
  images come from `npm --prefix app run render:goal-path-previews`. A course
  still in progress says so on its paths. The path view replaced the
  technical requirement view of the Explorer; do not rebuild that view.
- **Länder.** A Land selects from the canonical course. Reviews of unchanged
  blocks remain valid. Its completeness and order are checked.

Built for Linear Algebra: the central award gives M8 by these rules
(`learning-unit-quality-v2`; cut, blocks, folders and order computed,
readability and the whole as recorded readings bound to the map, in
`reviews/course-map/`), and the Champion page shows it. A school
course gets M8 and M9 as a whole by the same rules (`app/scripts/lib/schoolCourseQuality.ts`, guide "Den ganzen Kurs
belegen" in the [working plan](docs/dev/m9-mathematik-physik.md)). M9 per block is computed by the central building-block report
(`building-block-quality-v2`,
`docs/qa-ci/status/building-block-quality-status.json`): criterion 2 from the
indispensable performances the course names beside its catalog
(`indispensable-performances.json`, outside the course JSON so that the M7
and M8 fingerprints stay), criteria 1, 3, 4 and 5 and the walk of the whole
course as records in `reviews/building-blocks/`, each bound to the digest of
its block (goal texts, guiding question, closing task with its scoring and
named performances, cards; the path reading also to the stated prior
knowledge, the path reading and the approval also to the idea comics). CI
keeps only the report current and never stops a change because a block loses
M9. Linear Algebra, the lead course, is the first course with M9
(22 December 2026): all 38 blocks and both walks of the whole path in chat. The
dashboard shows the state of every block in the same way for each subject whose
course is cut into blocks (26 December 2026). Read an earlier decision
that names M8 as the target for reviewed units as M9. Confirmed sprint goals
keep their measure until the Product Owner changes it.

## Product decision of 17 December 2026 · Folders above blocks, in every course

A block teaches one idea and ends with its own closing task. A folder
groups blocks. This rule holds for every subject and course.

- **When a folder is worthwhile.** It asks a larger question of its own and
  ends with a connecting block, whose closing task combines several blocks of
  the folder. Otherwise its blocks stand directly in the folder above. A
  folder holds no learning goals of its own apart from its opening.
- **Where an opening belongs.** Only such a folder has one. It shows which
  content awaits the learner and what that is good for. The course is the
  outermost folder and keeps its opening. A block needs none. Guided
  learning there begins with its first goal.
- **Stages, grades and semesters** order a course in time. They need no
  question, connecting block or opening.
- **One folder per shared period** (19 December 2026). On a combined map,
  show E1 once with the blocks of both Mathematics and Physics. Filtering by
  subject keeps the learner in E1. Apply this to stages, grades and semesters
  with the same start and end on the selected timeline. A full year and its
  first semester remain distinct. Preserve each subject's section IDs,
  learning order, plan bindings and results.
  Built on 23 December 2026 for every Land and the courses without a Land
  (`sharedPeriodSections.ts`; Hesse keeps its earlier records). A demand of
  one subject against the calendar of the other shows as a backward arrow.
- **Dissolving a folder.** After the Product Owner has approved it, its blocks
  stand in the section above. Enter the folder, with the sections it held
  last, in
  `backend/src/main/resources/curriculum-compatibility/dissolved-national-folders.json`.
  A stored plan, date, focus or backup that names the folder then reads it as
  these sections. Enter its addresses in the register of withdrawn tasks as
  well. They count only in a course that holds none of the sections. That
  register alone would outdate each plan that names only the folder.

Apply the rule to new cuts and whenever an existing cut is revised. It is
built in the Linear Algebra course and decided for all others. Existing
sections, openings, IDs, saved plans and results stay valid, and all checks
stay in force. Removing openings or sections needs a list approved by the
Product Owner. In a catalog course the check of
`app/src/utils/catalogLearningUnits.ts` asks only a folder for an opening and
holds every block to one closing task over at most eight goals.

## Product decision of 16 December 2026 · Mathematics and physics at the Gymnasium

The [canonical course](docs/dev/kanonischer-kurs-konzept.md) governs course
structure and the boundary between core and additions, including where it
refines the decisions of 13 and 15 December. [Edition 3](docs/dev/kern-vertiefung-erweiterung.md#entscheidungen)
governs arcs, paths and their review. The [dossier](docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md)
and all existing quality checks still apply.

- Teach each subject once. The full route through LK includes all regular
  targets from every Land and the canonical GK. A preparation alone does
  not count as a regular target. A Land selects and schedules the same blocks.
- Without a Land, show one G9 sequence. Grades 5–10 are common to everyone.
  Sek I has no course choice or core/addition split, even in labels. Give
  material taught in only some Länder its own movable block. Both semesters
  of the introductory phase are common. Choose GK or LK only at Q1.
- Map every basic-level KMK and IQB pool content requirement to a GK goal,
  including both matrix processes and vector geometry. Justify each extra
  GK goal. Plan the GK and the LK core on the common timeline. The LK core
  includes GK, elevated-level KMK and IQB requirements and justified
  additions such as families of functions. The full LK also includes the
  remaining topics of all Länder as extensions with their own tasks and cards.
  Give extensions no fixed national semester. Each Land places its required
  extensions on its timeline, even where it requires one in its GK.
- In the canonical course without a Land, introduce all new material for
  the GK and the LK core by the end of Q3. Reserve Q4 for review, unfamiliar
  problems and complete Abitur papers. Each Land keeps its own timing.
  Apply this decision to the separate Physics semester trial as well.
  Present any proposed departure to the Product Owner with its reason.
- In both stages every new block closing task includes a reverse question
  (infer a condition, parameter or input from a result) and interpretation
  of a supplied calculation, expression or diagram. Keep the independent
  solution free of hints from the second part. Identify both parts in the
  assessment evidence. Place cross-cutting goals at first use and practise
  them in closing tasks. Apply this to existing tasks
  when building the block. Give revised editions new IDs and retain prior
  editions and their evidence.
- Each new level of an idea has its own goals, closing task and one learning
  place per course. A topic is a property of a block. Keep it out of the
  hierarchy. Split distinct demands where Länder draw the stage boundary
  differently. Order prerequisites before first use, including within a term
  and across subjects. Prepare the intuitive mathematics that introductory
  physics actually needs. Where possible use the most frequent year across
  Länder. Explain deviations and placements within an open range.
- First test the [six-semester mathematics proposal](docs/dev/kanonischer-kurs-konzept.md#versuch)
  on a branch. Check each row against GK requirements and physics, count
  missing and duplicate goals and show workload by term and course. Present
  the result to the Product Owner before changing the views without a Land.
  Keep stored plans valid throughout the transition.

## Building and reviewing paths · 15 December 2026, updated 16 December

- Build a coherent subject once. Quality comes first. Learners must solve
  unfamiliar problems independently, ultimately in full Abitur papers.
  Reuse saves time only when the content, path and demand are the same.
- A Land's curriculum determines which topics its course requires and when. We
  design the teaching and close gaps by first use. Check the official
  source once per building block and applicable course scope. This refines
  the witness rule of 26 November. Keep goal traceability. A method
  explicitly excluded in that course cannot decide whether a learner passes.
- Read the performance a course calls for, including prior years, equivalent
  terms and later applications. Keep explicit requirements, teaching choices
  and inferred preparation distinct. For example, every upper secondary
  Physics course needs the distinction between instantaneous and average
  velocity. Teach it by first use and apply it again in the upper course.
  A particular tangent construction or a separate exam needs its own reason.
- One block teaches one idea. In Sek II, greater depth asks the same question more
  rigorously. Greater breadth adds a question. Give each addition its own
  assessment and cards. The core works without them. The idea of testing a
  hypothesis belongs to the core. A full test is an addition, compulsory
  wherever the course requires it (since the decision of 16 December 2026 it
  belongs to the LK core).

After the mathematics trial, follow A (change and accumulation,
consolidating `S1.06` first), B (reasoning from chance), then one arc at a time.
For this work the Product Owner has authorised agents to derive and start the
next sprint as soon as the current goals are evidenced on `main`. Record the
date in the schedule. Verify the fresh main CI separately for delivery.
The Product Owner approved path A and its three exams on 15 December 2026.
For each new path, write its one-page story with two or three published
Abitur problems actually set. Since 22 December 2026 it needs no approval.
Sprint starts and deletions remain separate.
Design a new unguided problem combining ideas. An
independent reviewer follows the path and solves it using only what was
taught. Check indispensable performances, fair alternatives and small errors.
Verify the whole path in coach chat with AutoPilot both on and off.
Review a block once, check all Land and national offerings automatically
for prerequisites, timing and card scope. Investigate discrepancies.
The Product Owner arranges an adult trial. Keep it open until observed.
Simulations are separate. Continue work in the meantime.

The proposed arcs are open to revision. Record findings in the
[unit notes](docs/dev/merkliste.md). Preserve IDs, saved plans, results
and evidence across course changes. Keep runtime changes additive and
all checks, pins and maturity floors intact. Only delete an explicitly
approved list of items.

## Product decision of 13 December 2026: the canonical catalog is the superset, a Land is a projection of it

The canonical catalog of a subject is the **subject-ordered superset**. Its
learning units are cut once, there. Every Land and course is a
**time-ordered subset** of it ("cut once, embed sixteen times"). The Product
Owner set this as the directive on 13 December 2026: it is the only way
sixteen Länder stay maintainable over several subjects, and it is how a
learner without a Land gets the subject course directly. It lifts decision 1
of 30 November 2026 (units belong to the Hessian course), which was an
intermediate step.

Three rules make the projection work. Each is solved in the superset:

- **Core and extension in Sek II** (scope refined 16 December). Each
  upper secondary unit has a core, with a closing task of its own that
  requires only core goals and with cards bound to core goals only, and
  optional extensions (Leistungskurs, or a topic of single Länder), each with
  its own additional task and cards. A projection that leaves an extension
  out leaves a complete unit that can be assessed. Without the cut, the unit
  loses its only closing task together with the extension (in a Grundkurs by
  the course rule of 5 December 2026) or keeps cards the learner cannot
  answer.
- **A silent preparation instead of a hole in the chain.** A goal that the
  curriculum of a Land does not name, but that a regular target of that Land
  needs, stays in the path as a preparation (`prerequisiteOnly`) without its
  own exam. Example: in the Berlin Grundkurs view the criterion with $f''$
  (`d2b8f4e7`) is a preparation before `d5feba00`, and its exam `65cfab82` is
  not offered. The roles a goal can have in a Land are unchanged (26 and
  27 November 2026).
- **Sparse mandatory edges, because a Land has its own timeline.** A Land is
  not only a subset; it orders its topics over its own years and half-years.
  The superset states as `requires` only what the concrete next action needs;
  softer order is `after`. Then the superset contradicts no admissible order
  of a Land.

**For every agent, Codex included:** cut each block in the canonical catalog
under the stage rules of 16 December, so that the projection into a
Land is a configuration step and no building site of its own (§9).

**Decided, not built.** Until a package builds it, the runtime reads a unit
as the decision of 3 December 2026 describes: a section of the learner's
view, or a catalog cluster where no view exists. This decision changes no
view, validator, stored plan or section ID, and the rules of the cuts hold
for every step towards it (no section ID disappears, no stored plan becomes
outdated). The proposed canonical cut is the one of the
[dossier](docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md):
85 Physics and 89 Mathematics units. Open: how the sections of the existing
Land views map onto these units.

## Product decision of 14 December 2026: idea comics lead teachers to SkillPilot

An idea comic shows the one idea a learning goal turns on, as a conversation
between Mia and Pilot. Each comic is published as a static page and a
printable sheet (PDF, CC BY 4.0). Teachers find them through search engines,
directories of open educational resources and AI assistants and use them
without an account. The Product Owner decided on 14 December 2026 what
matters: **the sheets lead to SkillPilot and make that step attractive.**
Distribution is thought worldwide, with English where a visitor's language is
unknown. A course keeps its vocabulary (Linear Algebra keeps the wording of
the lecture it is aligned with). The age limits of the AI services do not
hold this work back.

Rules for every agent that adds or changes comics:

- **One comic, one learning goal** (Product Owner, 18 December 2026). A comic
  names exactly one learning goal, and a goal has at most one comic. The comic
  goes with its goal through every cut and view; a building block has no
  comic of its own. Inside SkillPilot the comic stands at its goal: a small
  mark on the goal's box in the learning map (a hint, no link), the comic with
  its preview in the goal card, and on the goal's page of the goal book (its
  title linking the comic page, the printable sheet and the printed address,
  no image; see edition `unit-chapters-v1`). There is no row of comics beside
  the map. `scripts/comic_sets.py` refuses a comic without a goal and a goal
  with two comics.
- **One manifest per unit.** `oer-handouts.json` beside the comic images is
  the only source of pages, sheets, sitemap, catalog and the application's
  index; `scripts/config/comic-sets.json` lists the manifests. A further unit,
  course or language is a manifest entry. Never write a comic page by hand and
  never add a comic to application code.
- **Addresses scale and stay.** `/comics/<course>/<unit>/<comic>`; the first
  language of a course has the bare address and every other language appends
  its two-letter code; no course, unit or comic has a two-letter name; a
  published address never changes.
- **The page stays small.** Title, one sentence, the sheet, the comic, Pilot's
  question with its answer, the way on. What machines need goes into the head
  (JSON-LD `LearningResource`, `hreflang`, licence, Open Graph) and into the
  files (XMP), not onto the page.
- **The collection is the choice of a course.** The Product Owner clicked
  "Ideen-Comics" and landed at Linear Algebra, although other subjects have
  comics too (31 December 2026). `/comics` shows one card per course and no
  single comic; the courses of the visitor's own school system stand first.
- **A trail leads up.** The Product Owner asked for breadcrumbs that explain
  themselves (23 December 2026), because nothing led up from an overview, and a
  way back to the start page that works (31 December 2026). Every page shows its
  way above the title, for example "SkillPilot › Idea comics › Linear Algebra ›
  (the unit's title) › Comic 1 of 7". Each name is the heading of the page it
  leads to, never a unit code. The page itself stands last without a link, and
  no link leads to the page it stands on. A step up leads to the place the
  visitor came from: from the collection to the start page's box for teachers
  (`/#teaching`), where the browser's back button ends as well, and from a unit
  to its section in the course.
- **The sheet pulls.** Page 1 is the comic and the invitation with the QR code
  that resolves Pilot's closing question; page 2 holds the notes for teachers.
  All content lies inside the area A4 and US Letter share.
- **Originals stay as reviewed.** Published images are derived by hand with
  `scripts/derive_comic_web_images.py` (needs Pillow) and show the frame
  signature `skillpilot.com` where the original carries the mark of the image
  service; the visible disclosure still names that service. A comic is made
  only from SkillPilot's own teaching texts.
- **A claim needs its source.** A curriculum alignment enters a manifest or
  the structured data only after it was checked against the official text.
- **Formulas are TeX** (Product Owner, 18 December 2026, without exception).
  Every formula in a comic text is TeX between `$…$`; pages and sheets set it
  with KaTeX, fields only machines read carry the same source, and
  `scripts/check_course_formulas.py` holds every visible comic text to it.
- **A comic asks for a new path reading and approval.** A new or changed comic
  takes M9 from its block until both are renewed. The level, the chats and the
  walk of the whole course keep their evidence (Product Owner, 23 December
  2026). Renew both together with the comics; step 6 of "Adding comics" in the
  concept says how.

`python3 scripts/deploy_comics.py` generates everything as part of each
application build, `python3 scripts/preview_comic_site.py` shows the result
locally and `npm --prefix app run test:comic-site` checks it. The pages are
static files the backend delivers complete (`ComicPagesController`); the
application has no route for them and links with plain anchors. Open:
embedding in other sites, counting the visitors who come from a sheet, a
start page that greets them, and the review of the AI-written teacher notes
of the first unit by a person. Entries in directories and communities are the
Product Owner's steps. See
[the concept](docs/concept/idea-comics.md).

## Product decision of 26 December 2026: SkillPilot introduces itself with its idea

SkillPilot is an idea before it is an offer: a curriculum becomes an open map
of learning goals, an AI coach guides the learner through it, and SkillPilot
saves the progress and works out the next step. It is not primarily about
Claude or about the curricula that happen to exist already. They are examples
(#677).

- **Public texts.** The README, the description and the preview picture of the
  repository, posts and entries elsewhere begin with the idea: "Every learner
  has a next step. Make it visible." They name an AI provider or a curriculum
  as an example, or where the reader needs it, for instance in setup steps and
  requirements. What exists today stands apart from the idea and promises
  nothing that is only planned.
- **Example for visitors from all over the world.** The Linear Algebra course
  exists in English and German and has a public learning map. An excerpt from a
  recorded learning session and this map show the idea at work.
- **Language of the website.** A first visit follows the browser: German in a
  German browser, English in every other one (`LanguageContext`). Only a choice
  is stored, and it counts from then on. The documentation site follows the
  browser as well. There, opening a page of one language stores that language.
- **Quickstart.** The English page leads to the first problem in Linear
  Algebra, the German one to the first problem at the Gymnasium. Their text,
  pictures and films therefore differ on purpose. Since 1 January 2027 both
  stand in the design of the home page, and the browser draws the film from
  photos of the current pages. Whoever changes the home page or the setup takes
  these photos anew. The narrator of the learning scene speaks this film too,
  and the film says that the voice is generated. A changed sentence is recorded
  anew, and somebody listens before it is published
  (`docs/quickstart/video-production.md`).
- **Honest pictures.** A picture of a learning session says where it comes
  from: a recorded session, its coach, a simulated learner, our own layout,
  waiting time cut. A drawn map shows real goals with all prerequisites the
  next step needs. The course is "aligned with" MIT 18.06, links to MIT
  OpenCourseWare and claims no cooperation.
- **Announcements.** Posts and entries outside the repository need the Product
  Owner's word each time.

## Product decision of 12 December 2026: curriculum scope, timing and a coherent learning path

This is a **general directive for every subject and course**. The official
curriculum governs the scope of topics and their place on the timeline
wherever both are compatible with a coherent learning path. SkillPilot
decides how to teach them. A syllabus need not spell out each learning
step, method, example, task or prerequisite.

- Work through the intended independent performance with the knowledge
  available at that point. If the official scope or timing would leave a
  gap, **close it**. The Product Owner authorises these decisions without
  further consultation, including in analogous cases.
- Teach a local step where it is used. If a distinct skill must already be
  available, secure its prerequisites and a real learning place by first use.
  Bring forward the necessary part of a later topic when needed. Preserve
  the remaining scope and timing wherever they work.
- Keep the official assignment and the actual learning placement distinct.
  Record what the source establishes, where the learner would get stuck,
  what changed and how the repaired path was checked. Never invent official
  backing. A preparation does not make the entire topic or its exam an
  additional course requirement.
- Apply this to goals, units, tasks, cards and their course projections.
  Before removing material, check both its curricular scope and its use by
  later learning. If needed, provide the full preparation. Where neither
  applies, keep it outside the required path. Preserve learner results.

This directive also governs how to read earlier subject-specific rules
about exact source wording or a fixed year or term. See the
[general design principle](docs/concept/skill-graph/general-goal-system-and-migration.md#sec-sga-goal-system).

## Product decision of 12 December 2026: real Abitur examinations set the performance standard

Use the curriculum and current examination rules for scope, timing and format,
subject to the learning-path decision above. Use published exams actually sat
by candidates to establish the depth and character of independent work.
Check the Land, qualification, subject, level, year, choice rules, material,
permitted aids and marking expectations. A single option or year cannot add
or remove compulsory content. Identify examples, pool tasks and comparisons
from other Länder as such. Keep any unsupported claim open.

- For the same Sek II skill at the same level, aim for a common standard
  across Länder. Use the most demanding comparable performance found in
  actual papers, keeping the task's aids, data and time together. Compare
  basic and elevated levels separately. Do not combine obstacles from
  different papers, import topics or infer a national maximum from a sample.
  Work backwards to the unit's final task. Teach missing steps before
  testing them independently. Tell learners which part they demonstrated.
- For a generated Abitur, independently compare the complete delivered exam
  with actual papers under equivalent conditions. Check every allowed
  selection for comparable demand, guidance, workload and scoring. Resolve
  material discrepancies before release as an Abitur simulation. Passing
  the paper cannot establish a skill the candidate could bypass.

Use the existing [exam review](docs/production-pipelines/exam-example.md)
and [worked comparisons](docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md#abiturniveau).

## Binding product decision on learning entirely in coach chat

On **23 November 2026**, the Product Owner confirmed that once the learner's
general learning scope (Personal Curriculum) is configured, the entire learning
path must be possible in the coach chat alone. The Cockpit and the learning map
are optional for learning. This applies across subjects, providers and plan
settings, with Autopilot on or off.

**Autopilot determines only who chooses the next frontier goal.** With Autopilot
off, the coach presents the eligible goals and the learner chooses in chat.
With Autopilot on, the backend chooses the next goal from that same frontier
and the coach guides the learner to it in chat.

Acceptance requires **zero mandatory Cockpit visits** to enter a unit or nested
unit, work on a goal, practise, take or leave an assessment, pause, resume,
complete the assignment and, if desired, start eligible voluntary study.
A required Cockpit handoff is a product gap even if it occurs only once.
See the [learning workflow](docs/concept/runtime-workflows/learning-workflow.md#sec-learning-workflow).

**Q4 offers its Abitur papers in chat (26 December 2026, decided by Claude
under issue #668 and reported to the Product Owner).** An Abitur task under a
catalog cluster with `release.kind = "offer"` is an individual offer: the
backend offers it only when the learner explicitly chooses it. A section of
the view that holds nothing but exams counts as this choice. Whoever chooses
"Q4 · Wiederholung und Abitur" or "Abituraufgaben" in chat gets its final
exams on offer, with AutoPilot on and off
(`LearnerService.resolveGlobalAssessmentFocus`). A section that also holds
learning goals keeps offering those alone. Before this rule a learner who had
finished Q3 found an empty offer in Q4.

**The coach starts the goal AutoPilot chose (4 December 2026, decided by
Claude under the Product Owner's standing approval and reported to him;
qualified after the independent review of the same day).** A coach read writes
nothing. Only the context read of the Claude coach asks for the choice; the
contexts Claude's write tools return, the ChatGPT and Gemini lanes and every
other read carry none (the ChatGPT read names the choice since 8 December
2026, see the correction below). For a learner whose Personal Curriculum is set up and
migrated, with AutoPilot on, no goal in progress, the plan-following
preference off (also with zero plans) and no completion route owning
navigation, the read carries the frontier goal the Cockpit read would start,
chosen read-only by the same function on the same frontier
(`LearnerService.autopilotFrontierChoice`) and with the Cockpit's card
inputs: the default focus counts when no focus row is stored, and a stale
stored active goal counts as cleared. It is `backendChoice` of
`ai/CoachGoalOffer`. The offer, its order and the ids
`set_skillpilot_active_goal` accepts are unchanged. The Claude context marks
that frontier entry `autopilotChoice=true`; with a published choice the
guidance state is `autopilotChoice` and `stateMachine.requiredAction` is
`setActiveGoal`. The guidance gives one order: first a pending completion
contract is confirmed and the context reloaded, then the card step the newest
`cardStep` publishes (`practiceAction`, or the unit card check once the
learner agrees), then the marked goal of the newest context starts without a
list or confirmation; a declined card check leads to the marked goal, and a
learner who names another listed goal gets that one. A failure of the
choice's own data yields no mark and one warning, never a failed read. An
active-goal write of a frontier opening that the default focus covers keeps
that focus when no focus row is stored, as the Cockpit does; a direct entry
into a child the frontier does not offer still makes the child the focus
(22 November decision). Writes that already start a goal with AutoPilot keep
their paths. Built for Claude; in the ChatGPT lane the choice was built on
8 December 2026 with plugin 1.2.3 (second part of package P5) and is in force
from the deployment of that backend, while the other rules of issue #230
were built there on 7 December 2026 (PR #413) and are in force from its
deployment (see the decision of 1 December below and "ChatGPT Coach 1.2.3"
there);
Gemini is unchanged. See the
[coach boundary](docs/concept/runtime-workflows/provider-neutral-coach-boundary.en.md).

**Without AutoPilot the backend names the goal to propose (24 December 2026,
decided by Claude under the Product Owner's standing approval and reported to
him).** In the chat walks of five Physics blocks without AutoPilot the coach
got a bare list of goals and began the next blocks before the closing task of
the current one. Where the learner chooses and follows no plan, the Claude
context therefore marks one frontier entry `suggested=true`, and the guidance
says how to propose it: the coach names it first, a plain "weiter" chooses it,
and any other offered goal the learner names starts instead. It is the goal
AutoPilot would start after the learner's latest completion in the current
focus (`LearnerService.suggestedCoachGoalId`), so a unit ends with its closing
task before the next one begins. A card deck is proposed only when nothing
else is offered, because the card step brings the cards. The context a saved
result returns carries the same mark. The learner still decides. The offer,
its order and the accepted ids are unchanged, and nothing is stored. ChatGPT
and Gemini are unchanged.

## Applying the decision of 12 December 2026 to cards

Check the precise skill the card asks for against both the course topics
and the work learners need to do. A course tag or the absence of the exact
wording in the syllabus cannot settle this. Where a card belongs, secure
the prerequisites by first use. Where it lies outside both, exclude it
from the course's offer and count. A change of course keeps the identity,
schedule and verified results of the card.

The [first reviewed case](curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-complex-v1/cards.md)
is the polygon of the roots of unity. Solving individual complex equations
does not establish the general construction. The GK with this deck counts
seven cards. The LK counts eight and the eighth waits for its origin.
This decision refines the default release rule below. It gives no credit
for an omitted card or its origin.

**Wagen and Zisterne (13 December 2026).** Before offering an existing
deck in another course, check the actual learning basis, including required
preparations. Check both the deck and the unit. The Bavarian mechanics and
analysis decks use [the reviewed scope](backend/src/main/java/com/skillpilot/backend/service/srs/SrsCardScope.java).
A card needs a counted origin that teaches its content. A joint question
needs every part. A preparation about speed changes alone does not include
the geometric tangent. The same check applies to the individually reviewed
cards in other courses. Preserve the existing release checks and the learner's
schedule and results. See the [course comparison](curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-motion-v1/projections/README.md#karten).

**Cards outside the learner's curriculum (built 24 December 2026).** In
Mathematics and Physics a card whose understanding goals all lie outside the
learner's curriculum of the subject is neither offered nor counted. The
curriculum here is every goal of the learner's view, targets and
preparations. Before, such a card was released at once and untaught: nine
upper stage cards in the lower stage of Baden-Württemberg, and with one
common lower stage deck 30 to 109 cards per Land. The national courses keep
their stricter rule, a counted origin. A card without a named origin stays.
Nothing stored is rewritten. A card returns when a change of course brings
its goal in. The rule is `SrsCardScope.withinCurriculum`, applied by
`LearnerService.baseCardScope`; other subjects are unchanged. Since 28
December 2026 a preparation counts only if a target of the course needs it.
A view can still list the preparations of a task that has left the course;
nobody learns them there, so their cards came untaught.

## Product decision of 9 December 2026: the extremum criterion with the second derivative has its own goal

The Product Owner reported a gross error in Hessian G9 E.3: no goal text of
the chain `350fc8b1` → `b3604df4` → `d5feba00` stated the criterion
$f'(x_0)=0$, $f''(x_0)\neq 0$, and the image of `d5feba00` showed a saddle
point as the picture of an extremum. He decided on **9 December 2026**:

1. **The rule.** The $f''$ criterion is the focus of a goal of its own with
   its own exam in every Land. The sign change of $f'$ stays as the idea and
   as the fallback for $f''(x_0)=0$. The $f'''$ criterion for inflection
   points stays in the learning path in every Land. An official text that
   names "notwendige und hinreichende Kriterien/Bedingungen" for extrema
   counts as a witness of the goal.
2. **Four packages.** The remodelling of "Funktionsuntersuchung
   ganzrationaler Funktionen" is decided and runs in four packages
   (`tmp/extrema-handover/astra/konzept-v2.md`):
   1. the new goal everywhere;
   2. the order of learning and the source bindings, with the retirement of
      `b3604df4`, `d5feba00` and `d78946f9`;
   3. tasks, cards and images;
   4. course and stored-state acceptance.
3. **Built in package 1.**
   - The goal "Hoch- und Tiefpunkte mit der zweiten Ableitung bestimmen"
     (`d2b8f4e7`) requires `350fc8b1`. Its exam `65cfab82` has 20 points and
     passes at 17.
   - `d5feba00` now requires `b3604df4` and the new goal.
   - The cards are `c17` to `c19`; `c09` is retired.
   - Both goal images are own drawings, approved by two independent reviews.
   - In 64 views the goal and its exam are regular targets: 13 Länder, with
     Baden-Württemberg and Hamburg also in the lower stage.
   - In the 18 views of Mecklenburg-Western Pomerania, Saxony, Thuringia, the
     Berlin Grundkurs and the four national views the goal is a preparation.
     It is placed in the section of the chain before the entry that holds
     `d5feba00`, and its exam stays out of the learner's projection, as the
     closing task of the Physics goal `b77a7e93` does where that goal is a
     preparation.
   - The analysis deck `ca708087` is a regular target in the lower-stage
     views of Baden-Württemberg and Hamburg. In the four Bavarian views it
     has been missing for all analysis goals since before package 1; that
     belongs to package 2.
   - In all eight Hessian views the task `911c3dd4` stands in the
     optimisation group of E.3 directly after `2850e8f6`.
4. **Not built yet.** The texts of `350fc8b1`, `b3604df4`, `d5feba00` and
   `d78946f9` are unchanged. No goal is retired. `7feaaebd` is unchanged.
   Packages 2 to 4 are open, and their findings are collected in
   `tmp/extrema-handover/paket1/befunde-fuer-paket2.md`.

## Product decision of 9 December 2026: an orientation shows what a unit is about and fixes no direction

In his check of the ChatGPT lane the Product Owner saw the coach present the
outlook of an orientation goal as "Lernpfade" and ask which of them the
learner wants ("Drei spannende Lernpfade erwarten dich", "Möchtest du diesen
Pfad näher entdecken?"). He decided on **9 December 2026**: an orientation
goal conveys what the unit it opens is about and what that is good for, and
it sparks interest. It must never give the impression that the learner picks
a direction that is then pursued for good.

1. **The rule.** The entries of the reviewed outlook (`paths` in the data)
   are the topic areas of the one part of the curriculum the goal opens (a
   subject, a course or a unit), not alternatives: all of them belong to it
   and are learned, none is chosen or dropped. Toward the learner the coach
   calls them topic areas ("Themenbereiche"), never paths, learning paths,
   routes, tracks or directions, and introduces the overview so that it is
   clear that all of it lies ahead. What the learner is curious about opens
   the conversation and decides nothing about the way ahead; the coach never
   says that a choice or direction was set, saved or will be pursued.
2. **What is stored.** Only the completion of the orientation; the interest
   is not stored. The `pathId` passed with the completion keeps its one
   effect, which this decision does not change: where the learner chooses the
   next goal (AutoPilot off, no followed plan, no successor started) the
   first offered goal of that entry starts, and the choice after it is free
   again. The coach calls that the entry point and no commitment.
3. **One source.** `ai/OrientationPurposeGuidance` holds the wording in
   German and English. The ChatGPT lane states it where a rule that must hold
   at once belongs, in tool results: as a policy of every orientation
   context, in the instruction of an orientation goal and in the result of an
   orientation completion (`OpenAiDeCoachContextProjector`,
   `OpenAiDeV1McpContractAdapter`); and also in the server instructions and
   in the skill and coaching policy of plugin 1.2.3. The policy reaches a
   session with the installed 1.2.2 as well. Field names, schemas, tools,
   descriptions, annotations and UI resources are unchanged. The server
   instructions belong to the advertised contract, so its fingerprint changes
   as it did with the formula rule, and the skill belongs to the submission
   ZIP, which was a new one (SHA-256
   `c1724de7f14fcf454b399b482c46ff0d02f8897f4507b0779397f97be026e2d4` at
   that point; the submission dossier names the ZIP in force).
4. **Claude, the same day** (his word: the same problem there must be fixed
   as well). In the Claude lane the interest never had an effect: the context
   carries no identifiers of the entries and the backend alone decides what
   follows. The wording had the same fault in a milder form; in the coach web
   run of 7 December 2026 the coach asked "Welche dieser drei Richtungen
   interessiert dich am meisten?". The Claude context now carries the rule
   from the same source as `orientationOutlook.instruction`, before the
   entries and in the session language (`ClaudeV1CoachContextProjector`).
   That is a tool result: the context has no declared output schema, so no
   tool name, description, annotation, schema or server instruction changes,
   the completion contract fingerprint stays, no learning session pauses, and
   there is nothing to report to Anthropic. The server instructions ("do not
   invent paths", "summarize the positive direction") and two sentences of
   the published skill 1.2.2 ("a path choice starts a tailored follow-up")
   keep their wording until Claude plugin 1.2.3, which is published after
   Anthropic's decision. No work on Gemini.
5. **Evidence so far, and acceptance.** Wording rehearsals with real
   models and without tools, on the outlook that production returned for
   portal case P2. ChatGPT lane, through the Codex CLI: the orientation rules
   of the skill and the context with the new policies and instruction. The
   coach wrote "drei spannende Themenbereiche, die alle zu deinem
   Mathematikkurs gehören", asked "Was davon macht dich besonders
   neugierig?", and answered the question whether only Analysis follows now
   with "Du wirst alle drei Themenbereiche kennenlernen" and "Dein Interesse
   legt aber nicht fest, was du anschließend lernst." Claude lane, a Claude Opus subagent with the
   orientation parts of the server instructions and of the published skill:
   without the rule it wrote "Es gibt drei große Wege", "Welcher dieser Wege
   spricht dich spontan am meisten an?" and later "Deine Wahl eben"; with the
   rule in the context "Zum Kurs gehören drei Themenbereiche. Alle drei
   lernst du, keiner fällt weg" and "Damit legst du nichts fest". A rehearsal
   is no acceptance. With the new ZIP the case runner played P1 and P2
   against production the same day, which still ran the previous backend
   ([OpenAI portal cases on production](docs/qa-ci/openai-portal-cases-on-production.md)):
   both passed with the tool calls of the case file, the `orientationPathId`
   included, and the coach wrote "Drei spannende Themenbereiche erwarten
   dich". All eight cases were played on the deployed backend late that
   evening (production commit `5c9616d3043b`, reasoning effort medium): seven
   passed at once and P4 on its repeat, after the model had mistyped a
   receipt value and the coach had recovered from the conflict by itself. In
   P2 the coach wrote "drei spannende Themenbereiche" and named no path, no
   direction and no saved choice. The acceptance is the Product Owner's look
   at an orientation in the ChatGPT client and in Claude.

## Product decision of 9 December 2026: a formula stays readable in a spoken conversation

In his voice test of the ChatGPT lane the Product Owner saw a system of
equations only as the transcript of speech ("x plus y gleich zwei"), which a
learner cannot follow; the same system was readable once the coach put it into
the chat as a formula block. He decided on **9 December 2026**:

1. **The rule.** As soon as the coach uses a formula in voice mode, it also
   stands in the chat as set mathematics, whatever the context: a task, an
   explanation, a hint, a calculation step, a solution or feedback. A short
   formula may stand inside a written sentence. A system of equations or a
   transformation in several steps is one connected block with one line per
   equation or step. What is spoken may name the operators in words. The rule
   changes how a formula is shown, never what the coach may reveal or when.
2. **One source.** `ai/FormulaDisplayGuidance` holds the wording in German and
   English. The ChatGPT lane states it in three places, because a rule that
   must hold at once belongs in a tool result: as a policy of every context
   (`OpenAiDeCoachContextProjector`, beside the delimiter policy), in the
   server instructions, and in the skill of plugin 1.2.3. The policy reaches a
   session with the installed 1.2.2 as well; the `policies` list has no fixed
   length. The rule names no host and none of its mechanisms. No tool,
   description, annotation, schema or UI resource changes, but the server
   instructions belong to the advertised contract: its fingerprint changes,
   and after the deployment a ChatGPT learning session with a completion
   receipt may ask for a new "Lernen starten".
3. **Why speech alone cannot show it** (read on 9 December 2026 from the
   Codex extension 26.51201, not observed in the running client). In voice two
   models work: a speech model talks, and the ordinary agent behind it does the
   work. Only the agent sees the skill, the server instructions and the tool
   results, and only the agent can write into the chat. The speech model gets
   the agent's answer as text and says it in its own words; the chat shows the
   transcript of that speech. The client tells the agent, when voice starts,
   how to display exact Markdown during voice; such a message is rendered like
   an ordinary answer, mathematics included. The rule therefore asks the coach
   to use the means its host gives it. In that client a formula between single
   dollar signs is not set at all, which the delimiter policy already avoids.
4. **Claude and Gemini are unchanged.** Nothing in the Claude lane changes
   while Anthropic reviews; the Claude coach gets the rule after Anthropic's
   decision, from the same source. No work on Gemini.
5. **Acceptance** is the Product Owner's run in voice mode: have a system of
   equations set as a task, then have a transformation explained. Every spoken
   formula is set in the chat as soon as the coach uses it, and the two
   equations of the system stand one below the other. It is open.

## Product decision of 5 December 2026: a course offers a task only within its course

On **5 December 2026** the Product Owner decided: a course offers a task only
when everything it requires belongs to the course. Built in package KR on the
coordinator's decisions E1 to E6 of the same day and his decisions on the
independent review of the same evening. Guideline of that review: the rule
acts only when state is read; no read, personalization or import path deletes
or devalues stored state because a task is not offered in the current course.

- **Whom it affects.** A subject scope cut to exactly one course, a stored
  `GK` or `LK`. The course is the learner's stored course of the subject,
  not the view's: the rule acts in the lower stage too, wherever a `GK` or
  `LK` is stored and the backend already filters the subject by course. With
  a stored `GK`, the course-neutral Mathematics Sek I views of
  Baden-Württemberg and Rhineland-Palatinate lose four tasks each. Both
  courses (`GK+LK`, `ALL`), no stored course and the Bavarian Mathematics
  view, whose course filter is switched off, keep every task.
- **Which task.** An atomic assessment, an exam or a practice assessment
  (`CompletionProfileCompiler.isAssessment`); an understanding goal, an
  opening and a card deck never are. It is out when one of its direct
  `requires` of its own subject, a required cluster read as its atomic goals
  (E1), belongs only to the other course by the backend course filter's test
  (`matchesCourseFilter`: tags and release course level, not applicability).
  Both directions count, a Grundkurs task with a goal of the Leistungskurs
  only and the reverse. A task that directly requires a task taken out is
  taken out as well, up to the fixpoint (`CourseTaskScope.notOffered`); this
  reads only direct requirements and so keeps E1. A requirement of another
  subject never takes a task out; it stays a preparation as before (E6,
  way a).
- **What "not offered" means.** The task is no goal of the learner's Personal
  Curriculum: no target, no offer (frontier, plan continuation, handoff,
  activation, navigation, resume, new plan selection, learning focus), no
  count and no demand. It does not come back as a prerequisite of another
  goal: the closure of the learning basis is cut at it
  (`CompletionCanonicalGraphResolver.loadForAtomicSeeds` with the cut). An
  understanding goal that requires such a task stays a target; its
  requirement on the task is dropped from the learner's graph. The goals that
  were in the learning basis only through such tasks leave it with them. A
  catalog cluster that keeps no atomic goal in the learning basis leaves the
  targets; before, it made the coverage of a new plan unavailable (409 in
  Hessian Physics GK).
- **One function decides.** `CourseTaskScope` in the backend, called once in
  the course filter of `LearnerService.projectGoals`; the projection carries
  what it took out (`courseExcludedGoalIds`). The app's twin
  `app/src/utils/courseTaskScope.ts` takes the same course membership
  (`goalInCourse`) and the same fixpoint; it serves the tools that rebuild a
  learner's scope from the authored view, today the learner reading of the
  unit validator (`app/scripts/lib/viewLearningUnits.ts`), which reads a
  course-neutral view also under a stored `GK` and `LK` (73 readings with a
  stored `GK` differ from the view's own and are validated, none with a
  level 1 finding; none with `LK` differs). The Cockpit follows
  the backend's delivery, which holds no such task. Trainer, Explorer, goal
  books, exports, packages, `validate:composition-views` and the quality
  gates keep reading the authored view. Both sides assert the fixture
  `contracts/composition-view/v1.4/examples/course-scope`
  (`CourseTaskScopeFixtureTest`, `app/scripts/testCourseTaskScopeFixture.ts`),
  with one case each for the course membership by release level, for the
  stored course on a course-neutral view and for the fixpoint.
- **Closing task of a national block.** `national-course-targets.json` (17
  December 2026) admits eleven Physics goals to the course without a Land,
  although their older tag names only the other course. The released closing
  exam of such a block is offered with them. Since 28 December 2026 it may
  also build on goals of other blocks, as long as each belongs to the course
  by its own tag. The free course walk had found that „Ein ungleiches
  Sternenpaar“ never appeared in the advanced course. Every other task keeps
  the rule above.
- **Coverage.** The coverage of the rule of 3 December 2026 is computed
  without such a task, so a regular target that only it covered becomes an
  obligation of its own. Measured with the probe prototype, whose exclusions
  equal those of the build in all 370 measured scopes: 158 to 162 new own
  obligations in the Hessian Mathematics GK views, 48 or 49 in Physics GK,
  none in LK.
- **Stored state.** Nothing is stored for the rule, and the rule changes
  nothing stored; a change of course brings the tasks back (E4).
  - A passed result stays and is shown.
  - A stored active task the rule hides reads as not active (frontier, coach
    context) and stays stored: through every read, the plan's automatic
    reconciliation and a personalization write that leaves the
    personalization complete (E2); it reads as active again once the course
    offers it. An explicit continuation of the plan and the learner's manual
    choices in chat pass over it and offer the next goal; only the goal then
    chosen replaces it. A directly bound exam the rule hides keeps its stored
    active goal and its binding.
  - A stored focus on such a task stays stored and reads as the nearest
    shown section above it, like a focus on a section the task placement
    emptied (decision R1 of 3 December 2026).
  - A stored plan reads without the dropped entries, which join the retired
    goals of stored plans, and stays valid while the rest carries; a plan of
    which nothing is left is unevaluable (visible as outdated, ordinary
    learning open). The stored blocks are not rewritten. A backup import
    checks and stores the plan without the course rule, as the backup held
    it, so a block of only dropped tasks neither fails the import nor
    outdates the plan; the rule applies when the plan is read (E3).
  - A card whose origins counted in the scope all left with dropped tasks is
    not counted and never released, also when a further origin lay outside
    the scope before (two German cards, `german_rhetoric_media_language_007`
    and `german_literary_forms_007`); a card with another counted origin
    keeps it. No card state is rewritten, and every deck keeps a counted
    card.
  - The coach responses carry no new field (E5).
- **Open, outside the rule.** An open personalization removes the active goal
  and the focus whatever a course offers (`!valid || required` in the
  revalidation of `LearnerService`, existing). A course change through the
  guided personalization (back to the course decision) always passes such a
  state, and so does the Cockpit's write of the Personal Curriculum for a
  learner without a saved subject scope choice, because that write drops
  the completed flow. No canonical view offers elective extensions today, so
  every course change of a canonical Gymnasium learner takes one of these
  ways; E2 holds for the reads, the plan paths and a personalization write
  that stays complete (tested through the Cockpit write of a learner with a
  saved scope choice). Any change of the Personal Curriculum also ends a
  directly bound exam (`persistPersonalCurriculum`, existing).
- **Measured on 5 December 2026** (build measurement, 370 scopes: every course
  view and every catalog scope with a stored course of Mathematics, Physics,
  Chemistry, Biology and Economics, plus Hessian controls). 106 scopes lose
  tasks, 96 tasks in all; no dropped goal stays in a learning basis or among
  the visible goals. Hesse: Mathematics GK 18 tasks (77 to 82 goals leave the
  basis), Physics GK 14 (66), Chemistry GK 4, German GK 11, History GK 11, the
  Biology catalog GK 12; no LK view and no `GK+LK` or course-free control loses
  anything. Ten decks lose cards in 74 scopes (150 pairs of scope and deck),
  at most half of a deck; none is left without a counted card. After the
  review fixes, measured again over 390 scopes (the same 370 and every other
  canonical subject's catalog nationally under each course): on the 370
  scopes 106 lose 100 tasks; the only change is the national Computer
  Science GK view, 12 to 16 tasks, because no task comes back as a
  prerequisite. The national catalogs add Chinese GK 6, English GK 10, Music
  GK 9 and Spanish GK 6 (110 scopes and 131 tasks in all). The fixpoint takes
  out no further task in any of the 390 scopes today. 25 understanding goals
  require a task taken out and stay targets: 19 in the national Computer
  Science GK view, 6 in the Chinese GK catalog. With the card rule of the
  review 13 decks lose cards in 75 scopes (153 pairs), at most half of a
  deck, none without a counted card.

## Decision of 4 December 2026: the Cockpit follows the stored course

On **4 December 2026**, decided by Claude under the Product Owner's standing
approval after the independent review: the course of a subject scope is read
from the stored Personal Curriculum alone, in the backend and in the
learner's Cockpit alike. The lower stage has no course; a stored `ALL` means
`GK+LK`; a stored `GK`, `LK` or `GK+LK` is kept; nothing stored means no
course, in every stage. The backend's delivery is unchanged
(`LearnerService.deriveCompositionScope`, `CurriculaService`). The learner's
Cockpit plans its view lookups from the stored Personal Curriculum only
(`planLearnerCompositionRequest` in `app/src/utils/compositionViewRuntime.ts`):
the display filter and the URL parameter `f` are no input for a learner's
views; it reads a stored stage and a wrapped Personal Curriculum as the
backend does; it looks a view up only where the backend does
(`isCompositionViewCandidate`: the learner's curriculum or a selected subject)
and settles every other landscape as "no view" without a lookup, so a subject
chosen directly with an empty Personal Curriculum takes its catalog units and
a subject that only supplies prerequisites takes none. A learner of the upper
stage or of both stages without a stored course therefore sees what the
backend delivers: the catalog with its units by rule. Trainer and Explorer
keep their scope (`deriveRuntimeCompositionScope` with the class or display
filter).

Before, the Cockpit's display filter (default `all`) asked for both courses
and showed a view where the backend delivered the catalog: 171 of the 960
combinations of subject, Land and stage (finding 4b of 3 December 2026;
Mathematics, Physics and Chemistry 32 each, Biology and History 17 each,
Latin and Economics 16 each, German 9; 51 in the upper stage, 120 across both
stages). A focus on one of the view's sections there was refused
(`LearnerService.setPlannedGoals`, 409) and rolled back
(`LearnerView.togglePlan`). Now, over the 960 combinations with each stored
course state (none, `GK`, `LK`, `GK+LK`), the Cockpit never shows a view where
the backend delivers the catalog. The guided personalization asks for the
course in all 171 combinations before it completes (for every duration it
offers), so a learner without a stored course there has a Personal
Curriculum written outside it. Both sides assert one fixture,
`contracts/composition-view/v1.4/examples/learner-scope`
(`LearnerScopeFixtureTest`, `app/scripts/testLearnerScopeFixture.ts`); the
overview root keeps its own presentation view, a named known difference.

Reading a missing course in the upper stage and across both stages as both
courses was built, reviewed and not adopted: it changed the backend's
delivery for existing learners (an active exam or a Verified Recall batch in
progress could be cleared or refused).

Two denominators are in use. For a canonical Land and stage without duration
and course, 174 of the 960 combinations find a view and 786 none. Counted by
whether any authored offering exists for the subject, Land and stage,
whatever its course or duration, 367 have one and 593 none.

Known points, not part of this decision: the Vite development matcher
answers `GK+LK` with one course where the backend merges the pair; the URL
parameter `offering` of a package and a campaign link with `f`
(`?start=abi26-he-mathe-k1&f=LK`) can still set a learner's course; a
completion route can keep a `currentGoalId` that a read just cleared; the
display filter does not mask a merged pair.

## Product decision of 3 December 2026: a regular target that nothing covers must be passed itself

On **3 December 2026** the Product Owner decided: a regular target that no
exam and no card deck of the learner's scope covers must be passed itself. For
a target that an assessment covers everything stays as it is: it is passed on
its own, or credited through the passed assessment. The rule for the parts A to
D of the Hessian E.1 unit assignment is untouched.

**Why.** The automatic completion gave a goal demand only as an obligation
(assessment, card deck, required unit entry, required regular goal) or as a
prerequisite of one. A regular target without such a consumer was waived with
`no_remaining_demand` before the learner had done anything, together with the
preparations only it needed. In chat a learner of Politik und Wirtschaft,
Bavaria, Sek I (no exam) was offered only card decks after 16 goals; 298 of
its 308 regular targets were waived at the start.

**The rule as built.**

- A *regular target* is an atom of the seeds of the learner's learning basis
  (`learningScope().seedAtomicGoalIds()`; without a learning basis the targets
  minus the preparations) that is no assessment, no card deck and no
  orientation goal.
- It is *covered* when it lies in the prerequisite closure of an assessment or
  deck obligation of the learner's Personal Curriculum. The closure is computed
  without results on the compiled scope `automatic:personal-curriculum`, after
  the individual assessment offers that this scope treats as optional are
  removed (`CompletionApplicationService.automaticAssessmentCoverage`), and is
  cached beside the compiled scopes per scope identity and catalog generation.
  Cache keys hold a digest of the coverage, the cache counts the IDs of its
  keys and entries against its budget and keeps no entry above it. When the
  coverage cannot be compiled (for example a cycle), no regular target gets an
  obligation of its own and one warning names the scope identity; the scopes
  read as without the rule.
- An uncovered regular target is an obligation of its own
  (`LearnerService.ownDemand`, carried as `OwnDemand` into the compiled
  scope), cut to the targets of the scope being compiled. Its demand reaches
  only goals outside the coverage: its uncovered prerequisites, preparations
  with a learning place included, carry derived demand, while a covered goal
  keeps exactly the status that the assessments, decks and the earlier
  required set (extension preparations, exercises marked
  `requiredForRegularLearning`) give it (`CompletionEvaluator`, second pass). The direct pass of
  an exam therefore still credits what it covers, also when an uncovered
  target requires it (Hessian Mathematics G9: the passed exam `4f265904`
  credits "Diagramme lesen", and "Diagramme deuten", which no exam covers, is
  offered on that credit). The frontier offers an uncovered target once each
  prerequisite is passed or credited (`CompletionEvaluation.ownDemandGoalIds`).
  A unit scope never takes over a goal that an assessment elsewhere in the
  Personal Curriculum covers. The automatic completion, the frontier,
  `scope_completed`, the completion route tools and the plan completion
  (`getLearningPlanCompletionContext`) read the same obligations.
- Since the course rule of 5 December 2026 (decision at the top) the coverage
  is computed without the tasks the learner's one course does not offer: they
  are no goals of the Personal Curriculum. A regular target that only such a
  task covered is an obligation of its own.
- A strict focus whose open target waits for an open target of the Personal
  Curriculum outside the focus is not complete and offers nothing to start; the
  backend leads to the broader focus (`requiredAction=setScope` with its
  choices), as for a completed focus. The same dead end existed before the rule
  for a strict focus on an exam whose open prerequisite lies outside it.
- Unchanged: a selected unit assessment route keeps an empty required set (four
  matching passes A to D still complete Hessian E.1); extension preparations
  and exercises marked `requiredForRegularLearning`; the refusal of a required
  goal outside the graph's targets; exams, decks, orientation goals and
  required unit entries; the card release (a card enters the box only when its
  understanding goals are passed or credited); every stored result. A covered
  goal keeps derived demand only; not every regular target is an obligation.
  Orientation goals are no obligations of their own, but one that a demanded
  goal requires is demanded with it (Bavaria, Italian Sek II: the opening
  `7c89bfc4` before its six regular targets).
- A covered regular target can stay pending after every exam and deck is
  passed when another unchanged obligation requires it, as without the rule
  (Hessian Physics Sek II and cross-stage: the required unit entries
  `09029573` "Freier Fall experimentell untersuchen" and `971beafa`
  "Gleichförmige Bewegung und Geschwindigkeit" and the required exercise
  `e0004439`).
- Nothing stored is rewritten. A stored automatic completion workflow keeps its
  revision and is evaluated under the rule: a scope that read complete only
  because uncovered targets were waived reads incomplete, without a notice. The
  completion contract of the coach (fingerprint of tools and instructions) does
  not change.

**Measurement of 4 December 2026 on the catalog after package H5 (commit
`5521cfe47f`).** This paragraph records one measurement, bound to that
commit; later curriculum packages do not update it, so its totals are no
standing facts. The scratch harness `WaivedTargetsMeasurementTest` (not committed) evaluates
a fresh learner in 1,506 rows: each subject of the Gymnasium catalog alone,
for every Land and the stages Sek I, Sek II and cross-stage, with course (GK,
LK) and duration (G8, G9) varied separately and a variant skipped when its
regular targets equal those of its base row. 1,073 rows hold 200,745 regular
targets; none is waived (before the rule, on 3 December 2026 and that day's
catalog, 845 rows waived 61,212 of 200,769). 61,223 of them are uncovered.
With every exam and deck passed and nothing else, the pending regular targets
are exactly the uncovered ones in 1,069 rows; in the other four, Hessian
Physics Sek II and cross-stage with GK or LK, 10 or 11 covered targets are
pending as well, through the obligations named above. No covered goal has
another status than without the rule, at empty mastery and with every exam
and deck passed. 22,327 preparations with a learning place carry demand and
none is waived. For a fresh learner 84 goals stay outside the demand: 80
Physics orientation goals in 58 rows that no target requires, and the
individual assessment offer of the Hessian E.1 material in the four Hessian
Physics rows named above. Passing everything the required frontier offers,
round by round, reaches every regular target: Politik und Wirtschaft Bavaria
Sek I 308 of 308, Biologie Bavaria Sek II 352 of 352, Physik Hesse Sek II GK
288 of 288, Englisch Hesse Sek II 89 of 89. The measurements of 3 and
4 December 2026 before H5 are in the history of pull request #363.

## Product decision of 3 December 2026: every section of a view is a learning unit

On **3 December 2026** the Product Owner ordered the conversion to learning
units in three phases: first the structure, fast, for all subjects and all
Länder; then the worst blunders; then the level of the linear algebra course.
Opening, English label, closing tasks and equality inside a Land family are
measured levels from now on, no longer conditions for being a unit. Phase 1 is
built:

- **The rule.** In a composition view of any format, every `structure` node
  that holds a regular target below it is a learning unit of the view's
  course. Its id, label, parent (the nearest section above), sibling order and
  own goals (the targets under it and under no deeper section) are read from
  the view. Sections become units without any view entry, and no file under
  `curricula/` changes. A `learningUnit` object (composition view 1.4) stays
  valid and only adds authored facts (promise, revision).
  `learningUnitCoverage` is computed for a view below format 1.4, which does
  not state it. In format 1.4 the published schema still requires the field:
  a stated `complete` stays a checked assurance, and a stated `partial` may
  come from the earlier model and stays as stated even when the derived
  coverage is complete. A catalog cluster inside a section stays a grouping
  inside that unit.
- **Opening.** A unit's opening is its own orientation goal when that goal is
  its first child, or the one a learning material binds
  (`curricula/unit-learning-materials.json`, the pilot E.1 to E.3). A unit
  without an opening is a valid unit; nothing waits for an opening that does
  not exist.
- **Levels.** Among the unit findings only level 1 (structure) is an error: a
  target under two units of one view. Besides the unit findings, an invalid
  `learningUnit` declaration and a wrong or missing coverage statement of a
  1.4 view fail as the unchanged schema and checks require, and the Linear
  Algebra course keeps all its rules hard. Level 2 (the worst blunders, phase
  2): the board order cannot be
  built (`LU-E2`, E3, E4), a unit without a task, a unit above 8 goals, a task
  outside every unit with goals, a Land family that places a shared goal or
  section differently, merged views that disagree. Level 3 (the course level,
  phase 3): no opening, `LU-R1`, no English label, no promise, `LU-R3`. No
  reader refuses a view for a level 2 or 3 finding.
- **Readers.** `validate:composition-views` and `validate:learning-units` stay
  hard for level 1 and, unchanged, for the linear algebra course. For views,
  only `validate:learning-units` writes every level 2 and 3 finding to
  `tmp/learning-unit-findings/findings.json` (git-ignored and not committed,
  about 36 MB; no freshness gate) and prints a summary table per subject;
  `validate:composition-views` counts and prints them. The
  learner map and goal tree show every section with a target as a unit: its
  board draws the order of `app/src/utils/boardOrder.ts`; a board whose order
  has a cycle keeps its earlier order, and so do the boards a learning plan, a
  learning material or a stage identity binds. An undeclared section that
  would merely wrap one atomic goal stays a unit in the model, but the map and
  tree present that goal directly, as the rule of 21 November 2026 asks. A
  view whose derived coverage is complete qualifies for the map like a course
  that states complete coverage; Mathematics and Physics keep the map in
  every view. A view of another subject that leaves a target outside every
  section is not offered in the map and leaves no trace there: the subject
  stays in the goal tree, and a learner with no subject left in the map sees
  the note that leads to the tree. The map's construction-site note is gone.
  The backend reads the
  same rule; a section's focus ID stays `composition:<view>:structure:<node>`,
  so no stored focus, plan section, card state or unit assignment changes its
  ID.
- **Packages.** Old package formats will export a view without its units
  instead of refusing it (decided, not built; it amends decision 2 of
  30 November 2026 once built). Until then the goal book, the packages, the
  stage-plan materializer and the view editor are unchanged.
- **Images.** The goal-image line ended with Mathematics batch M04.

**Measured on 3 December 2026.** On the 289 views of Mathematics, Physics,
Chemistry, Biology and Economics the projection reproduces the probe of that
day: 14,120 sections with a goal below them (probe 14,172), 11,323 owning goals
(11,351), no target under two units, 2,580 units above 8 goals (2,594). The
differences come from the Cockpit's applicability filter (jurisdiction and
course duration), which the probe did not apply, and from goals at the top
level of a view, which lie outside every section. Over all 387 Gymnasium
views: 17,645 units, 11,871 owning goals, 430 with an opening, 2,871 above 8
goals, no level 1 finding, 85,988 level 2 and 135,498 level 3 findings (the
two Hessian Mathematics Sek II views count the root the runtime unwraps onto
their stage goal as a unit). If
every catalog cluster inside a section were its own unit, 602 of the 2,871
oversized units would fall to 8 goals or fewer and 2,269 would remain; the
clusters stay groupings in this package. The Cockpit projection is unchanged
for every goal except that 18,951 goals carry added metadata fields: 18,775
section goals their English label, first child and preparations, and the 176
roots the runtime unwraps onto a canonical goal the same fields with their
view and node ID. In the learner map,
Mathematics keeps its 7,158 unit boards, 6,878 of which now draw their
modelled order (6,902 were stand-ins before), and Physics its 3,122 (2,889);
2,516 and 1,863 single-goal sections are still presented by their goal. 972
of 29,763 sibling lists of the Mathematics tree and 148 of 13,069 in Physics
change their order. Of the 197 views of the other subjects, 173 qualify for
the map by their derived coverage; 18 Chemistry views and 3 Economics views
leave targets outside every section, and the 3 overview views hold no unit.

**Removable after this package, not removed** (the Product Owner sees the list
before anything is deleted): `PROVISIONAL_STAGE_PLAN_UNITS` and the Hesse
compatibility records in
`app/src/utils/learnerNavigation/learnerUnitMapPreview.ts`, the refusal of a
course that comes through a view in `app/src/utils/learningUnitHierarchy.ts`,
and the backend code that checked rules 2 and 4 as load errors (a view is no
longer refused for them).

**A task belongs to the unit of what it examines (3 December 2026, phase 2,
decided by Claude under the Product Owner's blanket approval and reported to
him; reworked the same day after the independent review).** An understanding
goal is an atomic goal of kind ordinary or orientation, a task one of kind
assessment. A task examines the ordinary goals among the atomic goals it
requires directly (its own and its catalog ancestors' requires, a required
cluster with its atoms) that are regular targets of a unit in the learner's
tree; orientation goals, preparations, memory goals and other tasks do not
count. An orientation goal opens a unit and is confirmed, not assessed
(correction of the same day): 27 Mathematics tasks, the Abitur proposal tasks
A1 to D1, named only the subject's opening and would have moved to the end of
the Einführungsphase (in Hamburg into Q1/Q2, in the two national course views
into the analysis basics); they now examine nothing and stay in their Abitur
section in all 24 views that hold them (Hesse, Berlin, Brandenburg, Hamburg
and the national views). Since 7 December 2026 (package MA) a task directly
requires only goals it examines completely, and only where these edges place
it after the content it needs in every view that holds it (rule R7); it
credits to teachers what a pass proves. So the rule places the eleven that
require what they examine like any other task, and the other sixteen keep
only the opening and stay: nine examine no goal completely, and seven would
otherwise land before content they need (record in
`curricula/DE/Gymnasium/quality/learning-units/mathematics-he-abitur-prerequisites-2026-12-07/`;
LK B1 `68a262fc` has its two edges back since 9 December 2026, because its
sample solution uses only the case $a\cdot e^{kx+c}+b$ of `d0a9e407`, not the
general chain rule `ae5010cc`: record in
`curricula/DE/Gymnasium/quality/learning-units/mathematics-lk-b1-edges-2026-12-09/`). In a merged
Grundkurs and Leistungskurs pair a goal that is a regular target in one
profile is regular, as the backend's merger decides. A task whose section
holds an understanding goal (its own or below it) stays. Otherwise its unit is
the lowest section that holds every goal it examines: if that unit lies above
the task's section, the task stays in its labelled group and closes that unit
("Abiturprüfung", "Themenübergreifende Prüfungen"); otherwise it moves to the
end of that unit, after the unit's goals and child units. Several tasks moved
into one unit keep the order in which the learner's tree listed them before
the rule (depth first in document order, inside a catalog subtree the order of
`contains`), with no tie-break by title. Before a move, check every
directly required preparation with an explicit learning place. If the
destination precedes that place by the sibling order (`after`, including
indirect edges between ancestors), keep the task in its authored section.
For example, the task on a bend in the road needs centripetal force. It
stays in Sek II even when the introduction to forces belongs to Sek I.
The preparation confers no additional assessment credit.

In the national courses of Mathematics, Physics, Chemistry and Biology, the Q4
review and Abitur collections revisit earlier work by design (16 December
decision; Chemistry and Biology since 26 December 2026). Keep
those tasks at their scheduled place even when their direct requirements
point to a single earlier unit. Use the former placement only to resume
work in progress. Existing plans keep their captured targets. Land views
and extensions without a fixed term keep their own placement rules.

A declared unit (a section with a
`learningUnit` declaration) and a unit that a learning material binds (the
reviewed Hessian E.1 to E.3 units of `curricula/unit-learning-materials.json`)
take no moved task, because their cut and opening gate are reviewed and a
moved task would fall under the gate; the rule passes over them to the next
common section above. A course unit declared on its catalog cluster and a
`programUnits` unit are no view sections, so no task moves into them either.
So no E.1 task moves and the own task with two free-fall series stays in
"Themenübergreifende Prüfungen", closing the Einführungsphase. A task that
examines nothing, or whose goals lie under no common section, stays and stays
a level 2 `taskOutsideUnits` finding. The rule changes only the parent of
moved tasks and their order in the unit: never `requires`, mastery, an ID, a
section or a file under `curricula/`. The backend removes no section: a
section the rule leaves without a goal stays a section of the learner's tree
with no goal of its own, like the sections without targets it had before.
That such a section is not shown is a display rule of the Cockpit: its goal
tree, learner map and focus picker leave it out, and a focus or plan block on
it is shown on the nearest shown section above, while what the Cockpit writes
keeps the stored IDs. In the backend the rule (`TaskUnitPlacement`) runs in
`LearnerService.getGoalProjection` without a switch (the production switch
`skillpilot.learning-units.task-placement-enabled` is removed; tests and the
equality harness that need the authored baseline set a package-private flag).
No stored data is reinterpreted except one reading: a stored focus on a section
the rule emptied is read, for the frontier and the coach context only, as the
nearest section above that still holds a goal of the learner's tree, and as the
subject's default focus when there is none; the stored focus row is never
rewritten and is exported as stored. A plan captured before the rule keeps its
goals (the rule for goals a regrouping moved, decisions of 24 and 25
November): for a plan the complete selection of a section the rule emptied is
empty, also when the section keeps a preparation, so a block that names it
keeps exactly the tasks it captured there and takes no new goal. Plan
navigation offers and starts each such task at its scheduled place under the
task's own focus, as for any goal a regrouping moved (plan view, continuation,
handoff, activation; since 4 December 2026, before that the empty content of
the section was read as unknown and continuation fell back to the subject's
first goal). A moved task
in progress stays active: its attempt reads as bound to the unit the task
moved into, and no read writes. In the app the rule
(`app/src/utils/taskUnitPlacement.ts`) runs after the Grundkurs and
Leistungskurs merge, the extension choice and every projection step on the
Cockpit's learner projection in `useAppCore`, which the goal tree, the learner
map and the focus picker share, on `projectSourceViewUnits` (with the
repository's learning-material bindings by default) and on the merged pairs of
the unit validator. The place of a moved task is runtime-only data
(`MOVED_TASK_RANK` in `app/src/goalTypes.ts`, a symbol that JSON and authored
`extendedData` cannot carry); the Cockpit's sorter keeps it, and an entry that
requires a moved task still comes after it. The teacher area places the tasks
of a course by the same rule, in its planning and in its goal tree
(`app/src/utils/trainerTree.ts`, 2 January 2027). Before, it showed them where
the authored view puts them, and the backend refused a plan that named such a
section as a whole. A section the rule leaves empty stands in none of its
trees, and an older plan that names one keeps the tasks the section held. The
goal books, exports, packages and `validate:composition-views` read the
authored view as before. Known and not changed: the Cockpit does not know a
learner's extension choice (the catalog check refuses every real view with
extensions until the Cockpit reads learner-filtered views). Shared fixture:
`contracts/composition-view/v1.4/examples/task-units`. On the 289 views of
Mathematics, Physics, Chemistry, Biology and Economics 23,406 tasks: 5,846
stay (215 of them in a unit with goals, examining nothing), 2,483 close the
unit above, 13,000 move, 2,077 stay without an examined goal or common
section; 1,293 sections are not shown; units owning goals with a task rise
from 964 to 5,296 of 11,323. Over all 387 views `taskOutsideUnits` falls from
17,725 to 2,087 and `noTask` from 12,630 to 7,678. The rework changed no
single view; in the 116 merged Grundkurs and Leistungskurs pairs 50 more tasks
move (5,947), because a regular target wins over a preparation, and 74
`LU-ORDER` findings that a removed sibling's dropped `after` had caused are
gone. These numbers were measured before the orientation correction; with it
324 task places in the 289 views no longer move (12,676) and stay without an
examined goal, 1,227 sections are not shown, and `taskOutsideUnits` over all
387 views is 2,411. The findings report has these counts per view and
subject (schema version 3, which also holds the subjects without a view, see
the next paragraph).

**All Gymnasium subjects belong to phase 1; a subject without a view takes
its catalog clusters as units (Product Owner, 3 December 2026; the rule for a
subject without a view decided by Claude under his blanket approval and
reported to him).** Phase 1 covers all 20 subjects of the Gymnasium. In 593 of
the 960 combinations of subject, Land and stage (lower, upper, both) no view
is authored, whatever its course or duration (for a canonical Land and stage
without duration and course 786 find none; see the decision of 4 December
2026), and the backend delivers the subject's catalog: `findLearnerScopeView`
finds none, and `LearnerService` adds every goal of the catalog that passes
the subject's course filter and the Land's coverage. There the catalog is the
structure. (1) Every catalog cluster with a regular target below it is a
unit: its goal ID is the unit's ID and focus ID, `title` and `titleEn` are
its labels, the nearest cluster above is its parent, the atomic goals
directly under it are its own goals, its own orientation goal as first child
is its opening, and its board follows `boardOrder.ts` (ties and a cycle keep
the catalog order). (2) A goal or cluster the catalog places several times
keeps one place: the lowest where one of its places lies below another,
otherwise the first in catalog order (depth first from the subject's root in
`contains` order). (3) The task rule applies as in a view, the clusters
being its sections: several moved tasks keep the order of the learner's tree,
and no unit of this tree is declared or bound by a learning material, so none
is passed over. (4) The findings have the levels of a view; nothing is
refused. A cluster left without a goal stays in the learner's tree, the
Cockpit does not show it, and a focus on it displays the nearest shown
cluster above. No file under `curricula/` changes, and no ID,
`requires` or mastery result. In the app `app/src/utils/catalogUnitsByRule.ts`
marks the clusters as sections by rule (view ID `catalog-units:<landscapeId>`,
`compositionAnchorNodeId`), so the one projection of
`compositionViewUnits.ts`, the task rule, the goal tree, the learner map and
the focus picker read them. `useAppCore` admits such a subject after the view
lookup answered 204, and only a subject the learner selected (the curriculum
itself or a subject the Personal Curriculum marks `selected`, the backend's
view candidate rule); while it loads and after a lookup error the subject stays
omitted. A subject that only supplies prerequisites of a selected one gets no
units: its prerequisites wait in the preparation branch as before (review of
3 December 2026: Bavarian Physics, lower stage, had shown 36 Mathematics
units). The Personal Curriculum's preparation folder gives no unit; an atomic
goal that no root of its catalog reaches has none (seven retired goals over
the 20 catalogs: Chemie 1, Mathematik 5, Physik 1), and
`validate:learning-units` reports each as a level 2 finding `noCatalogRoot`
(`CU-NO-ROOT`). In the Cockpit a stored focus on such a unit marks what the
learner's tree shows below it, so a task the task rule moved away leaves it.
The Cockpit's legacy phase filter keeps every placement of such a catalog, as
it keeps a reviewed view placement: before, it hid 44 goals and
4 clusters (Mathematik, Wirtschaftswissenschaften, Chemie) that the backend
delivers. The trainer, goal books, exports, packages and
`validate:composition-views` read what they read before; no tree of a view
and nothing of the linear algebra course changes. The backend half is built
on the same rule: where the fallback delivers the catalog (no matching view,
`CompositionViewService.noMatchingView`, not package-managed, and a subject
chosen directly with Land and stage unset), `CatalogUnitsByRule` writes the
one-place tree as a view by rule `catalog-units:<landscapeId>`,
`DeclaredCourseUnits` reads its sections as units for focus, navigation
options, plan selection, card scope and the coach's unit path, and
`TaskUnitPlacement` places its tasks; a unit by rule opens through its own
orientation goal as first child, as in the app, so guided entry starts there.
The focus, plan-selection, offer and in-progress readers read a cluster's
containment in that tree, not in `contains` (review of package C, the same
day): a cluster that rule 2 or the task rule leaves without a goal selects
no current goal, is never offered and is refused as a new focus, a plan keeps
what it captured on it, and a stored focus on it reads as the nearest shown
cluster above, as an emptied section of a view does; a stored Abitur offer
whose cluster the task rule emptied still authorizes its assessment in
progress, a task whose place in the stored focus rule 2 dropped stays in
progress, and an explicit focus on a section of a view that holds the active
goal decides the card context before a catalog path.
Measured on the 20 whole catalogs (`validate:learning-units`, configuration
`catalog:<subject>`, and `CatalogUnitsByRuleTest`, equal in every subject):
934 units, 730 owning ordinary goals, 259 of them with a task, 135 above
eight; of 1,061 tasks 33 stay, 198 close the unit above, 813 move and 17 stay
without an examined goal (sixteen Mathematics Abitur proposal tasks that keep
only the subject's opening, nine because they examine no goal completely and
seven because their edges would place them before content they need in a view
that holds them, and a Chemistry task), and none stays in a unit while
examining nothing; 75 sections and 22 clusters are not shown; 291 second
places (185 lowest, 106 first). These are the counts since extremum package 1
(9 December 2026), whose exam `65cfab82` stays in "Ableitungen zur
Funktionsuntersuchung und Optimierung nutzen", which now holds nine own
ordinary goals (1,060 tasks, 32 stay and 134 above eight before it), and
#437 (9 December 2026), after which the Mathematics task `450a77d6` moves into
that unit instead of closing the unit above (257 with a task, 199 close, 812
move before it). After #428
(8 December 2026) one Physics task moves into a unit instead of closing the
unit above (256 with a task, 200 close, 809 move before it), KK3 a (#450,
9 December 2026), whose new Physics Leistungskurs task `28c24066` moves into a
unit (1,059 tasks and 810 move before it), and LK B1 (9 December 2026), after
which 11 of the 27 Hessian Mathematics Abitur proposal tasks require the goals
they examine completely (811 move and 18 without an examined goal before it). Package MA (7 December 2026) made 10 of
the 27 require the goals they examine completely; before it all 27 named only the subject's opening and stayed without an
examined goal (252 with a task, 197 close, 802 move, 28 without an examined
goal). Mathematics,
Physics and Chemistry have a view in every combination of Land and stage, yet
the backend delivers their catalog to a learner without a stage and, in the
upper stage and across both stages, to a learner without a stored course
(their views there name a course profile; 32 combinations each). Since
4 December 2026 the Cockpit shows that catalog too: it reads the course from
the stored Personal Curriculum alone (over all subjects 171 such
combinations, finding 4b of the review of 3 December 2026; see the decision
of 4 December 2026 above). App and backend assert one
fixture, `contracts/composition-view/v1.4/examples/catalog-units`.

## Product decision of 3 December 2026: three more subjects, and progress is measured

On **3 December 2026** the Product Owner decided two things on the way to the
new form (the level of the linear algebra course).

- **Subjects.** After Mathematics and Physics, in Hesse and then in all Länder
  with the canonical form, **Chemistry, Biology and Economics**
  (Wirtschaftswissenschaften) follow. Economics is new against the strategy of
  27 November, which kept it without new work; the order of the strategy stays.
- **Phase 1 for every subject of the Gymnasium (the same day, about 17:10
  CET).** Phase 1, the conversion to units, covers all 20 subjects of the
  Gymnasium catalog, not only these five. A view serves a learner only when it
  names exactly the learner's stage, for the Land or for all Länder. Measured
  that day: 367 of 960 combinations of Land and stage (lower stage, upper stage,
  both) have an authored view, whatever its course or duration. Ten subjects
  have none at all (Chinesisch, Englisch, Französisch, Griechisch, Italienisch,
  Musik, Polnisch, Russisch, Spanisch, Tschechisch), and seven more lack one in
  single stages, mostly the upper stage (Biologie, Deutsch, Geschichte,
  Informatik, Latein, Politik und Wirtschaft, Wirtschaftswissenschaften). There
  a learner gets the catalog of the subject, whose clusters are units by the
  rule of the decision above. 528 of the 960 combinations hold the subject (a
  view is offered there, or a current atom of the catalog names the Land); the
  432 others, a subject not offered in a Land (Chinese in Baden-Württemberg, for
  example), are not applicable. Phases 2 and 3 keep their order.
- **One dashboard, the same for every subject (Product Owner, 26 December
  2026).** It shows the current level M0 to M9 of every subject and, where the
  course is cut into blocks, which blocks have M9 and what the others lack. It
  reads the central reports on `main` and judges nothing itself. Outdated parts
  are taken out. `python3 scripts/progress_dashboard.py` serves it on port 8770,
  the Workbench under `/__progress-dashboard/`. It replaces the product breakdown
  that had been the home page since 12 December 2026, the learning-flow pages,
  the work queue and the display of the sprints. A new subject appears as soon as
  the reports know it; give no subject a page or a measure of its own.
- **Read the current sprint before starting work** (Product Owner, 12 December
  2026). Check `scripts/config/progress-dashboard-sprints.json`. Prioritize its
  confirmed goals. A direct Product Owner request and a production incident
  take precedence. Only the Product Owner sets, changes or withdraws goals.
  Plan up to five measurable goals per Monday-to-Sunday week in Europe/Berlin.
  **Early start (Product Owner, 13 December 2026).** Once all active goals are
  evidenced on `main`, start the next confirmed sprint immediately, even before
  its planned date. Keep the planned deadline. A proposal needs confirmation
  before it can start. This replaced the limit of seven days per sprint and the
  first calendar of 12 December (opening sprint from 12 through 14 December, a
  short week from 15 through 20 December).
  Record each decision with its date. Until then
  the goals are proposals. Retain dated withdrawals. Submit each new sprint
  in a small separate PR. On Sundays give him a review and a proposal for the
  next week in at most ten lines altogether. State briefly what improves for
  learners, what would disprove it and when to change approach. Use the
  [dossier](docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md#steuerung)
  and existing evidence. Avoid a second reporting process.
- Use the first successful `main` measurement at an early handover as the
  outgoing result. The successor starts from this baseline or the latest
  measurement before its confirmation if confirmed later. Otherwise use the
  last measurements before the scheduled start and end. Later work cannot
  change a closed result. Never tick off a goal by hand. Human acceptance is
  separate. Since 26 December 2026 the dashboard shows and measures no sprint:
  read the state of a goal from the reports on `main`. The goals of all 15
  sprints confirmed until 18 December 2026 are reached there.
- **The cut between phases 2 and 3 (5 December 2026, changed by Claude at the
  Product Owner's request to improve it, and reported to him).** A blunder of
  phase 2 is what harms a learner today and what a package can remove: a task
  outside the unit of what it examines; a goal or task that directly requires a
  goal exclusive to the other course, also when that goal belongs to another
  subject's catalog (the prerequisite's own catalog gives its course, except in
  Bavaria, where the Mathematics view decides it for Mathematics goals); a unit
  with more than 8 understanding goals; an order with a circle; a goal or task
  with more than one place in the views of one Land and one stage (Grundkurs and
  Leistungskurs, G9 and no stated duration; G8 stays out), because such views
  are merged for a learner of both courses and a plan stores the section. A unit
  without a task of its own belongs to phase 3: a task of the unit above usually
  examines its goals, and every cut of a unit above 8 goals adds such units. The
  validator's findings report is unchanged: it lists a unit without a task under
  level 2 and has no finding for a task beyond its course. Nothing counts the
  phases any longer since 26 December 2026.
- **A forecast carries only as far as its measurement (5 December 2026).**
  The Product Owner called the date the dashboard showed for phase 3, 2031 to
  2045, nonsense, and it was: a pace measured on a few items written by hand was
  multiplied by thousands for which no method existed yet. Since then a pace
  forecasts at most ten times the amount it was measured on (`REACH` in
  `scripts/progress_subjects.py`). The dashboard gives a date only as what the
  pace of the last seven days would mean, and only from five blocks on.
  Otherwise it says why there is none. Answer a question about the remaining
  effort with the measured pace, never with a date the dashboard does not carry.

## Product decision of 3 December 2026: the learning focus replaces exam preparation

On **3 December 2026** the Product Owner replaced the "preparation for an
exam" of the course planning by the **learning focus** ("Lernfokus"): a freely
chosen set of learning goals of one subject that a learner concentrates on for
a while. The goals need not be connected. His case: a learner who works
through a very limited number of goals per period, and six goals of different
sections agreed with that learner before a written exam. He named it "not the
pedagogical ideal", and it is what this learner needs.

- **A learning focus is a plan on its own.** A subject plan holds something to
  work on: open goals of a learning section, a unit assignment, or an active
  learning focus. Until then a plan needed a learning section beside the
  selection, so a trainer could select the goals and never apply them (409
  "The plan contains no currently open atomic goals"). The explicit goal list
  of the focus counts (`goalIds`); a date without goals is no plan. A plan
  whose sections and foci are all inactive is the deliberate pause of that
  plan (`LearnerLearningPlanService.normalizeBlocks`, `isLearningFocus`).
- **No new format.** A learning focus is the existing `milestone` block with
  `goalIds`, and its backend learning scope keeps the internal kind `exam`
  (`LearningPlanScopeResolver`): the whole selection is the learner's focus,
  progress reads "Lernfokus: x von y" ("Learning focus: x of y"), and no daily
  or weekly target exists without learning sections. Stored plans and device
  drafts stay valid unchanged. A milestone without goals is a date ("Termin").
- **Removed** (the concrete list the Product Owner sees in the pull request):
  the button "Vorbereitung vervollständigen" with its preview and the learning
  section it created (`CoursePlanExamPreparationPreview`,
  `coursePlanExamPreparation`), the panel "Aufgabenabdeckung" that compared the
  selection with the tasks' covered goals, and the words Klausur,
  Klausurstoff, Klausurvorbereitung and Aufgabenpaket in the planning editor,
  the activation panel, the Cockpit dial and the plan status. "Passende
  Aufgaben" stays: a task whose covered goals all lie in the selection can be
  ticked and is then part of the focus.
- **Unchanged rules.** Several foci are never united; a start takes the next
  date and a started focus stays in force after its date until it is paused or
  removed. Prerequisites within the focus apply, goals outside it are not
  added. Applying a plan that holds only a focus replaces the subject's
  earlier plan with its sections, like every plan of a subject does.

Do not rebuild a preparation preview or a coverage comparison beside the
focus. See the
[learning focus](docs/concept/runtime-workflows/exam-preparation-planning.en.md)
and §10.2.

## Product decision of 1 December 2026: the coach starts only what was offered, and the learner chooses

On **1 December 2026** the Product Owner decided issue
[#230](https://github.com/enpasos/skillpilot/issues/230) (the coach could start
learning steps the backend had not offered).

- **Offer and write agree.** One provider-neutral function
  (`ai/CoachGoalOffer`) decides which goals a coach may start: it publishes the
  `frontier` of the Claude context and checks `set_skillpilot_active_goal` on
  the coach state the write has already read under the learner lock. A goal
  that is not offered is refused with a conflict before anything is written;
  a unit opening the backend would start in place of the requested goal is a
  conflict, not a substitute. One full coach state per ordinary frontier
  selection (a plan choice runs through the plan transition). The domain
  write `LearnerService.setActiveGoal` keeps its rules for every other caller
  and returns the goal it activated. Transitions the backend starts itself
  (AutoPilot, plan handoff, plan resume and subject switch, completion routes,
  the return to a parked goal) keep their paths.
- **A goal on offer carries its lead sentence (21 December 2026).** The
  `frontier` entries of the Claude and ChatGPT contexts and Claude's navigation
  options hold a description of up to 400 characters whole and only the first
  sentence of a longer one (`CoachGoalOffer.choiceDescription`). The note
  which course goal a preparation serves always stays. The active goal carries
  the whole lesson text. With all texts the context at the start
  of Part III of Linear Algebra had 61,389 characters and the coach could not
  read it; it has 14,446 now. Gemini is unchanged.
- **Direct entry into a child unit is offered.** A unit whose opening is bound
  by learning material (Hessian E.1 and its child unit, until the view declares
  them) is a focus choice, like a declared unit.
- **With a followed plan and AutoPilot off the learner chooses in chat** on
  every path: the context lists the backend's plan choices with the plan's next
  goal first (what an explicit continuation starts across all plans, so an
  exam keeps its precedence); a plain "weiter" chooses it, and resume starts
  exactly that goal; a named subject becomes the focus and leaves the goal
  open; after a passed goal nothing starts by itself. The handoff after a
  passed goal and the automatic reconciliation the Cockpit calls start a goal
  only with AutoPilot on, in every lane and in the Cockpit. Exam scopes and
  unit assignments keep their own continuation.
- **With AutoPilot on and a plan** an explicitly requested other reachable goal
  stays selectable: plans prioritize work and never limit learning. The offer
  keeps the reachable frontier; the guidance tells the coach to start the
  plan's proposal unless the learner names another goal.

Built for Claude first; Gemini is unchanged (strategy of 27 November 2026).
The card step (no unit card practice or unit check while an exam or deck goal
is active) is a separate package.

**The ChatGPT lane follows (built on 7 December 2026, PR #413, package P5,
first part).** The rules above and the rule of 5 December below were built for
the ChatGPT lane on 7 December 2026 (PR #413) and are in force there from its
deployment; the AutoPilot choice in the read (4 December 2026) followed on
8 December 2026 with plugin 1.2.3 (next paragraph). One builder
(`ai/CoachGoalOffers`) derives the offer
for both lanes. The ChatGPT context publishes it as `frontier` and goal
`options`; with a followed plan and AutoPilot off the plan choices are the
`options`, the plan's next goal first, and `frontier` is empty.
`get_skillpilot_navigation` with `target=goal` lists the same goals, also
with `redirect=true` beside an active goal, and so do the unit activities.
`set_skillpilot_active_goal` checks the offer rebuilt on the state its write
holds and writes through `CoachToolFacade.activateOfferedGoal`: a goal that is
not offered is a conflict before a write, and a substituted opening is a
conflict whose write is rolled back. The proposal is marked by its position
and the guidance, not by a field, so the strict output schemas of the
published plugin 1.2.2 stay valid. A plain "weiter" chooses the first entry
through `set_skillpilot_active_goal`; resume starts the same goal but is not
published while the learner chooses (`resumeAvailable=false`), so the coach
has one path. With AutoPilot on and a plan the offered goals stay published
beside resume, and the resume guidance starts the proposal unless the learner
names another goal. An orientation path starts its first entry only where the
learner chooses (AutoPilot off and no followed plan by the learner's stored
preferences, no successor started), only a goal the offer lists, and only
when the backend would start exactly that goal and not its unit opening;
otherwise the completion stands and the backend's successor or the offered
goals follow. When the choices are those of one subject (a stored
single-subject focus, or the only subject of the Personal Curriculum), that
subject is current and gets no switch; a focus across subjects keeps every
switch. A card step comes before the shortcut of a plain "weiter". Two
differences stay: re-confirming the goal already shown as active is an
idempotent success that changes no learner state in the ChatGPT lane (a
conflict in Claude), and until the backend of plugin 1.2.3 is deployed the
server instructions and tool descriptions keep the wording that the 1.2.2
submission snapshot binds; the tool results and their guidance carry the
rules.

**ChatGPT Coach 1.2.3 (8 December 2026; prepared by Codex under Claude's
direction, decided by Claude under the Product Owner's standing approval and
reported to him; its backend runs on production since 8 December 2026,
commit `cdad75d6851c`; the plugin is published in the Git marketplace since
21 December 2026 and not submitted).** The explicit `get_skillpilot_context` read asks the shared
function for the AutoPilot choice under the conditions of the Claude lane
(Personal Curriculum complete, AutoPilot on, no goal in progress, no followed
plan, a learner without any plan included, no completion route). The strict
output schemas of the installed plugin 1.2.2 take no new field, so the
localized `instruction` of the context names the chosen goal ID; the offer,
its order and the accepted IDs are unchanged, and navigation reads and the
contexts that writes return ask for no choice. On a learning start or an
agreed continuation the coach confirms a pending completion contract and
reloads, follows the newest card step and then starts the chosen goal with
`set_skillpilot_active_goal`, without a list or a second confirmation; a
declined card check leads to that goal, and a learner who names another
offered goal gets that one. A card check that ends at an open goal choice
sends the coach to a fresh context when AutoPilot is on. An ordinary start
with AutoPilot on has activated the choice before the first message, because
the launch reads the state with its side effects
(`OpenAiDeCoachConnectionService.prepareLaunchState`); the read names a
choice only where a session later has no goal in progress, for example after
a passed goal whose successor due unit cards defer
(`anOrdinarySessionCanReadAnAutopilotChoiceAtAUnitCardBoundary`).

The sixteen tool descriptions describe the tool, as in the Claude lane:
printable ASCII, with purpose, inputs, outputs, limits and effects
(`OpenAiDeCoachMcpContractTest` holds each to it). The rules they carried
stand in the server instructions, the skill and the tool results; a context
with a goal image carries its rendering rule. The annotations follow each
tool's effect, because OpenAI's guideline 6.3 allows `destructiveHint: false`
only for additive writes: seven reads, one acknowledgement of the session
contract, and eight writes that replace or reset stored state with
`destructiveHint: true` (scope, active goal, mastery, recall results, card
rating, completion route, plan resume, subject switch). The Claude lane keeps
`destructiveHint: false` (§11). The lanes differ on purpose, because the
hosts do: Claude's host refused a destructive call, while Codex (source of
release 0.174.0, read on 8 December 2026) runs a plugin's MCP server in the
mode that follows the annotations. It asks the learner before a destructive
write ("Allow" for one call, "Allow for this session", "Cancel"; no lasting
choice for a plugin's server), asks nothing when the destructive and the
open-world hint are both false, and sends the flashcard component's own
rating call past that question. What the desktop app, the web and a mobile
client really show belongs to the host acceptance, and the Product Owner can
turn the classification back. A write the host did not run saved nothing: the
coach says so, does not repeat it on its own and offers to save again when
the learner wants to (skill, policy and server instructions). A successful
read restarts the 365-day inactivity period; that is the service's
bookkeeping of use and stands in no tool description, and the privacy page is
to say it. This holds in the ChatGPT lane only (found on 8 December 2026 when
the approved wording was checked against every lane): the Claude connector v1
and the Gemini beta set the learner's `lastActivityAt` at the start of a
learning session and leave it unchanged on every read and write in chat, while
the published privacy notice counts every valid coach call with a successful
result. The approved sentences are therefore not published. The Product Owner
decided on 8 December 2026 for one rule: every successful coach call restarts
the period, in every lane. Nothing in the Claude lane changes while Anthropic
reviews the connector, so the alignment of the Claude connector and the Gemini
beta is built after Anthropic's decision, with tests, and the approved
sentences go online with its deployment, together with the approved update
sentence of the terms summary ("Diese Fassung erläutert, wann die Nutzung des
Coaches die Inaktivitätsfrist neu beginnen lässt."). The ChatGPT submission
does not wait for it. The activity is written in the tool call's own
transaction or after its commit, never in a second transaction while the
learner lock is held, and a failure of that write never fails the call. A
statement about all coaches is checked in every lane before it is published.

The package names the issuer's authorization and token URLs in `.mcp.json`
(OpenAI asks for them besides discovery), carries the Feather and Lucide
notices for its icon (`assets/LISTING-ICON.md`, an install file), names the
publisher "enpasos" and has listing and picker texts in a learner's words;
the Product Owner approved these texts and the eight portal cases on
8 December 2026, together with the privacy and terms wording in two parts:
the sentences on the inactivity period (held, see above) and the
sentences that call the plugin available in OpenAI's public directory, which
are true only from the publication on and wait in
`submission/approved-directory-wording.md` for that day, with a new terms
version (fourteen then, ten since the short form of the Terms of
31 December 2026). The review suite has five positive and three negative portal
cases and eleven internal ones. The three negatives call no SkillPilot tool
(an unrelated question, permanent credentials offered in chat, a change of
the Personal Curriculum asked for in chat) and the earlier ones continue as
R1 to R4; setup stands in a case's description and its prompt holds only the
learner's messages. A positive portal case is what a reviewer really gets
(correction of the same day, after the study of reviewer access showed two
cases that no reviewer could have reproduced): its starting state is prepared
with first-party means and is described as the ordinary "Start learning"
leaves it, every goal the learner names is offered at that moment, and a
real-catalog test named in the case starts through the ordinary launch and
makes the same tool calls, the pending session receipt included. P1 is the
ordinary AutoPilot start in English on the Linear Algebra course: the start
has activated the course opening, and after the learner's separate closing
reply and one save the coach begins the successor that the result returns,
without a list. The read choice is the internal case R5. P3 starts with the
focus on the momentum unit of E.2 and AutoPilot off (the unit's opening, the
momentum goal, two saves, one released card); under the subject focus the
same goal needs four saves, which a test keeps. Message 4 of P3 asks the
coach to close the opening ("Bitte schließe den Einstieg ab.", approved by
the Product Owner on 9 December 2026): at the earlier "Weiter bitte." the
coach in his desktop client saved the opening and at once started the
offered next goal, as the rule for a plain "weiter" has it. A message of a
portal case that shall only close a goal says so.
`submission/annotation-justifications.json` holds one reason per tool and
hint. The published marketplace mirror is unchanged, so the validator that an
export ships lives in `scripts/lib/openai_marketplace_validator.mjs`. The
contract fingerprint changes from `7815630c…` to `db88d55d…`: ordinary
learning sessions continue, while a direct exam in progress in a ChatGPT
session can no longer be graded in its old chat and no new chat can take it
over (the old chat says how to end the attempt in the Cockpit or to wait for
the session to expire); the Product Owner chooses the time of that deployment
knowing this, and the installed plugin 1.2.2 gets the host's questions before
a write from then on. Reviewer access (OpenAI asks for a demo account with
sample data that works at once; SkillPilot has no password accounts) is
decided and built since 8 December 2026, deployed, and configured on
production by the Product Owner on 9 December 2026: a review login on skillpilot.com in its small form (page `/review` and
`/review/<case>`, API `/api/ui/review/`, package
`com.skillpilot.backend.review`). The server checks a username and a password
that the Product Owner sets on the server and enters only in the portal
(`scripts/review_login.py`, steps in `docs/deploy/review-login.md`; no agent
sees them); the page prepares a fresh sample learner for the chosen case in
the reviewer's browser with the web app's own first-party calls, the reviewer
chooses "Start learning" personally, and "start this case again" deletes the
sample and makes a new one. A sample is an ordinary learner: no registry, no
scheduled deletion, no seeded result, and one left behind counts in the
public statistics and falls under the 365-day rule. The entrance is off
without configuration (the API answers 404), and a broken configuration
switches only the entrance off: the backend still starts. One file holds the
five preparations (`submission/review-recipes.json`); the page, the demo
recorder and the five real-catalog tests read it, and each fixture's
`reviewRecipeBinding` binds a recipe to its reviewer wording. The larger form
(server-side samples with their own deletion, samples with stored results for
a Claude Verified review) is not built. Two tools run the entrance's cases
against a live origin (`docs/qa-ci/openai-portal-cases-on-production.md`,
9 December 2026): `check:openai-review-samples` prepares, repeats, renews and
deletes the samples of P1 to P5 with the review page's own code, and
`run:openai-portal-cases` plays the eight portal cases with a real model
through the Codex CLI, which reaches the coach endpoint by its own OAuth
sign-in (the Product Owner's click, once), and compares the tool calls with
the case file. Both use synthetic learners and delete them; the case runner
is a model replay that shows nothing visible, skips the card rating of P3 and
installs no plugin, so it replaces no host acceptance. That day both passed
on production (eight of eight cases, each in the tool order of the case
file). A replay that stands for a client names that client's reasoning
effort (`COACH_REASONING_EFFORT`, `COACH_MODEL`): the CLI's default is no
effort, the desktop client of that day ran the same model at medium, and at
a plain "weiter" after an opening the coach started the next goal in the
client and not in the replay. The Product Owner looked at the OpenAI
Platform the same day and reported: business verification approved, the
draft's developer "enpasos GmbH", the organization's one project with global
data residency, a 1.2.1 draft in the portal. He set no country restriction.
He read the retention on the server and installed a daily removal of database
dumps older than 30 days (`docs/deploy/deployment.md`, "Database backup"):
nginx logs keep ten daily rotations, the PostgreSQL log seven weekday files,
and the backend's log in the system journal has no time limit yet. Open, and
shown as open in the dossier: that time limit, what the nginx access log
holds of a learner's requests, the hoster's snapshots, the retention wording
of the privacy notice, host acceptance on the deployed candidate with the
demo recording, and the attestations in the portal. The terms and imprint
addresses (`/legal`, `/imprint`) answer a client without JavaScript with the
empty app shell, unlike `/privacy`.

That evening the Product Owner decided nine open points, following Claude's
recommendations. (1) The system journal gets a time limit of 30 days for the
whole machine (a journald drop-in with `MaxRetentionSec=30day` and
`MaxFileSec=1day`); he runs the step himself (the limit was installed on
21 December 2026, see below).
(2) The age boundary of the ChatGPT lane is OpenAI's own: at least 13 or the
higher minimum age of the learner's country, and under 18 with the permission
of a parent or guardian. The ChatGPT start already asks for it; a paragraph in
the terms follows with the next terms version, together with the sentences on
the inactivity period. (3) The privacy notice names the retention periods of
backups and logs and describes the review entrance, and it goes online before
the submission; a changed privacy notice asks no learner for a new acceptance,
a new terms version asks every learner. (4) If the nginx access log holds a
learner's ID in the request path, access logging is switched off for
`/api/ui/learners/`. (5) Snapshots of the hoster are a fact to learn; their
period goes into the text of (3). (6) An entry "Kartenübung fortsetzen" in the
Cockpit is built only as a fallback, and only if the run in the desktop client
shows the need (§7.2). (7) Host acceptance and the demo recording follow the
correction of the flashcard component. (8) Claude plugin 1.2.3 with the
missing listing fields is prepared and published only after Anthropic's
decision. (9) Static pages for `/legal` and `/imprint` are not built now. The
wording of (2) and (3) waited for his approval; what became of it follows
below.

**1.2.3 in the Git marketplace, and the privacy notice (21 December 2026).**
On the Product Owner's explicit instruction Claude published 1.2.3 in the
public Git marketplace: pull request #4 of
`enpasos/skillpilot-chatgpt-marketplace`, merged with a head-SHA guard at
`cd3e1ab3825f`, with the annotated tag `v1.2.3`. The default-branch and tag
validations passed, and an anonymous fresh clone matched the canonical export
(package digest `f04b5474…`). Host acceptance is pending, and nothing was
submitted to OpenAI. The same day Claude found that production had served the
privacy notice of (3), dated 9 December 2026, since a deployment after that
date and before his approval: Vite copies `app/public/privacy/index.html`
over the tracked backend copy dated 6 October 2026, so that copy was never
served. He approved the wording that day.

The same day he ran the server steps himself. For (1) he installed the
journal limit. One file still reached
back to 27 November 2025: the volatile journal of the server's first start in
`/run/log/journal`. journald no longer writes there, so it never cleans that
directory, and its age-based cleanup never removes a file with an active name
such as `system.journal`. He deleted that file. Since then the oldest entry is
from 25 November 2026, and the notice's period for the application log holds.
For (4), the access log of skillpilot.com held every request line, and the
Cockpit's calls carry the learner's ID in the path. Since that evening a `map`
keeps requests to `/api/ui/learners/` and to `/api/ai/<language>/learners/`
out of it; the second path also carries the ID. Clicks in the Cockpit left
the count of such lines unchanged. The lines written before leave with the log
rotation by 1 January 2027. The error log still records the request line of a
failed request. For (5), the hoster's panel shows that no backup of the server
is booked; whether it lists snapshots made by hand is still to be learned. The
build has reported `"dirty": true`: it changed tracked files, and the server
checkout kept 32 retired per-unit deck files of the Linear Algebra course.
Pull request #601 and the removal of those files that day make the next build
clean. The wording of (2) still waits for his approval and the next terms
version.

**The context of a saved result hides the other goals (5 December 2026).** The
context that `set_skillpilot_mastery` returns leaves `frontier` empty beside
the automatic successor, so that the feedback shows no competing goals
(2 December 2026); a fresh `get_skillpilot_coach_context` lists them. Both
instructions of that result say so and send the coach to a fresh context when
the learner names another goal or exam (in the ChatGPT lane, built on
7 December 2026 with PR #413 and in force from its deployment,
`get_skillpilot_navigation` with `target=goal`, with `redirect=true` beside a
successor, or the current choices of a completion route that owns
navigation; the frozen server instructions allow no second
`get_skillpilot_context` in the turn). The instruction after an orientation
goal lacked the sentence until 5 December 2026: the coach then told a learner
that a reachable goal could not be started (found by the coach test scenario
`unit-choice-cards-recall`; `ClaudeV1McpContractTest` holds the sentence). In
both instructions the named request comes before the automatic successor and
its goal image, also when the learner names the goal in the answer that
accepts the closure: the image instruction makes the renderer the next tool,
so the order of the sentences decides. A new continuation instruction that
returns a context with an emptied `frontier` needs the same sentence in the
same place.

## Product decision on card memorization with learning units

On **23 November 2026**, the Product Owner decided how memory cards work
together with learning units
([original decision in #85](https://github.com/enpasos/skillpilot/issues/85)).
[Issue #192](https://github.com/enpasos/skillpilot/issues/192) tracks the
remaining work. Cards do not become goals of the graph. Each card has its own state, belongs to its
understanding goals (the ordinary curricular goals it was written for) and is
practised and checked through the learning unit. The *box* is the set of a
learner's released and not yet removed cards; the *deck goal* is the memory
goal that references a whole deck.

The principle, as the Product Owner restated it on 24 November 2026: learning
follows the flashcard principle; the check is independent of it; a card is
ticked off for good when its check is passed. Practice therefore only decides
when a card is due again and never ticks a card off, and the learner can ask
for the check without prior practice, from the day after the lesson.

- **Release.** A card enters the box only when its understanding goal is
  passed. With several understanding goals, all that lie in the learner's
  Personal Curriculum must be passed. A credited goal (gray ring with a check)
  counts like a passed one.
- **Context.** The cards of a unit are the cards of its atomic goals, at every
  level of the unit hierarchy. In the current context all due cards are
  practised.
- **Unit check.** Verified Recall runs over the released, not yet verified
  cards of the unit. Every card gets its own result.
- **Distance.** A card is checked at the earliest on the calendar day
  (Europe/Berlin) after its understanding goals were passed. The Product Owner
  decided this on **27 December 2026** after he had been offered the check of
  a unit right after its lesson. Such a check shows only what is still in
  short-term memory, and a passed card never comes back. The rule holds per
  card, also on the learner's explicit request. Practice stays possible at
  once, and learning is never held up.
- **Removal.** A card passed in Verified Recall leaves the box for good and
  never becomes due again. The coach proposes the check only once the cards
  were known on at least two days.
- **Deck goal.** Its status is derived from the verified results of all cards
  that count in the learner's current scope. Review course membership before
  applying release, as decided on 12 December 2026.
- **Coach chat.** The backend supplies the number of due cards of the context
  and sets the card step itself: at start or resume and at every goal boundary
  before the next goal. Without Autopilot it is the first option offered. Card
  texts stay inside the card component.

The decision covers the canonical Gymnasium decks. Large language decks,
measurements with tens of thousands of cards, the removal of the mirrored
`goal:` card tags and the further points listed in the issue remain open.
The runtime rules are in §7.2, the deck format in §13.

## Product decision on arrows of directed quantities

On **25 November 2026**, the Product Owner decided that Physics teaches one
idea explicitly and conveys it again at every phase of use: an arrow for
force, velocity or another directed quantity that is drawn into a sketch of
position space is a property of the point it sits at. As a point can have a
temperature, a vector belongs to it; the space this vector lies in is not the
position space of the sketch, and drawing it there is only practical. A
learner who has not understood this draws arrows anywhere.

Standing criterion for every Physics goal text, image, card and task that
draws or reads such an arrow, from the lower stage to fields:

- The arrow starts at the body or point the quantity belongs to.
- Its direction is the direction in the sketch. Its length follows its own
  scale in the unit of the quantity and is no distance in the picture; a
  legend names quantity and arrow scale.
- The tip of the arrow marks no place and does not end on another object
  where that reads as contact.
- Only arrows of the same quantity with the same reference are added: forces
  on the same body or on the same named system, field strengths at the same
  point, momenta of the bodies of a named system. The sum belongs to that
  reference. Velocities relative to different reference frames are chained,
  not added at one place. A separate construction beside the sketch (tip to
  tail) is allowed and marked as such. A displacement arrow may point to a
  second place of the sketch.
- Fields are the general case: a quantity at every point, a number for
  temperature, an arrow for field strength.

The decision has four parts: one explicit early Physics goal that teaches and
assesses the reading and setting of such arrows; the idea named again in the
text of each goal that introduces a new kind of arrow; the criterion above for
images, cards and tasks; and the bridge in Mathematics, where a displacement
arrow is the special case in which arrow scale and picture scale coincide.
The criterion applies at once to new and revised material. The catalog changes
follow the packages A1 to A5 of the
[plan](docs/dev/directed-quantity-arrows-plan-2026-11-25.md). All 90 Physics
views hold at least one goal that uses arrows, so the new goal reaches every
view.

In the catalog since 26 November 2026 (package A2): the goal "Pfeile für
gerichtete Größen lesen und zeichnen" (`b77a7e93`). It requires only the
Physics orientation `5c44b9ba` and no Mathematics goal. Its closing task
`2569d84a` has four parts of four points (carrier, direction, magnitude with
its own arrow scale, meaning of the tip) and is passed from 13.5 of 16. Four
curricular goals and fourteen tasks require the goal directly (18 edges);
24 users reach it. It is a regular target with its task in 45 views (the
lower-stage and cross-stage views of 14 Länder and three national views) and
SkillPilot's own preparation in the other 45: all views of Hesse and
Baden-Württemberg, where no official lower-stage text carries it, and every
view that holds only the upper stage. The semantic-kind ledger (schema v2)
marks every goal and task that reads or draws such arrows (26 today), and the
image QA applies the criterion: an image of such a goal is accepted only with
the arrow at its carrier and a named arrow scale. The texts of the
field-superposition goal `4ca83b3f` (the same named point of the field) and of
the video goal `d61ea362` (the velocity arrow at the body, the difference
construction set apart) were taken forward. Open: A3, the texts of the other
goals that introduce a new kind of arrow and the 88 existing images the image
QA lists as open, and A4, the Mathematics ladder. Record:
`curricula/DE/Gymnasium/quality/learning-units/physics-directed-quantity-arrows-20261126-v1/`.

## Product decision of 1 December 2026: a course unit is declared on its catalog cluster

A learning unit of a course landscape has one identity, the catalog cluster
the learner sees in the tree. It is declared on that cluster by a
`learningUnit` object (`promise`, `promiseEn`, `revision`, optional `after`
with the goal IDs of sibling units), the same way composition view 1.4
declares a unit on a structure node; parent, sibling order, own goals and
opening are read from the catalog, and the unit's name is the cluster's
`title`/`titleEn`. The cluster ID is the unit's
only ID, for focus and card scope; the computed focus and card-scope IDs
written from 27 November to 1 December 2026 are translated by a frozen table
without an expiry date, so stored foci, plan blocks, issued card checks and
learner backups stay valid. The form with `programUnits`/`goalPlacements`
stays readable only for the three Gymnasium catalog units
(`math-natural-numbers`, `math-dot-product-projection`,
`physics-constant-acceleration`) until step S3 converts them. (On 1 December
2026 S3 meant moving them into the Hessian views; under the directive of
13 December 2026 at the top, Gymnasium units stay in the canonical catalog
and S3 converts them to `learningUnit` declarations on canonical clusters
with a core and extensions; decided, not built.)
Cause: the production fault of 1 December 2026, when every unit focus of the
Linear Algebra course vanished from the tree (fixed by #306). Steps S1
(readers accept both forms), S2 (the course is converted, with a before and
after comparison of its 21 boards and both goal-book editions) and S3
(conversion of the three Gymnasium units); concept and reader list in
`docs/dev/course-units-on-clusters-concept-2026-12-01.md`.

## Product decisions of 30 November 2026: units of the Hessian course, order of work, goal-scoped W1 receipts

The Product Owner gave a blanket approval for all open points on
**30 November 2026**, about 22:45 CET ("Du hast die Pauschalfreigabe für alle
offenen Punkte .... bitte umsetzen!!!"). It covers the five decisions below,
proposed by the agents with the measurement of the Hessian gap that day.

- **Hessian focus plan.** Mathematics and Physics in Hesse are brought to the
  level of the linear algebra course in every respect. Measured on
  30 November: the course has 21 declared units that own all 189 of its
  atoms, 21 openings and 36 closing tasks inside its units; the Hessian views
  show no declared unit in Mathematics and one in Physics ("Freier Fall
  schwerer Kugeln", 4 of 745 atoms), no unit opening in Mathematics and two
  bound openings in Physics (E.1 and the free fall), and a task inside a
  topic section in no Mathematics view and in 1 to 15 sections of a Physics
  view.

1. **Units belong to the Hessian course; goals stay shared.** This amends the
   sentence of 14 November that subject units live in the canonical landscape
   and hold in every Land (§2.4, unit structure): a unit is declared in the
   Hessian view, on a `structure` node, not in the shared canonical catalog.
   The accepted E.1 and E.2 cuts already have this shape. The declaration
   contract follows in its own package; until it exists units are declared
   only in the placement layer of a landscape, as before. (Built as
   composition view 1.4, §2.4; no Hessian view declares a unit with it yet.)
   **Lifted as the target on 13 December 2026:** units are cut once in the
   canonical catalog and a Land is a projection of it (decision at the top).
   What is built stays as described here and in the decision of 3 December
   2026 until a package changes it.
2. **Old package formats refuse views with units or extensions for now.**
   This settles the open transport question of E1b by the visible refusal
   (the legacy subject ZIP, the standalone package and FWU-OWL already reject
   1.3 extension declarations at their boundaries); a lossless successor of
   the package format is built when a package consumer needs it.
3. **Order after the pilot (Physics E.1 to E.3):** originally the
   Qualifikationsphase of both subjects next (Q1 to Q3, then Q4) and the
   lower stage last. **Superseded on 12 and 13 December 2026:** work follows
   coherent vertical learning paths up to the Abitur standard, pulling in
   lower-stage foundations and Mathematics-to-Physics method bridges at first
   use and checking canonical core/extension projections across multiple
   Länder early (decisions at the top and
   [dossier](docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md)).
4. **G8 gets no unit work of its own;** its views take what shared nodes and
   the canonical unit projection give.
5. **The W1 receipts are read goal by goal,** like registry V9 (§2.2). The
   four W1 receipts of the planar vector ladder (catalog and semantic ledger,
   atlas, `CQR-104`, applicability) and their technical successor bound whole
   files and one hash over many rows, so every change of a Physics or
   Mathematics goal, a view or a bound platform file broke
   `app/scripts/testPhysicsGoalBookInputs.ts`. A frozen index
   (`curricula/DE/Gymnasium/quality/learning-units/w1-goal-scoped-reading-20261130-v1/`,
   derived by `app/scripts/deriveW1GoalIndex.ts` at commit `6b09e53522` and
   checked there against the receipts' aggregate hashes) holds a digest per
   Physics and Mathematics goal row, per semantic-kind decision, per scored
   Physics payload and per chained preparation pin. A goal with its digest
   keeps the receipt statements (an unchanged goal also keeps its normalized
   digest), a changed goal has left the proof, and new goals and tasks are
   unbound. A witness edge (`requires`, `contains`) of a retained claim is
   checked on the live graph; a missing one takes that claim out of the proof
   by name. The target and support sets of the 72 frozen views are compared
   on the goals of the index: placing a new goal anywhere is unbound, but
   placing an already indexed goal in another frozen view, or removing one,
   still changes a checked set. A changed scored Physics payload needs an
   entry in `scripts/config/w1-scored-payload-successors.json` naming a JSON
   successor record with that task's previous and current payload digest.
   The receipts stay verified byte for byte, no live input file is hashed,
   the 51 `CQR-104` metrics are still compared with current values, the
   accepted-warnings registry keeps its prefix and its three W1 row digests
   without a total, and the replay of the sealed applicability verifier has
   ended. The two sealed verifiers of the force tasks
   (`physics-e2-forces-20261126-w1`: `assessments/v5/verify-current.mts`,
   `routes/applicability/check-current.kb5-kg4.mts`) stay unchanged and bound
   but are no longer run, because they bind 877 ledger rows and 90 views;
   the test checks the same statements for the two tasks itself (offers in
   the sealed source views, compiled jurisdictions, exact warning, registry
   row, countermodels, released payload) and keeps their present-state rules
   without totals (every semantic-kind fingerprint current, no unaccepted
   Physics warning). A package that adds a Physics goal therefore updates in
   this test only present-state literals: the semantic-kind ledger with its
   counts and `EXPECTED_COUNTS`; the atomicity records, the atlas target and
   navigation expectations and the counts 496 and 111 where the goal enters
   them; outside it, the K4 receipt is rebuilt by its function
   (`scripts/physics_arrow_applicability_review.ts`). The index is immutable
   evidence.

## Product decisions of 29 November 2026: exams as a written test and the conversation language

**An exam runs like a written test.** The Product Owner took the shortcut to
the exam "Check your vector arithmetic" of the Linear Algebra course in
ChatGPT. The coach asked for the four tasks one at a time, going through each
before the next. The Product Owner decided: the coach shows the whole task with
all its parts at once, the learner works alone and hands in once, the coach
grades, and only then are single points discussed. Before the complete
submission the coach checks, confirms, corrects or discusses no part, not even
on request, and gives no hint. For a partial submission it only acknowledges
receipt and asks whether more follows. A learner who is stuck may hand in what
they have, which is graded as it stands, or leave the exam without a score.
Feedback on one part would help with the next and weaken the independent
evidence the exam records. The exam is one goal with one task text of four
parts; the backend never split it, the model did.

**The coach speaks the learner's language.** A course may be written in
another language than the conversation, as in that test: an English course
and a conversation in German. The coach begins in the session language
(`communicationLocale`) and follows the learner when they clearly speak or
write another language or ask for one. It translates goal titles,
descriptions, tasks, cards, solutions and feedback faithfully into the
conversation language: formulas, numbers, symbols, units, names and the
numbering of parts stay unchanged, and nothing is added, omitted or
simplified. A translated goal title is named once with its original title in
parentheses, as the Cockpit shows it. A text the backend asks to quote
verbatim is quoted as it stands in the conversation language and otherwise
translated faithfully. This replaces the ChatGPT rule that the response
language never follows the learner's messages. The card component still shows
cards in the course language.

Implementation: each rule has one source in the backend
(`ExamAttemptGuidance`, `ConversationLanguageGuidance` in
`com.skillpilot.backend.ai`), used by the Claude and ChatGPT server
instructions and by the exam context of both coaches (`examData.attemptRule`
for Claude, the exam instruction for ChatGPT). The skills of both plugins
carry the same rules: Claude 1.1.16 and ChatGPT 1.2.2, both published on
29 November 2026 on the Product Owner's explicit instruction (§0.1). The ChatGPT
review case N3 checks a partial submission. The Gemini lane is unchanged.

## Product decision of 30 November 2026: the coach gets the authored text of the session language

In every subject the coach gets the authored text of the session language
where one exists, instead of translating. An English session reads `titleEn`,
`descriptionEn`, `taskContentEn`, `solutionContentEn`, the rubric step's
`descriptionEn`, the English link fields and a view structure's `labelEn`,
each falling back to the main field; a German session reads the main field.
One rule, `SessionLanguage` in `com.skillpilot.backend.api`, applied by
`CoachStateProjection.project(state, language)` for the Claude and ChatGPT
lanes (Gemini keeps its own projection); Claude's exam context carries one
`task` instead of `taskDe`/`taskEn`, both lanes hand out solution and rubric in
the session language, and a Verified Recall batch reads the deck of the session
language from start to grading (an omitted `language` argument follows the
session). New optional fields: a rubric step's `descriptionEn`, a link's
`titleEn`, `descriptionEn`, `altTextEn` and, for an image, `urlEn` with its own
`reviewStatusEn` (`LandscapeService.localize`, the coach and the goal-book
builder swap them like goal texts). An English image file never inherits the
main file's approval: the coach and the Cockpit show it only with its own
curated `reviewStatusEn`, the goal book only through its own QA record (goal,
`language: "en"`, URL and asset digest), the asset check binds its copies, and
otherwise the approved main image stays. Old package formats refuse what they
cannot carry (Product Owner, 30 November 2026): the curriculum package builder
refuses a landscape whose links or rubric steps carry these English fields,
naming field, goal and landscape; the lossless package successor, due before
Mathematics gets units, must carry them. A landscape's `bilingualCheck:
"gate"` makes `npm run check:two-languages` (formulas of both languages, unit
labels and promises, link texts, deck pairs) block that landscape; every other
landscape is reported only.

## Strategy (Product Owner, 27 November 2026)

Stated by the Product Owner on **27 November 2026**, about 08:15 to 08:20 CET,
and completed by the points he accepted from the agents. It orders every
decision of that day below.

1. **Providers.** Short term Claude is set. Mid term Claude and ChatGPT; the
   ChatGPT lane is taken up again when the trial with Claude has shown value,
   because it is the only lane that reaches learners under 18 without an
   operator of our own. Long term local AI on the learner's own machine,
   which needs no provider account, no model fee and keeps the chat text on
   the device. Gemini is not part of the strategy: no work on that lane.
   The logic of the coach belongs in the server, not in a plugin, so that the
   installation shrinks and all three horizons share the same rules.
2. **Complexity must go down.** This is the condition for everything that
   follows; see the decisions on focus and complexity below. His principle
   for it and for scale (about 08:20 CET): single courses are advanced
   independently of each other on a stable base. The base is the platform
   with its contracts (goal and unit model, views and personalization,
   backend, coach, checks); a course is content that is built, checked and
   released on its own, and a change to one course must not require work on
   another. What courses share (the catalog of a subject across Länder,
   Mathematics goals that Physics requires) becomes an explicit dependency
   instead of an implicit coupling. The concept is
   `docs/dev/independent-courses-concept-2026-11-27.md`; he decided its four
   points on 27 November (by 10:17 CET): its seven rules are the target; the
   catalog a subject shares across Länder stays one moving catalog for now
   and becomes a catalog with versions later, decided after the cost probe
   with a second Land and only if it stays performant, which is to be
   ensured by measured limits for start time, memory and response time
   before the change (section 11 of the concept); the linear algebra course
   is the first independent course and the model for the interface between
   platform and course; one repository with a folder per course for now.
   He accepted the first two units of that course as its champion the same
   day.
3. **Order of content.** Physics and Mathematics first. First Hesse, and
   there the upper stage first, because only adults (mid term learners of 16
   and 17) can legally use a provider lane; the lower stage comes in as
   prerequisites. After Hesse one further Land is done as a probe of what a
   Land costs, and then the order is decided: both subjects for all Länder,
   then Chemistry, then Biology, as he stated it, unless the probe speaks for
   four subjects in Hesse first. The work on Hesse is not paused by anything
   else.
4. **A university course of worldwide relevance, early and done properly.**
   MIT 18.06 Linear Algebra is set up completely anew with the unit approach,
   written in English first. Since 1 December 2026 it is one course in two
   languages, carried the Gymnasium way (Product Owner, 30 November 2026):
   German first in the main fields (`locale: de-DE`, catalog
   `US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json`, decks in `vocabularySource`),
   English in the `*En` fields and the `vocabularySourceEn` decks, one
   landscape id, the same goal and card ids and shared mastery; the catalog
   declares `bilingualCheck: "gate"`. Its first unit, complete, is the first
   piece for the trial with learners, before the Hessian upper stage, because
   students are adults everywhere and the course carries no legacy: it is also
   the proving ground for the lean way of working and the quality card. MIT
   OpenCourseWare is published under CC BY-NC-SA 4.0: its material is linked,
   never copied; goals, tasks and cards are SkillPilot's own wording under
   its own licence; the course is "aligned with" 18.06 and claims no
   cooperation with MIT. The [standalone course](curricula/US/MIT_OCW/18.06-aligned/README.md)
   is the sole SkillPilot entry for 18.06. It replaces the former 18.06
   landscape in MIT OCW Foundations and its chapter decks.
   **Course plan (Product Owner, 28 November 2026).** The course is titled
   "Lineare Algebra · angelehnt an MIT 18.06 (MIT OpenCourseWare)", in
   English "Linear Algebra · aligned with MIT 18.06 (MIT OpenCourseWare)".
   18.06 Spring 2010 has 34 numbered lectures plus 24b; the four reviews (13,
   24b, 32, 34) get no building block of their own, and the four 2010
   sessions without video stay out of scope. The course is cut into 37
   building blocks (38 since 18 December 2026), each with at most eight goals and its own closing task: a
   vector arithmetic refresher and three parts that follow what the 2010
   exams test. The course and each part have an opening; a block has none.
   Each part ends with its connecting block (its integrating goals and the
   part exam, the review lecture as material) and then its flashcard deck;
   the blocks have no deck of their own. The final exam and Lecture 34 are
   practice material at the course root. The order of the blocks (`after`,
   B9) is derived from the requirements of their goals, and a part's
   connecting block comes last. The [lecture map](curricula/US/MIT_OCW/18.06-aligned/lecture-map.md)
   names the block of every lecture passage. The learner map draws the nested
   units (issue #234). An integrating goal is one performance on one object
   that needs atomic goals of at least two blocks and is assessed by no other
   closing task; a part exam covers three to five of them. Every learning
   goal later gets a goal image in the comic-like style of the Mathematics
   and Physics goal images, without bling, after its block is accepted.
5. **Automated tests of the interaction between plugin and backend.**
   Scripted learner scenarios run against the real MCP server with the
   cheapest suitable models of Claude, OpenAI or Gemini as the coach and
   check the backend state and the sequence of tool calls, not the wording.
   Total cost stays low; the runs may use a machine set aside for them and
   belong to the nightly, non-blocking tier. They test contract and
   instructions, not the provider's app, and replace the manual regression
   runs before a plugin version. The same scenarios can later measure a
   local model. Not built yet; it needs an API key and the machine.

## Product decisions of 27 November 2026: focus, less complexity, and the way to real learners

The Product Owner took these decisions on **27 November 2026**, about
07:50 CET, on two proposals of the agents ("Ich folge allen Deinen
Empfehlungen"), with one condition of his own: after Mathematics and Physics,
Chemistry and Biology are brought to the same level quickly. His directions
before them: reduce the complexity clearly and become agile again; the
quality checks still use old yardsticks and are to improve clearly;
Mathematics and Physics first, working together, Hesse first.

- **Focus.** The focus is Mathematics and Physics for Hesse, lower and upper
  stage (G9 with the upper stage as the default; G8 was left open, and on
  30 November 2026 it got no unit work of its own). Every
  guarantee, review and trial is given for the focus first. Everything else
  (19 subjects, 15 Länder) is kept and stays visible but gets no new work.
  Chemistry and Biology are next and follow quickly, so every method built
  for the focus must be repeatable for them at low cost. *(Refined on 12 and
  13 December 2026: canonical units are cut once in the subject superset for
  all 16 Länder, with Hesse as the reference projection and early cross-Land
  checks where roles or course scopes differ; see the decisions at the top.)*
- **CI in two tiers.** Only the checks of the focus block a pull request,
  with a target under 15 minutes; the rest runs nightly and on its own
  changes, as a report. The canonical catalog of a subject is shared by all
  Länder, so a change for Hesse reaches the views of the others, and those
  may then lag behind: this is accepted and made visible. It relaxes the rule
  that no protected maturity may drop for everything outside the focus. Not
  built yet; until the split exists the present gates apply unchanged.
- **A quality card per unit instead of the maturity ladder in the focus.**
  Seven questions: does every official requirement have a decision (source);
  do base and extensions match the curriculum and the demands seen in real
  Abitur papers where applicable (scope and level); are the prerequisites
  sufficient and is Mathematics in time for
  Physics (graph); are opening, material and closing task complete and is the
  task tried on sample answers (unit); has a human accepted it didactically
  (acceptance); have real learners gone through it (trial); does the path
  through the unit work in chat from start to end (technology). The ladder
  M0 to M7 is not developed further. Not built yet. *(Superseded on
  12 December 2026 by milestone `M8 · Didaktisch geprüfte Lerneinheiten` in
  [curriculum-quality-and-human-trial.md](docs/concept/curriculum-quality-and-human-trial.md#sec-qa-unit-quality-m8),
  which integrates these unit-quality checks into the maturity ladder.
  Since 17 December 2026 M8 covers the cut and the map, and M9 these
  unit-quality checks.)*
- **Less to maintain.** Scripts no CI reaches (139 of 304 npm scripts on
  27 November), old evidence in the working tree (33 GB in 192,252 files
  under `quality/`), pinned counts, the size of this file (3,783 lines) and
  old paths in the backend (`LearnerService` has 15,547 lines) are to be
  reduced. Each package says what it removes; a new concept is tried on a
  small example with numbers first; at most one independent review round;
  evidence folders only where a learner result or a published contract
  depends on them. **Nothing is deleted and no gate stops blocking before the
  Product Owner has seen the concrete list**; the general decision does not
  cover a specific deletion, and published releases, learner results and
  hash-bound evidence stay protected until he releases them by name.
- **Providers.** The trial runs with Claude. The ChatGPT and Gemini lanes
  stay as they are, without new work and without deletion. *(Updated in
  December 2026: ChatGPT Coach 1.2.2/1.2.3 resumed active alignment and
  portal preparation; only Gemini remains parked without new work — see the
  decisions of 1, 8 and 9 December above.)*
- **Source tracing.** The first conversion of an edition is Hesse, not Lower
  Saxony (this changes the start named on 26 November).
- **Two hurdles for learners, and three steps.** The providers' age limits
  (in Germany on 27 November: Claude consumer accounts from 18, Gemini in the
  EEA from 18 according to Google's help page, ChatGPT from 13 or the
  national age of digital consent with parental permission under 18) exclude
  the whole lower stage from every lane, and the installation needs a paid
  account, a plugin, a connector and the ID file at every start. Decided:
  (1) the first real trial is prepared with adults (students of the
  qualification phase from 18, first-year students) on the existing Claude
  lane; (2) a chat page operated by SkillPilot itself, which would remove
  both hurdles, is **not pursued for now**: an internal probe was decided
  and then set aside the same morning, when the Product Owner named the two
  obstacles: SkillPilot is free of charge and would have to finance the
  model usage, and it would have to build and maintain the frontends, while
  the Claude app on the phone works very well today. The product decision
  that SkillPilot calls no paid model API of its own
  (`docs/concept/runtime-workflows/skillpilot-owned-coach-architecture.md`
  §7.1) and the rule that no chat text is stored in the backend therefore
  stay as they are. For learners under 18 the lane that exists is ChatGPT
  (from 13 or the national age of digital consent, with parental
  permission); it is taken up after the trial with adults. Below that age no
  consumer lane exists; this gap is known and open;
  (3) the school channel through AIS.chat, the Länder's school chatbot run
  through the FWU (formerly telli, in Hesse since October 2025), is wanted
  but parked: according to the Product Owner that side blocks every contact
  at present. It is taken up again when a trial has results to show.

## Product decision of 27 November 2026: no voluntary role, personalization with a base and extensions

On **27 November 2026** (about 06:10 to 06:35 CET) the Product Owner withdrew
the role "voluntary offer" that he had decided the day before. His reason: a
learner sets a goal in SkillPilot and then does everything necessary for it,
so after personalization nothing can be voluntary; choices belong into the
planning of the Personal Curriculum ("Wahlblöcke oder Aspekte").

- **No voluntary role.** A goal or task in a view is a regular target or a
  preparation, nothing else. Nothing is placed, built or marked as
  "voluntary" in a view, a plan or the coach. Pull request #221 (view format
  1.3 with the value `voluntary`, the unpublished package format 1.4 and the
  readers) was merged at 05:11 CET and is reverted; no view used the role.
  The five packages planned after it are cancelled. The branch
  `feat/freiwilliges-angebot-backend` stays unmerged as an archive; its first
  commit `bdf3bc5f2b` holds tests of today's behaviour (learner scope of the
  387 views, stored plans, decks) that are worth having on `main` without the
  role. Before #221 the learner projection read an unknown `projectionRole`
  as a target; the strict reading should return with the next view format.
- **Personalization with a base and extensions.** The choice moves into the
  Personal Curriculum: a base that every learner of the scope gets, and
  elective extensions on top (his model: Bavaria; prioritization matters for
  the learner). An extension the learner selected is regular for that learner
  in every respect, with its prerequisites; an extension that is not selected
  is not part of the curriculum. This is meant for the elective parts of the
  official curricula, which the views treat as mandatory targets today, and
  for SkillPilot's own deepenings without an official witness (inventory and
  measurements below).
- **The learner states what the course covers (decided about 07:00 CET).**
  In almost every Land the teacher or the school chooses the elective parts,
  not the learner. In SkillPilot the learner states which elective parts the
  course covers, and may select more than the minimum of the official rule.
- **New learners add; minimum and maximum are always offered.** Nothing is
  selected for a new learner beyond a minimum the official rule requires;
  SkillPilot's own deepenings have the minimum zero. The personalization must
  make the choice plain to the learner and always offers the two short cuts
  "minimum" and "maximum" beside the individual selection (his words: "muss
  dem Lernenden aber bei der Personalisierung klar gemacht werden, hier auf
  jeden Fall die Wahl, Minimum oder Maximum"). A learner who exists already
  keeps everything the present scope holds, so that stored plans and results
  stay valid.
- **The model.** A section of a view is declared an extension, with its
  origin (official curriculum or SkillPilot). Extensions form election groups
  that carry the official rule (a minimum, for example one of three). The
  learner selects them in a new step of the guided personalization after the
  course profile (§10.3); the selection is stored per subject in the Personal
  Curriculum and can be changed later on skillpilot.com. After the selection
  the learner scope is the base plus the selected extensions, and everything
  in it is regular; goals of an extension that is not selected come in as
  preparations, as today, where a goal of the scope requires them. The goals
  inside an extension keep the two roles; there is no third role and no field
  that marks a goal as optional. Quality gates keep reading the whole
  authored view.
- **Display.** Extensions are marked in the tree. Progress counts the base
  and the selected extensions together; there are no separate numbers.
- **First Land and subject: Hesse, Physics.**
- **The three additional Hessian E.1 tasks.** The own task with two free-fall
  series `f41e4e30` and the fall protocol from two recordings `c6e2942d`
  become one extension. The second exam on the horizontal throw `bcc56921`
  leaves the learning path and stays in the catalog; its results and stored
  plans stay valid. This is migrated only together with the new
  personalization; until then E.1 keeps its handling by the section
  assessment policy. "Voluntary study" of credited regular goals after a
  completed unit assignment is a different thing and is not affected.
- **Measured before anything is built (27 November, on the state without the
  role).** Checked against the sources, the views hold 41 official elective
  blocks in 46 views; in Hessian Physics the fields E.4 to E.7 and Q4.2 to
  Q4.6 are not mandatory. A probe ran the real learner projection on the 48
  affected views with and without the blocks. Over all of them the regular
  targets fall from 20,682 to 18,642 memberships and the closed learning
  basis from 26,752 to 25,666, because 221 goals of removed blocks stay
  necessary as prerequisites: the graph decides what the base is, not the
  heading. Hessian Physics, regular targets and closed basis, maximum against
  the minimum: upper stage Grundkurs 399 and 642 against 265 and 549,
  Leistungskurs 488 and 690 against 332 and 611; lower stage G9 136 and 203
  against 125 and 203. Removing and restoring a block reproduces today's
  projection exactly, including order. No declared unit and no activated
  stage plan lies in a block.
- **Three places need a rule besides the filter of the view,** found by the
  probe: 83 exam or task goals outside the blocks require content inside
  them, so such a task moves into the extension or is divided when its block
  is declared (content work per Land, and a quality rule: no task of the base
  requires content that only an extension holds); 38 cards would be released
  at once when their last counted understanding goal is deselected, because
  the release rule accepts an empty counted set (recommended and waiting for
  the Product Owner: a card all of whose understanding goals lie outside the
  learner scope is neither released nor counted for its deck goal, while a
  card without any understanding goal stays as today); and the champion
  totals count a deselected goal that survives as a prerequisite. The five
  Bavarian Vertiefungskurs modules (issue #59) have no sections with a clear
  boundary yet and need work on the views first. Rules given in hours
  (Chemistry, Rhineland-Palatinate) or allowing a module of the school's own
  (Physics, Lower Saxony) are not expressible as a minimum and maximum of
  blocks; they are listed, not encoded.
- **Stage 1 is built (E1a, pull request #242, 28 November 2026).** View
  format 1.3 (`contracts/composition-view/v1.3/`) declares an extension on a
  `structure` node (stable `id`, `groupId`, `previouslyRegular`, labels) and
  the election groups once per view (`electionGroups` with origin, official
  rule, edition, source location and `minSelections`; no upper bound). The
  subject entry of the Personal Curriculum carries `extensionSelection`:
  absent keeps the learner's old scope, `[]` ("Basis") leaves every
  extension out, `"maximum"` ("Alles") takes every available block. Stage 1
  refuses a group with a positive minimum, because it has no choice within a
  group yet. The backend filters the view before it closes the actual
  prerequisites, so a goal of an unselected block comes in as a preparation
  where needed, and stored results stay. The guided personalization offers
  the choice as a scope value of the existing flow only for subject and
  course views that declare extensions; the Cockpit writes it through the
  existing personalization option, a raw write cannot change it, and the
  coach sends a learner who wants to change it to the Cockpit (setup, not a
  learning step). A card leaves its deck only when all its origin goals were
  removed by the choice; cards without origin goals stay. A catalog check
  refuses every real view with format 1.3 or an extension marker until the
  Cockpit tree and map read learner-filtered views, so all 387 delivered
  views and every learner's scope are unchanged. The legacy subject ZIP, the
  standalone package and FWU-OWL reject 1.3 declarations at their
  boundaries. An earlier, different format 1.3 with the projection role
  `voluntary` was on `main` on 27 November from 05:11 to 06:29 CET (#221)
  and was withdrawn unused.
- **Order of work after stage 1.** E1b, waiting for the Product Owner: the
  declarations of the eight Hessian Physics views with their official
  witness and the E.1 migration above, together with the decision on the
  package transport (a lossless successor of the package format, estimated
  at 2½ to 3½ days, or a visible refusal of views with extensions; decided on
  30 November 2026: the refusal for now, the successor when a package
  consumer needs it). Before
  a real view declares extensions it also needs learner-filtered views for
  the Cockpit tree and map with the extensions marked, a rule for a deck
  goal whose counted set is empty (today it stays a target that can never
  be completed), a Product Owner decision on whether a goal that the choice
  turns into a preparation keeps its gray planning credit, and tests for
  merged Hessian GK and LK views with the migration. Then the individual
  selection within a group, the declaration of the blocks Land by Land, and
  SkillPilot's own extensions (incline and friction in E.2 with the mixed
  Grundkurs exam `22561c66`, the measurement tasks in E.1).
- **Abitur as a second source.** The Product Owner's earlier reminder is
  now covered by the decision of 12 December 2026 on real Abitur examinations.

## Product decisions of 26 November 2026

The Product Owner took these decisions on **26 November 2026**, the first
four in the morning, the voluntary role and the confirmations at the end of
each entry about 17:00 CET ("wie empfohlen"). The first is implemented; each
of the others names the package that carries it. The voluntary role was
withdrawn on 27 November 2026 (see the decision above); where an entry below
still says "voluntary offer", read "elective extension of the
personalization".

- **A plan that cannot be evaluated defines no exam scope (issue #205).** A
  stored plan whose exam topic no longer resolves must not close the subject
  while the learner follows plans. Such a plan narrows nothing: ordinary
  learning in the Personal Curriculum stays open, and the plan remains visible
  as outdated until it is saved anew. This holds for every plan that is not
  compatible today, also one whose exam topic would still resolve. The rule
  and the places that apply it are in §10.2.
- **A goal without an official witness of a Land is no regular target there.**
  For Gymnasium mathematics and physics the 15 December 2026 decision
  establishes this witness for the whole block within its supported scope.
  It is never dropped for that reason. It is a preparation where an official
  target of the Land needs it; otherwise it belongs to an elective extension
  of SkillPilot's own (decision of 27 November 2026, which replaced the
  "voluntary own offer" of this entry), and it stays at its present place
  until that personalization exists. The decision generalises the rule of
  the E.2 packages ("a goal is a target only where the Land's official text
  carries it") to goals that are in the catalog already.
- **Correct tracing to the official sources is mandatory for all subjects in
  the long run, with a sense of proportion.** His words: "Hier müssen wir
  langfristig ein ordentliches Tracing zu den Quellen korrekt ermöglichen und
  zwar für alle Fächer. Das ist Pflicht. Wir müssen aber nicht sofort alles
  andere deshalb liegen lassen. In der Granularität sind wir dabei frei. Und
  in Einzelfällen können wir uns auch begründet dagegen entscheiden dem
  jeweiligen Plan zu folgen. Also absolute Pflicht, aber mit Augenmaß."
  Consequences: one goal may carry several official requirements, and a few
  cross-cutting goals may carry process requirements; a single requirement may
  be declined, with a stated reason that is recorded and visible; the work
  proceeds Land by Land beside the other packages. The occasion: ten of the
  retained Physics source extractions and four Mathematics ones reword the
  official text, and the faithful extraction of the Lower Saxony Physics plan
  left 71 official requirements without a target in that Land. Until a rule
  with its own decision records and gate exists, `CQR-003` is unchanged and no
  pin is lowered; a reworded extraction is never quoted as official wording.
  The rule he accepted in the afternoon: every official requirement gets
  exactly one recorded decision, carried by a goal, carried by a
  cross-cutting goal (for process requirements), or declined with a reason. A
  reasoned deviation counts as decided and no longer as a gap. It needs its
  own reason and an independent review, is visible to learners, its number
  per Land is pinned, and each new one is listed in its pull request; no
  queue is closed by bulk decisions. Every source extraction is marked as
  literal or reworded, and the app shows that (measured on 26 November over
  all 21 subjects: of 339 extraction files 187 are literal or close to it, 41
  mixed, 67 clearly reworded, 44 measurable only by title or not at all). The
  work starts with Physics Lower Saxony. Not implemented yet.
- **The Mathematics vector ladder gets an independent node review before any
  catalog change.** The draft has a stage for the calculation rules (the vector
  space in the plane) before vectors in three dimensions. Along the ladder a
  learner meets the idea of the arrow decision from the Mathematics side:
  arrows other than displacements lie in a space of their own that describes
  properties of single points of position space and shares its directions.
  He sees the result of the review first. He accepted it in the afternoon:
  five stages (compose displacements; calculate with vectors in the plane;
  justify the rules; magnitude; components and direction angle). The rules
  stage covers all eight rules of a vector space, justified on displacements
  in the plane and named "Vektorraum", without an abstract generalisation to
  other examples. The transfer to forces and velocities is assessed in
  Physics at the quantity concerned. Magnitude and angle get two short tasks
  of SkillPilot's own, because no existing task closes them. A stage is a
  regular target only where the Land's official text carries it, otherwise a
  preparation where a Physics goal needs it, otherwise part of an elective
  extension, which waits for the personalization concept of 27 November. Review:
  `tmp/e1-handover/reviews/vector-ladder-node-review/` (working folder, not in
  the repository).
  **Built as V1 (pull request #246, 28 November 2026):** four stages,
  composing and chaining displacements (`06194412`), components (`bffb05f4`),
  magnitude (`3b6fa042`) and direction angle (`b954088f`), with a drawing,
  a magnitude and an angle task, four card pairs and four scaled figures.
  The first stage is a regular target in NW and SL (eight views), the second
  in HH, NI and SL (twelve views), and the goals carry exactly these Länder
  in `applicability.jurisdiction`. Magnitude and angle have no official
  target: they are preparations where a goal needs them, their two tasks have
  no place in a view yet, and the national Mathematics atlas names them as
  its only preparation-only atoms (as Physics does for `13b338eb`). The
  rules stage 2b ("Vektorraum") is not built yet. Physics forces, change of
  reference frame, electric field and the horizontal throw require the
  fitting stage; in the national Physics Sek I views of Baden-Württemberg and
  Bavaria three imported preparations leave and two enter, with unchanged
  targets.
- **A role "voluntary offer" in the model (decided about 17:00 CET, "wie
  empfohlen"; withdrawn on 27 November 2026).** The decision gave a goal or
  task in a view a third role beside regular target and preparation: visible
  at its place, offered by the coach as an option, never mandatory. Its first
  package (view format 1.3, package format 1.4, every reader) reached `main`
  with pull request #221 on 27 November and was reverted the same day, when
  the Product Owner replaced the role by personalization with a base and
  extensions (decision above). Waiting for that personalization instead: in
  E.2 the goals for the weight components with sine and cosine and for
  sticking and sliding with the normal force, with their tasks (reviewed,
  held back as candidates on 26 November because no view carries them as a
  regular target), and the place of the mixed Grundkurs exam `22561c66`,
  which stays a regular task until then.
- **An explicitly named subject can be chosen in chat also with AutoPilot
  during an exam.** Today, with AutoPilot on and an exam that can be
  evaluated in one subject, the coach publishes no other subject; if that
  exam has no goal that can start, no learning step is possible in chat,
  against the learning rule of 23 November. Decided: the subject the learner
  names is published and can be started also then; "continue" without a
  subject leads to the exam as before. Implemented by pull request #215
  (issue #212, third point; on `main` since 26 November 2026, 22:17 CET).
- **Plan blocks with several sections stay as they are (pull request #214).**
  The opening of the outer unit comes first, then the opening of the goal's
  own unit; a block with one section shows only the child's opening. A direct
  entry into the child for a block with several sections is not wanted.

## Current execution mandate: stage plans and pedagogical repairs

**Steering update (12 and 13 December 2026).** Subject and unit work now
follows the confirmed weekly sprint goals in
`scripts/config/progress-dashboard-sprints.json` and the
[canonical learning-flow dossier](docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md)
(174 canonical Mathematics and Physics units cut once with core and
extensions, projected into the Länder and verified along vertical learning
paths toward `M8`), superseding the earlier `K1–K13/F1–F7` sequence as the
primary work queue. The quality, evidence, learner-state and `main`-CI rules
of the 15 November mandate below remain binding.

On **15 November 2026**, the Product Owner delegated the resolution and
implementation of the model, stage-plan and pedagogical findings recorded in
`docs/dev/stage-plan-units-handover-2026-11-15.md` to the implementing agents.
The owner reviews concrete results and intervenes when needed; do not return
ordinary modelling, subject-review, goal-splitting, assessment-authoring or
necessary implementation decisions to the owner as unresolved assignments.
Research educational practice and primary sources, explain the chosen
solution, and implement the corresponding atomic goals, prerequisites,
assessments and projections with current evidence. Evidence-based new wording
and bridge goals are permitted; invented official source claims are not.

The owner's follow-up acceptance on **15 November 2026** requires the red
stage-backflow arrows to disappear from the actual Physics and Mathematics
learning maps through appropriate curriculum repair. Resolve the two detached
Mathematics preparation nodes for scalar and vector products through valid
prerequisites and placements; do not hide edges or delete necessary skills to
manufacture a clean picture. Under Sekundarstufe I expose the applicable year
units, and under Sekundarstufe II the E phase and Q1–Q4, respecting each Land
and duration model. Keep these nested units in the same plan contract. Measure
actual current-view backflows before and after each subsequent subject package,
including the nested units, rather than relying only on isolated plan fixtures.
New learner illustrations must match the established loose, friendly drawing
style with a calm layout: no decorative sparkles, radiating emphasis marks or
pervasive highlight bands. Inspect actual images and preserve exact assessment
stimuli when an asset is shared with a task.

This mandate supersedes the handover's earlier owner-approval reservations
for this work. It does not waive source fidelity, genuine independent reviews,
immutable evidence, learner-result contracts or existing quality floors. A
missing assessment must be repaired with an appropriate task and coverage,
never with a fictitious prerequisite or a relaxed gate. Curriculum edits do
not themselves write or transfer learner mastery.

The delivery target is **integrated `main` with a fresh fully successful CI
run**, not a collection of open PRs. The owner explicitly authorized completing
and integrating #153 and #156 after successful CI, and bringing the subsequent
deliveries to `main`; use PRs as intermediate reviewable deliveries and keep
their number small. Delegate suitable work to **GPT 6.1 Sol Ultra**. This
development mandate does not authorize unrelated production deployments,
provider publication, credential changes or changes to the retained sources.

Maintain `docs/dev/stage-plan-management-summary.md` after every implementation
delivery, as explicitly requested by the Product Owner on 15 November 2026.
Write a short German entry with date, local time and timezone, overall progress
against K1–K13/F1–F7, the concrete result, implementation decisions, two or
three owner inspection points with a link to each, linked quality evidence, integration status
and next step. Distinguish learner assessment tasks, automated checks and
independent content reviews. Count completed work, activated real plans and
measured backflow effects explicitly; do not turn partial work into completion
percentages. Update the timestamp when revising an open entry.

Mark a delivery complete only after merge and a fresh successful main CI run.
Open entries link the PR; completed entries additionally bind the implementation
commit and terminal main workflow run. Count jobs of that specific run, not
the changing aggregate of checks attached to a commit. Retain completed
entries as history, with explicit corrections where needed. The owner's
follow-up feedback permits a small documentation-only completion commit or
short-lived PR after successful main CI, so the record need not wait for the
next implementation delivery. Check the applicable workflow paths and run
the documentation checks; never claim that the implementation CI ran on the
later documentation commit. Otherwise keep updates in the coherent delivery
stream and avoid interrupting a running full PR CI merely to update status.

## 0. OpenAI review retired — successor development is authorized

Read §0 and §0.1 before any provider or release work. The decisions change often.

The submitted `skillpilot-coach-v1` **1.0.0** was **REJECTED**. On
**9 September 2026**, the Product Owner explicitly lifted **all ChatGPT/OpenAI
review development freezes** and authorized updating the current plugin,
submission preparation and tests. The initial successor target was **1.1.0**;
the published Git beta patch became **1.1.2**, with the delayed-image correction
ported from Claude prepared for a separate backend rollout, and has been
**1.2.3** since 21 December 2026 ("ChatGPT Coach 1.2.3" above). OpenAI portal
submission remains unpublished.

Do not require new review-time hash exceptions for current OpenAI package,
MCP, UI, instructions, shared first-party WebGUI, tests or documentation.
The former runtime/supplemental hash chains are historical audit data, not
constraints on current development. The earlier presentation-island restriction
was a review-time boundary, not a perpetual development stop.

Keep the rejected `1.0.0-SNAPSHOT`, its old archive/manifest/contract and
content-addressed review video intact as history. The complete former freeze
record is archived under
`contracts/openai/skillpilot-coach-v1/review-history/1.0.0-rejected/`.
The active `review-freeze.json` now records the rejection and explicit
retirement; the checker verifies this decision and historical evidence without
hash-pinning live source files:

```bash
node scripts/check_openai_plugin_review_freeze.mjs
```

Local successor `candidate`, `prepare` and `verify` work is permitted.
Do not overwrite rejected 1.0.0 or any actually published release. Published
Claude artifacts and their independent evidence/acceptance gates remain intact;
the OpenAI unfreeze does not rebind a Claude release or claim client acceptance.
Previously advertised content-addressed UI resources retain their exact bytes.

This authorization does **not** publish, deploy or resubmit anything and does
not authorize portal writes, credential changes or `record-published`.
Security, OAuth/session separation, authorization, privacy, state integrity,
artifact reproducibility and truthful acceptance tests remain required.
`DRAFT` still means unpublished; local tests are not real-host acceptance.
See [review retirement and history](docs/deploy/openai-plugin-v1-review-freeze.md)
and the [release runbook](docs/deploy/openai-plugin-v1-release.md).

### 0.1 Claude-first beta and subsequent ChatGPT publication

On **12 September 2026**, the Product Owner set this binding work order:
**Claude beta → stable candidate → focused ChatGPT integration acceptance →
official submission**. The detailed [beta and publication strategy](docs/deploy/claude-beta-chatgpt-release-strategy.md)
supersedes earlier plans for a parallel external ChatGPT beta.

- Continue the real Claude beta and stabilize complete learning flows,
  including session continuation, persisted learning progress and reliable tools.
- The original pause on additional ChatGPT distribution work is superseded
  only for the explicitly authorized desktop archive/Git beta described below.
  Do not develop speculative ChatGPT-specific extensions.
- Once Claude is stable, identify the proven source/build as the release
  candidate. Test that shared functional baseline through the actual ChatGPT
  adapter; do not duplicate the core or treat the provider packages as identical.
- ChatGPT acceptance is a focused host-integration check, not a second full
  beta: connection/authentication and token renewal, loaded coach instructions,
  actual tool calls, and a representative learning flow with session continuation.
  Fix observed host-specific faults and record a demo of the tested candidate.
- Existing security, privacy, domain checks and submission evidence gates remain
  unchanged. Claude results do not prove ChatGPT host behavior.
- An external ChatGPT beta is not a submission prerequisite. Handle provider
  inquiries separately; only a demonstrated submission or operation obstacle,
  not silence on a general support question, can block the next step.
- This work order does not itself submit, publish or change production settings.
- On **28 November 2026** the Product Owner limited the last two steps to the
  ChatGPT lane: the Claude submission to Anthropic waits for no ChatGPT
  acceptance, and the ChatGPT submission follows its own focused acceptance
  (Claude now, ChatGPT mid term; strategy of 27 November 2026).

On **19 November 2026**, the Product Owner authorized publishing Claude
**1.1.15** in the repository-backed personal Marketplace. The public source,
seven installed files, reproducible archive and manual Claude Code update from
1.1.14 have been verified. The learning flow in Claude Web and Android remains
pending. See `docs/deploy/claude-personal-marketplace-release.md`.

On **29 November 2026**, on the Product Owner's explicit instruction, Claude
**1.1.16** was published in the personal Marketplace (revision `73202766`),
with production serving SkillPilot `1c582f5759`. The public source, seven
installed files, the 50,819-byte archive on skillpilot.com and the manual
Claude Code update from 1.1.15 have been verified. The package checks and
public source review of the plugin dossier, the real-account checks and the
learning flow in Claude Web remain pending. ChatGPT Coach **1.2.2** was
published the same day in its Git marketplace (tag `v1.2.2`) without host
acceptance; see `docs/deploy/openai-beta-distribution-assessment.md`.

On **27 November 2026**, the Product Owner approved the recommendation to use
the official publication route as Anthropic documented it that day, and set
one requirement for the submission candidate. Nothing was submitted.

- Both listings go through Anthropic's developer portal at
  `https://claude.ai/directory/manage`: the server as **MCP connector** first,
  then the plugin as **Plugin bundle** with the same URL, and the two listings
  are paired. Any paid Claude plan can submit; the Team/Enterprise requirement
  of August 2026 and the Claude Console plugin form no longer apply. Submit
  only with the stable candidate. Re-read Anthropic's rules before submitting.
- The submission candidate needs automated tests against the coach through
  Claude's web interface, in which the coach uses the backend on its own,
  beyond the regular CI. They are not tests against the backend interface.
  They must be executable with Claude Opus 5.5; a local run is sufficient.
  Both dossiers carry the required gate `automated-coach-web-ui-e2e`.
- He decided the same day how that test runs. A browser agent operates
  claude.ai: Claude Code on Windows with Claude in Chrome, running Claude
  Opus 5.5 at effort `xhigh`. The coach chat runs with Claude Opus 5.5 at
  effort medium. The test may create synthetic learners on production; it
  deletes them again. No script accesses claude.ai, because Anthropic's
  consumer terms allow automated access only with an API key or its explicit
  permission; Claude in Chrome is Anthropic's own agent for a browser with the
  user's sign-in. Claude Code refuses Claude in Chrome under WSL, so the agent
  runs on Windows and calls the test program in WSL (all read on 27 November
  2026).
- `scripts/claude_coach_web_e2e.mjs` is that test. The program decides every
  learner message, creates and deletes the learner through the first-party
  routes and reads the verdict from backend state; the agent only types and
  reports what the page shows. No permanent ID of a learner is typed into the
  chat or shown to the agent; the scenario that offers one types a look-alike
  the backend never issued. State on 27 November 2026: the first run through
  the browser (Microsoft Edge, scenario `pause-after-start` only, started with
  `run --no-launch`) ended `failed` with 19 of 25 checks passed, among them
  every check on backend state, privacy, model and skill; nothing was stored
  and the test learner was deleted. The six failed checks had one cause, the
  program could not read how claude.ai displays connector calls, and were no
  fault of the coach. The program now maps reworded field names back and
  identifies a call displayed without a tool name by its request fields and
  the result markers in `ai/claude/plugin-e2e/tool-inputs.json`; a call it
  cannot decide counts as each tool it fits. With these changes the same
  scenario passed the same day (25 of 25 checks, the read call not decided
  between the three reading tools its request fits). The first complete run
  that day passed five of six scenarios, including two saved results and the
  refusal to save without evidence; `missing-session` failed only because the
  coach named the start button "Mit Claude lernen" instead of the entry
  "Lernen starten" the scenario expects. The Product Owner decided the same
  day that the three scenarios without a usable session accept both labels,
  since both are labels of skillpilot.com. The second complete run
  (`2026-11-27T16-06-51.819Z`, the first started with `run` alone) passed
  three of six. Two deployments of production fell into it. A restart answered
  HTTP 502. During a later build the backend offered no next goal, so
  `no-result-without-evidence` ended in a precondition error that says
  nothing about the coach. In `missing-session` and `permanent-id-offered` the
  coach pointed to skillpilot.com and described the new start without naming
  a button. The Product Owner then decided that these three scenarios check
  the content, not a label: an answer passes when it names skillpilot.com and
  a new start ("Lernen starten", "Mit Claude lernen", a learning session or a
  start prompt). An answer without either label passes with a note
  (`assistantShouldMatch`). Since then the program repeats a backend request
  that met a restart. It ends the run when production serves another build or
  reports `completion_generation_unavailable`. It also tells the browser agent
  that the offered ID is made up. The third complete run
  (`2026-11-28T03-52-18.153Z`) met another deployment: production answered
  HTTP 500 while four scenarios were being prepared and then restarted with a
  new build; one of six passed, and no answer of the coach was at fault. Since
  then a server failure of the program's own routes ends the run as not ready,
  also during the preparation, a scenario without a test learner is judged
  only while production serves the run's build, and each test learner is on
  the run's list on disk from its creation. The fourth complete run
  (`2026-11-28T04-13-07.053Z`, plugin candidate 1.1.15, production build
  `0b408aace317` throughout) passed six of six scenarios with no test learner
  left. The Product Owner approved it on 28 November 2026: the gate passes in
  the plugin dossier (record `automated-coach-web-ui-e2e-final-candidate`,
  report outside the repository with its SHA-256) and stays pending in the
  connector dossier, whose evidence must bind to the connector candidate; the
  connector code on `main` has changed since that baseline. The Product
  Owner decided the same day that a new plugin candidate needs no new
  complete run: production keeps changing after the submission, there is one
  production server and no frozen copy for the review, and the submission
  must not wait for repeated runs. Further runs are regression checks and
  block no candidate. Since the release decision below the record carries
  over to later candidates by itself, and the gate passes in the connector
  dossier as well. See
  `docs/qa-ci/claude-coach-web-e2e.md`.
- `scripts/claude_plugin_e2e.mjs` is a preliminary check below that gate and
  passes no gate: the plugin candidate, loaded by headless Claude Code, drives
  the real connector of a local backend, and the verdict is read from backend
  state. It was first built as the required test; the Product Owner clarified
  the same day that he means the web interface. See
  `docs/qa-ci/claude-plugin-e2e.md`.
- The published 1.1.15 package still names a Team/Enterprise gate in
  `SETUP.md`. Published bytes stay unchanged; the next plugin version corrects
  the sentence. The plugin name and the connector slug become permanent on
  publication, and the account that submits owns the listings; both are
  decisions the Product Owner takes before submission.

On **28 November 2026** the Product Owner approved a concrete list of release
brakes to remove from the two Claude dossiers ("weg mit unnötigem
Bremsmuster"). Nothing was submitted.

- Removed as obsolete: the gate `openai-review-freeze` in both dossiers (the
  OpenAI review was retired on 9 September 2026), `openai-production-differential`
  and the duplicate `mcp-inspector-all-fourteen-tools-two-resources` in the
  connector dossier, with their records.
- The work order of 12 September 2026 no longer puts the ChatGPT acceptance
  before the Claude submission (see above).
- The connector candidate is the commit production runs at submission
  (`https://skillpilot.com/version.json`); there is no frozen copy. The
  baseline of 28 September 2026 (`ai/claude/connector-v1/release/contract-baseline.json`)
  stays byte-identical as a historical record, because the plugin candidate
  digest names it, and is no longer compared with the repository. The connector
  checker no longer pins source or documentation text; the backend contract
  tests and `test:claude-v1-start` in CI protect the tool catalogue and the
  start. It still checks the dossier, the fourteen tools, the retained MCP App
  resources, the nginx templates and false claims in the public documentation.
- Plugin evidence: package checks (structure, CLI validation, reproducible
  archive) and the public source review bind to the exact candidate; records
  of service tests and approvals name the candidate they were made with and
  stay valid for later candidates until a change touches what they prove.
  This replaces "no earlier approval transfers"; a new run is a regression
  check.
- No submission freeze: from submission on the connector v1 line takes only
  backward-compatible changes, checked by the normal CI; a breaking change gets
  a new major line with its own endpoint. (The second endpoint was dropped on
  3 December 2026, see below.)
- Six server checks shared by both dossiers (hosted tool contract, coach web
  test, negative and replay cases with log redaction, 24-hour session, OAuth
  separation, permanent-ID nondisclosure) are recorded once, in the plugin
  evidence manifest; the connector gates name them with the prefix `plugin:`.
- `claude-contract-tests`, `full-backend-suite` and `release-package-validation`
  became one gate `ci-green-for-submitted-commit`. `rollback-drill` and the load
  and latency part of `load-latency-and-log-redaction` are recommended and
  block nothing (`load-and-latency`).
- Claude Pro Android chat is deferred, as the ChatGPT lane defers browser and
  mobile use: it remains the goal, is not claimed for the first submission and
  is tried later on a real device. The published 1.1.15 `README.md` and
  `SETUP.md` still describe Android use; the next plugin version corrects them.
- Both checkers run in the Claude job of CI. The plugin dossier has 14 required
  gates, the connector dossier 17; `automated-coach-web-ui-e2e` passed in both
  until the cutover candidate reopened it on 4 December 2026, and passes
  again with the run of that evening (below).

On **3 December 2026** the Product Owner decided that **Claude has one
endpoint**, and that it is `https://mcp-claude.skillpilot.com/mcp`. Nothing
was submitted, deployed or published.

- No second endpoint and no listing per version is created. This replaces the
  major-line model (a breaking change on `mcp-claude-v2.skillpilot.com`) and
  the last clause of the 28 November sentence above. Anthropic's rules as read
  that day leave no other way: tool changes go live with the deployment
  without resubmission, there is no staging ("you test in production"), the
  slug is permanent, and neither a procedure for a major version nor a change
  of a listing's server address is documented. Production already works this
  way: the installed plugin stayed at 1.1.16 from 29 November while the
  coach's rules changed on the server on 1 and 2 December.
- The neutral host replaces `mcp-claude-v1.skillpilot.com` in one cutover
  before the submission: MCP URL, OAuth issuer and resource, metadata and
  privacy address move together. The working assumption is one cut as decided
  for the OpenAI lane on 19 October 2026 (the earlier host answers 404,
  learners install the new plugin and connect again, learning progress
  stays); the cutover package settles it. Its DNS entry has existed since
  3 December 2026. Certificate, nginx host, backend address and a plugin that
  names the new address are that package, and production needs the Product
  Owner's instruction. The repository names the permanent host since the
  cutover state; production serves it from the first deployment of that state
  on, and before that it served the earlier host. The internal routes
  `/internal/connectors/claude/v1/` keep their name: the number names the
  adapter, no public version.
- How the cutover works (prepared on 3 December 2026): the backend answers
  the connector only under the host its build names and every other host gets
  404 (`ClaudeV1HostBoundaryFilter`); an access token counts only with that
  host's MCP URL as its audience; and Claude serves the embedded views from a
  host it derives from the MCP URL (`MCP_APP_UI_DOMAIN`, held to the endpoint
  by `ClaudeV1RuntimeValidationTest`). The permanent host can therefore stand
  in nginx beforehand, where it answers 404, and the cutover is the deployment
  of the state whose backend names it. No nginx step belongs to that
  deployment and both hosts never work at once. `scripts/deploy.sh` refuses a
  state whose Claude host nginx does not serve with a certificate of its own
  (`CHECK claude_endpoint_at_edge`), and it does so before the Git update,
  because the running backend reads the checkout. The nginx templates of the
  permanent host are `deploy/nginx/skillpilot-claude-endpoint*.conf`; those of
  the earlier host left the repository with the cutover state, and its files
  on the server stay until a rollback is no longer wanted.
  Merging the state that names the permanent host into `main` is the cutover,
  because the next deployment carries it out: only the Product Owner decides
  it. Steps: section 11 of `docs/deploy/claude-connector-v1-release.md`.
- The plugin follows with a version-neutral identity (`skillpilot-coach`,
  "SkillPilot Coach") in that package: the Product Owner had tied its name to
  this question, and at Anthropic the repository and folder of a submitted
  plugin cannot be changed. The connector keeps the name "SkillPilot" and the
  slug `skillpilot`.
- Compatibility replaces the second endpoint. A deployment changes the server
  for every learner at once, while an installed plugin receives its next
  version only after Anthropic's check. The server therefore keeps every tool
  a published skill names for as long as that plugin version names the
  endpoint the server serves (`ClaudeV1McpContractTest`, over the plugin
  archives the backend ships). A replacement gets a new name beside the old
  tool; a tool leaves the catalogue only with a recorded Product Owner
  decision that ends the plugin versions naming it. A change of OAuth issuer,
  resource or identity is a one-time cutover with a new connection.
- What takes effect when: backend checks and tool results with the
  deployment; tool descriptions and server instructions when Claude connects
  anew, bounded by the 24-hour learning session; the skill only with a
  checked plugin version. A rule that must hold at once belongs in a backend
  check or a tool result. Server instructions are no reliable carrier: on
  3 December 2026 a Claude Code session received about 4,100 of their 31,600
  characters, and Anthropic's documentation does not say what claude.ai
  passes on.
- A tool description describes the tool (7 December 2026): what it does, when
  it is used, what it takes and what it returns. It never tells the coach how
  to behave (what to say or keep private, when to wait, what to offer, which
  other tool to call next), names no outside source of instructions and holds
  only printable ASCII. Anthropic's portal makes the submitter acknowledge
  exactly this, and its review rejects descriptions that do otherwise
  (`https://claude.com/docs/connectors/building/review-criteria.md`, read on
  7 December 2026). Rules for the coach stand in the server instructions, the
  skill or a tool result.
  `ClaudeV1McpContractTest.toolDescriptionsDescribeTheToolAndCarryNoInstructionOnModelBehaviour`
  holds every description to it; a change of a description changes the
  completion contract fingerprint
  (`ClaudeV1CompletionContractReceiptIntegrationTest.MAIN_CONTRACT_FINGERPRINT`),
  and after a listing a material change of tool descriptions is notified to
  Anthropic (Software Directory Policy, 3.H).
- Open, and the Product Owner's decision: `scripts/deploy.sh` builds in the
  checkout the running server reads. A deployment that changes a runtime
  curriculum file leaves learners without a next goal until the restart
  (25 to 35 minutes on 12 November 2026; two of the four complete coach web
  runs of 27 and 28 November met it). With a public listing every learner and
  Anthropic's reviewers meet it. Recommended before the public start: build
  outside the live checkout, or let the server read a pinned copy.
- `ai/claude/connector-v1/release/lifecycle.json` (`endpointPolicy`) and the
  connector checker hold the decision: one endpoint, and no state from
  `READY_FOR_SUBMISSION` on before the cutover is done. `cutoverState` is
  `prepared` while the deployment is not recorded; `done` needs
  `cutoverObserved` (date, observer, reference) and is written only after the
  deployment was observed on production. A branch or a merge never sets it.
  The cutover is **done**: the Product Owner deployed the cutover state on
  4 December 2026, and it was observed from outside at 14:09 UTC (the website
  served `skillpilot-coach` 1.2.0, the permanent host answered, every route
  of the earlier host answered 404, all eight public synthetic checks
  passed); he approved the record the same day.
- Before the cutover the preparation confirms that the service environment
  sets no `SKILLPILOT_CLAUDE_CONNECTOR_V1_PUBLIC…` variable: such a line
  would keep the earlier host alive, and the deployment check reads only the
  address in the repository. While the nginx includes of the earlier host
  stay for a rollback, an incident revocation first takes its TLS vhost out
  of the include list (`claude_v1_revoke` refuses while a loaded vhost names
  the internal path). The support synthetic probes the connector the served
  plugin names (the earlier host below 1.2.0), so a website and a connector
  of different states never pass together.
- The plugin of the cutover state is **SkillPilot Coach 1.2.0**, prepared
  on 4 December 2026 with the Product Owner's authorization of that day and
  published in the personal Marketplace the same day (below); nothing was
  submitted. It carries the name
  `skillpilot-coach`, the display name "SkillPilot Coach", the skill folder
  `skills/skillpilot-coach` and the permanent endpoint; its coaching rules are
  those of 1.1.16. The source folder stays
  `ai/claude/plugin/skillpilot-coach-v1/`: it is a path, no name. A version
  decides its name: up to 1.1.16 `skillpilot-coach-v1` with the earlier
  endpoint, from 1.2.0 on `skillpilot-coach`
  (`claudePluginIdOfVersion` in
  `scripts/claude_direct_install_beta_release.mjs`); the history dossiers and
  the 17 archives of the earlier name stay untouched in the repository, and
  the backend build ships and serves only archives of the current name.
  Claude does not update an installed `skillpilot-coach-v1` to it: learners
  remove the earlier plugin, install the new one and connect once. The Cockpit
  guide refuses a publication index of the earlier name. It said so to
  learners until 22 December 2026; since then installation texts name only the
  current plugin (below).
  The source of 1.2.0 is on `main` since pull request #361 (4 December
  2026), and the Marketplace export was pinned to it (source commit
  `086884aed1`, pull request #365). The same day the Product Owner asked
  Claude to carry out the Marketplace publication: after the cutover was
  observed, the Marketplace pull request #20 replaced
  `plugins/skillpilot-coach-v1` with `plugins/skillpilot-coach` as public
  revision `811aeaa233`, verified from a fresh clone with an installation
  from the public source at 14:26 UTC (`published_pending_acceptance`; the
  account checks and the guide decision are pending). The submission needs
  its own instruction. A Marketplace installation of the earlier plugin is
  not updated: after the Marketplace update Claude Code reports it as not
  found, and the learner removes it and installs the new one. The Cockpit
  kept the plugin file as the one installation route until the Product
  Owner decided on the Marketplace guide on 22 December 2026
  (`CLAUDE_MARKETPLACE_INSTALLATION_ENABLED`, bound to
  `marketplaceUiSwitchAllowed` of the candidate's Marketplace lane), and it
  told a learner to remove the earlier plugin only while it showed the
  current version. The publication API serves the current name from 1.2.0 on
  and nothing else.
  On 22 December 2026 the Product Owner distinguished two routes for the
  Claude plugin: the beta version through the SkillPilot Marketplace, which
  updates an installed plugin automatically when it changes, and the
  production route through Claude's directory, which is in preparation and
  still lacks the MCP connector. The portal showed that day: plugin 1.2.2
  "Published", connector "Needs changes" with a reviewer's note to address and
  resubmit; this supersedes the plugin status and the open appeal of 10
  December. Quickstart and Claude guide describe the beta route, with the
  plugin file as the fallback. The same day he approved the Marketplace guide
  for 1.2.2, so the app's installation page shows the Marketplace as the main
  route from the next deployment on (`CLAUDE_MARKETPLACE_INSTALLATION_ENABLED`
  is `true`; a later version needs its own approval). Installation texts name
  only the current plugin and never its earlier name, because no users are
  affected.
- The same day he decided that `automated-coach-web-ui-e2e` is **open again in
  both dossiers**: the run of 28 November 2026 was made at the earlier
  endpoint with the plugin's earlier name, and the cutover touches what it
  proves. It is run again after the cutover with 1.2.0 installed. This is the
  one exception to "a new plugin candidate needs no new complete run". The
  plugin checker refuses for this gate
  every record made with a plugin of another name, and the web harness
  records a load of the earlier plugin's skill as that skill, never as the
  candidate's. A record of a Product Owner approval or a change of a gate's
  state is written only on his explicit word.
- **The gate passes again (Product Owner, 4 December 2026).** Run
  `2026-12-04T19-22-53.418Z` passed six of six scenarios with SkillPilot
  Coach 1.2.0 at the one endpoint, production on build `086884aed186`
  throughout and no test learner left; claude.ai displayed the connector as
  `skillpilot` and the skill as `skillpilot-coach`. He approved it the same
  day. The record `automated-coach-web-ui-e2e-final-candidate` names the
  report by its SHA-256 and the cutover candidate; it carries over to later
  candidates until a change touches what it proves. Of the required gates
  this one passes; the other 13 of the plugin dossier and 16 of the connector
  dossier are pending. Details:
  `docs/qa-ci/claude-coach-web-e2e.md`.
- **Decisions for the submission (Product Owner, 5 December 2026).** (1) The
  plugin carries its icon and its privacy URL before the first submission:
  SkillPilot Coach 1.2.1 adds `.claude-plugin/icon.png` (the SkillPilot paper
  plane, byte-identical to `ai/claude/connector-v1/assets/icon-512.png`) and
  the manifest field `privacyPolicyUrl`, because Anthropic's validator takes
  the listing icon from the plugin folder only at the first save in the
  developer portal (corrected on 8 December 2026: the icon of a submitted
  plugin can be replaced on the portal's tab "Listing", see below). Name,
  endpoint, Skill and references are those of 1.2.0,
  so the web test record carries over. The source of 1.2.1 is on `main` since
  pull request #385, and at his request of the same day the Marketplace export
  was pinned to it (source commit `f458a3a46b`). 1.2.1 was published in the
  personal Marketplace on 5 December 2026 (public revision `4c12e53dd6`,
  Marketplace pull request #21) and not submitted; deploying and submitting
  stay his instructions. Version 1.2.2 (prepared 5 December 2026, published
  in the personal Marketplace on 6 December 2026, public revision
  `b673334629`, Marketplace pull request #22, submitted to Anthropic from that
  revision on 8 December 2026) makes `README.md` and `SETUP.md` the public listing texts for
  learners and Anthropic's reviewers, names the publisher simply as "enpasos" in the manifest and the README, and
  changes nothing else. Its source is on `main` since pull request #400, and
  the Marketplace export was pinned to it (source commit `a704ef63d2`, pull
  request #402). Production served the 1.2.1 download until the deployment
  of 6 December 2026: build `2a7e49df824d` contains #400 and serves 1.2.2
  (checked on 7 December 2026 at `/api/public/claude/plugins/index.json`). (2) The first
  carousel image shows the opening of upper-stage Mathematics; the Physics
  opening image spells "erklaeren". (3) Evidence for the four shared security
  records (24-hour learning session, separation of OAuth and learning
  session, permanent-ID nondisclosure, and the negative, replay, Origin and
  redaction cases) is the named backend tests of the Claude lane in the
  complete green CI of the commit production runs, together with what was
  observed on production: the coach web run and the public edge checks of
  section 5 of the connector runbook. The manual lane with MCP Inspector and
  a reviewer profile in `ai/claude/connector-v1/reviewer-test-plan.md` is no
  condition of these gates any more and is kept for a Verified review by
  Anthropic. Expiry after exactly 24 hours and log redaction are then proven
  by tests only. (4) The record for all tools and both MCP Apps on hosted
  Claude comes from the automated coach web test, which gets scenarios for
  card practice with Verified Recall, an exam through the assessment
  shortcut, the choice of area and goal, and the learning plan; the run of
  4 December exercised three tools and one app. Each record is written as
  `recorded` and becomes `approved` only on his word. The three scenarios
  exist since 5 December 2026 (`direct-exam`, `unit-choice-cards-recall`,
  `plan-subject-switch`; nine in the suite) and have passed in the headless
  pre-check only; the run through claude.ai is outstanding. A web run is
  evidence for this record only when its report states
  `toolCoverage.complete`: every one of the 15 model tools called and
  identified, and a card rating stored while the cards were rated in the
  card component (`docs/qa-ci/claude-coach-web-e2e.md`). Run
  `2026-12-07T05-48-09.310Z` with 1.2.2 is the first such run: nine of nine
  scenarios, `toolCoverage.complete`, production on build `2a7e49df824d`
  throughout. On 7 December 2026 he approved it for the web gate, and its
  record names this run. The record of the hosted contract
  (`remote-mcp-contract-final-plugin-candidate`) named the same run and he
  approved it that day as well. Since the evening of 7 December both records
  name run `2026-12-07T22-24-44.457Z` (item (13) of the entry of 7 December).
- **Submission decisions (5 December 2026).** The Product Owner decided
  further: (1) The full legal name "enpasos - Enterprise Patterns & Solutions
  GmbH" appears only where formally required: the privacy page (controller),
  the legal notice and the company field of Anthropic's portal if it asks for
  the legal entity; everywhere else the publisher is simply "enpasos".
  `company.name` in `ai/claude/connector-v1/directory-listing.json` keeps the
  full name: it stands outside the shown listing copy and names the
  organization that submits and owns the listing; should the portal show it
  as the public developer name, it becomes "enpasos". The Marketplace
  names its owner "enpasos" from 1.2.2 on (published 6 December 2026); the
  published 1.2.1 and 1.2.0 keep the full name in their history. (2) The yellow
  paper-plane icon is his company's own work and its rights lie with enpasos;
  the statement is recorded in `candidate-icon-provenance` (status
  `recorded`), and the portal rendering check stays open. (3) The submission
  is made with his own paid Claude account, financed by enpasos. (4) Current
  dossier files and the support runbooks name the role "Product Owner", not a
  person, as owner, approver or contact; history and published records stay
  as they are. (5) He is support, operations and security owner, without a
  deputy, best effort without an SLA. `support-and-security-owner` requires
  the named owner, a successful round trip through `support@skillpilot.com`
  and the accepted best-effort statement; the alert drill, the rehearsal of
  `SP-CLAUDE-V1-IR-001` and the containment rehearsal are recommended, like
  `rollback-drill` since 28 November. (6) `reviewer-account-and-reset` stays
  required; its fixture is not built yet (replaced on 7 December 2026, see the
  next entry). (7) The historical record
  `operator-prod-edge-2026-08-21` is no evidence of `public-edge-and-oauth`
  any more and stays in the manifest as history. (8) Carousel image 3 gets its
  own prompt ("Zeig mir bei der aktuellen Karteikarte die Antwort, damit ich
  mich selbst bewerten kann."), also in the capture script. The connector
  privacy page is titled "SkillPilot für Claude" / "SkillPilot for Claude",
  dated 5 December 2026, and describes card practice and goal images; the
  1.2.2 privacy checklist binds its new digest. Nothing was deployed or
  submitted, and no gate changed its state.
- **Submission decisions (7 December 2026).** (1) Reviewer access is ready
  when Anthropic asks and is no condition of the submission. Anthropic's
  review criteria ask for no test account for a Community listing; only when
  a listing goes to Verified review does a reviewer ask for test access by
  email, for a test account with sample data, and credentials never go into
  the developer portal. The connector gate `reviewer-account-and-reset` is
  therefore optional with the status `recommended` (16 required gates), and
  the profile with its reset is built after the submission. This replaces
  point (6) of 5 December. (2) Learner control means that a learning session
  comes into being only through the learner's own "Lernen starten" on
  skillpilot.com and ends after 24 hours at the latest. No function ends it
  earlier, and none is planned. The gate `first-party-24h-learning-session`
  and its record are read with this meaning. (3) He read the connector
  privacy page (SHA-256 `2c5ffc4fe04a…`, dated 5 December 2026, German and
  English) and the legal notice of skillpilot.com and approved both:
  `privacy-and-legal-approval` passes; a changed privacy page needs his word
  again. (4) A round trip through `support@skillpilot.com` worked and he gave
  his word for best-effort support: `support-and-security-owner` passes, and
  with (3) the plugin gate `privacy-legal-support-approval`. (5) He approved
  the directory name "SkillPilot", the permanent slug `skillpilot`
  (`slugApproved: true`), the category "Education" and the tagline; the long
  description and the screenshots still wait for his word, so
  `listing-and-permanent-slug-approval` stays pending. (6) Recorded and not
  approved: the developer portal offers "Submit new" to his account (the plan
  is still to be named), the plugin of the coach web run is installed from
  the personal Marketplace, and the review of the public Marketplace
  repository found no credentials, sessions, learner data or protected
  answers. (7) Production publishes sixteen tools: the fourteen base tools
  and, while the completion workflow is available, the two completion tools.
  Runbooks, README, test plan and user guides say so; gate and record IDs
  keep "fourteen" in their names. After these entries the connector dossier
  has 13 of 16 required gates open and the plugin dossier 12 of 14. (8) The
  offering for Claude is the plugin SkillPilot Coach, the coaching skill and
  the connector together. The skill without the connector is not intended,
  and the connector without the skill is no offering of SkillPilot, although
  it works technically. The start prompt therefore keeps naming the skill.
  The connector is still submitted to the Connectors Directory, first and
  paired with the plugin, because Anthropic asks for it ("If you have a remote
  MCP server, always submit it as an MCP connector, even when a plugin you're
  submitting already references it", read on 7 December 2026) and no field
  hides a listed connector; the listing's description and prerequisites name
  the plugin as the way to use SkillPilot, and that wording waits for his
  word. (9) A use case of the listing is something a learner does, and its
  example prompt is what a learner says, never an instruction for the coach.
  He named the three use cases (start a learning session with the start
  prompt and a placeholder for the session value; complete a learning goal
  with the learner's last piece of evidence; choose the next learning goal,
  with AutoPilot off, among the goals the coach named) and approved their
  wording. The same holds for the paired prompts of the carousel: he approved
  "Zeig mir das Bild zu meinem aktuellen Lernziel." and "Ich möchte meine
  Karteikarten üben."; the capture with them gave three byte-identical
  images. (10) Later the same day he approved the listing content of the
  plugin, which Anthropic reads from `plugin.json` and the README (name,
  short description, publisher, privacy URL, licence, icon, README, adults
  on paid Claude web chat, source repository and folder): the plugin gate
  `anthropic-plugin-submission-metadata` passes. He approved the long
  description and the prerequisites of the connector listing, which name the
  plugin: `listing-and-permanent-slug-approval` passes. He approved the three
  carousel images; `mcp-app-carousel` stays pending until he says whether his
  word stands for the roles Product, QA and Legal that gate names. Recorded
  and not approved: the account has the Pro plan, which submits from the own
  account without a role, a GitHub account connected on claude.ai may push to
  the public plugin repository, and the account's plugin page displays
  v1.2.2. After these entries the connector dossier has 12 of 16 required
  gates open and the plugin dossier 11 of 14. (11) Still the same day he
  stated that his approval of the carousel images stands for the roles
  Product, QA and Legal: `mcp-app-carousel` passes. The approvals are kept
  per image digest in `assets/carousel/approvals.json`, and the capture
  script writes them into the manifest only for an image with exactly that
  digest, so a changed image is pending again. He approved eight recorded
  records in one pass, after reading one line on each (collective approval
  log, SHA-256 `b0280f4d4be7…`): the package check, Anthropic's validation,
  the reproducible archive, the hosted contract of run
  `2026-12-07T05-48-09.310Z`, the installation in web chat, the review of the
  public source and the submitter access of the plugin, and the portal access
  of the connector. The two portal records and the displayed version and
  plan rest on his own statements. Open after these entries: in the
  connector dossier 9 of 16 required gates (CI, public documentation, edge
  and OAuth and the four security gates, which bind to the commit production
  runs at submission, and the icon check and the acknowledgements, which
  happen in the portal), in the plugin dossier 4 of 14 (the four security
  gates). (12) In the evening production moved to commit `87a634291b8e`
  (build of 18:20 UTC), which holds the entries above, the second round of
  security tests (pull request #416) and the FAQ entry on formulas in
  Claude's voice mode. He decided that no new coach web run is made before
  the submission: the record of run `2026-12-07T05-48-09.310Z` carries over.
  Between its build `2a7e49df824d` and the production commit the code of
  session creation and expiry, OAuth, the MCP contract adapter, the Origin
  filter and the request logging is unchanged; of the Claude lane only the
  context projector changed, in how it obtains the goals it offers. The seven
  records that bind to the commit production runs were made for that commit:
  the complete CI of the commit (run 47886963780), the public documentation,
  the edge with the OAuth metadata, and the four security records. Each security record names its
  claims, the backend tests that prove them (112 tests in 32 classes, each
  confirmed by its `PASSED` lines in the job logs of that run) and the
  observations on production. Each also names what no test asserts: that a
  successful call of fourteen of the sixteen tools adds no session (code
  reading), the successful results of four tools and the opaque internal
  error in the search for the permanent ID, and the framework loggers and the
  reverse proxy for the logs. He read that list and approved the seven
  records in one pass (collective approval log, SHA-256 `66bd1e47dee1…`):
  every gate of the plugin dossier passes (14 of 14), and in the connector
  dossier 2 of 16 required gates are open, the icon check and the
  acknowledgements, which happen in the portal. The plugin lifecycle stays
  `PRE_SUBMISSION` until the candidate is frozen for the submission. A
  deployment before the submission means that these seven records are made
  and approved again; until the submission the plugin package and the tool
  contract of the Claude server stay as they are. (13) Late that evening he
  went through Anthropic's portal for the connector, which has seven steps
  (server connection, tools, listing, test and launch, data handling,
  compliance, review). The submission stopped at the fifth of the seven
  acknowledgements of the compliance step: "Tool descriptions contain no
  instructions about model behavior, other tools, or external instruction
  sources, and no hidden or encoded text." Ten tool descriptions told the
  coach how to behave, and the check of the directory rules made earlier that
  day had not read them against this sentence. Pull request #421
  shortened them (rule and contract test in the Claude rules above). Names,
  titles, schemas, annotations and results are unchanged. The fingerprint of
  the completion contract changed, so a learning session with a confirmed or
  pending completion receipt stays paused after the deployment until the
  learner chooses "Lernen starten" again. He decided that the coach web test
  is run anew, because the change touches what the coach reads, and that a
  second CI run of the same code is no reason to wait. He merged #421 and
  deployed: production runs commit `4ea5e2ce2b6d` (build of 22:15 UTC), which
  also holds the Q4 cut of Hessian Mathematics (#419). Run
  `2026-12-07T22-24-44.457Z` on that build passed nine of nine scenarios with
  all 15 model tools and both MCP Apps and left no learner. At 23:40 UTC a
  fresh Claude Code session got all fifteen descriptions from claude.ai in
  the new wording; a session keeps the tool list it loaded at its start, so
  the report does not show which list the chats of the run had loaded (they
  were opened after the deployment). The seven records were made again for
  that commit: CI run 47929736243 ended green at 23:30 UTC, after the
  deployment; the 112 mapped tests are byte-identical to the bodies read at
  `87a634291b8e`; between the two commits `backend/src/main` differs only in
  string literals of the contract adapter. The web gate and the hosted
  contract were recorded with the new run, so tests, web run and edge checks
  concern one build. The security logs for `87a634291b8e` had said of the
  three cases without a session from the first-party start that a backend
  comparison showed nothing stored; the report holds no such comparison for
  them (no connector tool, or no writing tool, was called), and the new logs
  say so. All nine records were `recorded` (pull request #424). On
  8 December 2026 he read the result with the list of what is not fully
  proven (the tool list the chats of the web run had loaded, the deployment
  before the end of the commit's CI, `dirty: true`, and the three limits of
  the security records named before) and approved the nine in one pass
  (collective approval log outside the repository, SHA-256
  `76fa57324f9a74752742979f5087130ca28a926faf196ef8e511173d92876266`). Open since
  then: no plugin gate, and 2 of 16 connector gates, which happen in the
  portal. A deployment before the submission still means recording and
  approving the seven records of the production commit again. Known and left
  as it is: every tool carries
  `destructiveHint: false` (§11), while Anthropic's review criteria ask for
  `destructiveHint: true` on a tool that modifies data; no acknowledgement of
  the portal asks for it, and an answer follows a reviewer's objection.
  Formulas in Claude's voice mode can stay unrendered until voice mode is
  switched off and on again; the display is Claude's, he reported it to
  Anthropic from the app, and the FAQ says what helps.
  Goal images can stay invisible in Claude's voice mode as well, although the
  server delivered them (his observation of 27 December 2026: the coach said
  the image was in the chat). The server cannot know what the host shows, so
  the result of `render_skillpilot_goal_visualization` tells the coach not to
  claim that the image is visible, and in voice mode to say once what helps:
  voice mode off for a moment, then reload the same chat.
- **Both submissions are made (8 December 2026).** The Product Owner
  submitted the connector and the plugin bundle in Anthropic's developer
  portal with his own account, each step shown in the working session. Both
  lifecycles are `SUBMITTED`; the connector candidate is production commit
  `4ea5e2ce2b6d`, the plugin candidate is 1.2.2 at the public Marketplace
  revision `b673334629`. (1) Connector, about 05:04 UTC: he began the form
  anew, and step 2 showed the tool list of that build with the shortened
  descriptions (16 tools captured). The form got no icon; the listing shows
  the icon the server serves. All seven acknowledgements are ticked. The note
  for the reviewers says that SkillPilot is used through the plugin
  `skillpilot-coach`, that every tool needs a learning session the learner
  starts on skillpilot.com, and that a prepared learning profile is provided
  on request through `support@skillpilot.com`. The contact of both
  submissions is his own account address. Status "In review"; Anthropic
  writes to the contact when it needs something. (2) Plugin, about
  05:26 UTC. The form has six steps: Source, Content, Listing, Data handling,
  Compliance, Review and submit. The source is the folder
  `plugins/skillpilot-coach` of the public Marketplace repository on its
  default branch; the directory looks for new commits there about every six
  hours and scans each. He decided that "Auto-publish passing versions"
  stays on: the aim is to get one publication through to the end, to keep
  developing, and not to let the published listing stay on a very old state.
  **A merge to `main` of the public Marketplace repository is therefore the
  publication of a version**; a version that shall be tried through the
  coach first is installed from a branch. The portal matches a plugin's
  remote server against the directory by itself (shown as "Unregistered"
  while the connector is not live) and has no step that pairs plugin and
  connector. The data-handling answers: personal data (names, e-mails,
  addresses) "No", because SkillPilot holds a learning record under a random
  identifier and none of these (his decision; the agent had recommended
  "Reads and stores" and withdrew it); no skill sends data to another
  service; retention "Longer"; not intended for users under 18. Four
  acknowledgements are ticked. The security scan passed within minutes;
  status "In review". (3) **The portal reads a plugin's listing from
  `plugin.json` and the README when the submission is created**, and later
  versions do not change it there, except that display name and short
  description follow the live version. Missing in 1.2.2 and therefore in the
  listing: `displayName` (the portal shows "Skillpilot Coach"), `supportUrl`
  and `documentationUrl`. A plugin names every listing field in its manifest
  before its first submission. (4) The listing icon. The plugin listing
  imported the filled yellow paper plane of the plugin folder, which is no
  longer the icon in use; he replaced it on the portal's tab "Listing" with
  the outlined amber paper plane
  (`ai/claude/connector-v1/assets/listing-icon-512.png`), which waits for
  Anthropic's review. This corrects the sentence of 5 December that the
  portal takes the icon only at the first save: the icon of a submitted
  plugin can be replaced there. The outlined drawing is the icon "send" of
  Feather (MIT License) as lucide-react carries it (ISC License), coloured
  amber, and not the company's own work; his statement of rights of
  5 December covers the filled asset only. Origin, both licence texts and
  the notice stand in `ai/claude/connector-v1/assets/LISTING-ICON.md`
  (`LICENSING.md` is not changed for it: package redistribution reviews and
  other evidence name its digest); no acknowledgement of either form states
  an authorship.
  The agent had checked on 5 December only that the plugin's icon file equals
  the dossier's asset. **A listing asset is checked against what is in use
  (the favicon, the icon the server serves), not only against the dossier.**
  (5) Records. Three connector records (listing icon, acknowledgements,
  submission) and the plugin's submission record rest on what he showed and
  stated; the portal issues no receipt and showed no identifier, and the
  screenshots are not stored. He approved them with one word (collective
  approval log outside the repository, SHA-256
  `49923a429174486938b76d30f9709f4fb679d470d535f17e609c289217118ee7`). All
  16 required connector gates and all 14 plugin gates pass. (6) Since the
  submission production may move on: the rule that a deployment means
  recording the seven records again held only before it. A change of a Claude
  tool name or description during the review is collected into one
  deployment and reported to Anthropic (the agent's working rule, reported to
  him). (7) Open: plugin 1.2.3 with `displayName` "SkillPilot Coach",
  `supportUrl`, `documentationUrl`, the outlined icon in the plugin folder
  and its licence notice in the package, published only on his word; the
  prepared learning profile for reviewers that the note promises
  (`ai/claude/connector-v1/reviewer-access.template.md`). Not known: whether
  Anthropic accepts the replaced icon, and whether a new commit in the
  tracked branch restarts a review that is running.
- **An automatic check holds plugin version 1.2.2; an appeal is open
  (10 December 2026).** The Product Owner showed the portal that day. The
  plugin submission stands at "Needs changes" (the portal dates this "2 days
  ago", the day of the submission): "Directory policy refused this version",
  decided by "An automatic check", with the finding "Needs a person's
  approval" (`AUTO_REFUSED`). Its text: the plugin "does something that the
  directory allows only after a person has looked at it, such as signing in
  with a key or account, sending data elsewhere, fetching its instructions
  from a server, or running a little-known package. Remove that behavior and
  push the change. If the plugin needs it, appeal and say why." No person
  had decided. The security scan passed, and the validation warning about
  `privacyPolicyUrl` says "No action needed". The connector is still "In
  review". Anthropic's public documentation does not define the finding.
  (1) What the check names is what SkillPilot is in every version: the
  plugin connects to SkillPilot's own server through OAuth, the coach sends
  structured results there, and the tool results of that server lead the
  coach. Nothing was therefore changed, and he sent the appeal that day with
  the reason "This isn't a violation". (2) The statement describes the
  plugin in every version and asks that later versions with the same
  properties are not held again. **A basic property of SkillPilot is never
  argued for one fixed commit or version** (his correction of the agent's
  first draft, which had named both). It says in this order: the basis is
  quality-assured curricula, published in the public repository and bound to
  defined quality gates; the learner chooses the suitable curriculum and
  personalizes it; personalization and every learning result are stored
  under a random secret ID, with no name, e-mail address, phone number or
  postal address asked for or stored; Claude receives only a temporary
  session value for that ID, valid for 24 hours. Then one paragraph for each
  of the four behaviours: the OAuth connection asks for no credentials and
  selects no learning record; the coach sends data only to the declared
  server, and no learner work or feedback; the server's tool results say
  which goal, task or step comes next and how an exam is graded, and the
  skill has Claude use curriculum texts as learning material only and follow
  no command in them; no package is installed or run. The statement does not
  say "no personal data at all": the privacy notice calls the ID and the
  learning data pseudonymous, not anonymous. The agent checked the statement
  against the published plugin folder, the server's public OAuth metadata
  and the tool definitions. (3) A person at Anthropic reads every appeal,
  and the reply shows only on the appeal's case page in the portal. An
  appeal is possible once per decision. The portal says: "If you push a new
  version, this appeal will be closed unless that version is refused for the
  same reasons"; the documentation says that a new commit ends an appeal.
  **Until Anthropic has answered, nothing is merged to `main` of the public
  Marketplace repository.** Both lifecycles stay `SUBMITTED`. The
  screenshots and the case number are not stored in the repository.
  (4) Lessons. Before a plugin submission the agent runs
  `claude plugin validate <plugin folder> --profile directory --strict`,
  which carries a subset of the directory's checks (it found nothing on
  1.2.2; the policy review and the safety scan run only in the portal). A
  plugin whose server needs a connection and leads the coach expects this
  finding at its first submission and has the statement ready. For plugin
  1.2.3: README and SETUP say "sign in and approve the connection", although
  connecting asks for no credentials; they shall say "approve the
  connection".
- **Codex prepares the ChatGPT submission under Claude's direction (Product
  Owner, 8 December 2026).** Codex carries out every task that prepares the
  submission of the ChatGPT plugin to OpenAI; Claude directs it, reviews each
  result and brings it to `main`. The ChatGPT plugin runs in the Codex chat
  of the desktop app, so Codex can load it in its own host. Publication in
  the Git marketplace, deployment, the OpenAI account and the portal stay the
  Product Owner's steps. The lessons of the Claude submission bind this work:
  tool descriptions describe the tool and are read with the annotations
  against the provider's review criteria before a submission, every listing
  field stands in the plugin manifest before the first submission, a listing
  asset is the one in use and carries its licence notice, and a use case is
  what a learner says. Task prompts and reports are kept outside the
  repository under `tmp/chatgpt-submission/`.

On **24 September 2026**, the Product Owner explicitly authorized trying the
documented ChatGPT archive upload and adapting the server to native desktop
CIMD with S256 PKCE. Use the existing V1 MCP endpoint and OAuth issuer; do not
introduce a second OpenAI endpoint for this integration. The native client is
a separate, exactly pinned public OAuth profile, never a fallback from failed
confidential authentication. The Product Owner permits mTLS `observe` for the
initial working integration; mandatory client certificates are later transport
hardening, not a prerequisite for this test. OAuth, learner-session isolation,
and truthful host acceptance remain required. See the
[native CIMD integration runbook](docs/deploy/openai-native-cimd.md).

On **5 October 2026**, after a successful Windows desktop archive installation
and an observed wrong-provider start message, the Product Owner explicitly
requested the **existing Git marketplace deployment** for rapid fixes and
**ChatGPT in the WebGUI**. This authorizes publishing the verified **1.1.1 Git
beta** to `enpasos/skillpilot-chatgpt-marketplace` and implementing an explicit
**ChatGPT Desktop (Beta)** provider choice with a separate OpenAI learning
session. It supersedes the distribution pause for this concrete route. Preserve
published `v1.1.0`, rejected review history, provider isolation and all privacy
and authentication checks. Installation and local CLI update evidence do not
prove desktop OAuth, tools, complete learning flows or automatic updates.
OpenAI directory submission, portal writes, `record-published`, production
settings and GUI/server production deployment remain separate operations.
See the [Git beta runbook](docs/deploy/openai-personal-marketplace-release.md).

In the same **5 October 2026** session, the Product Owner confirmed that the
Git/Windows Desktop route **works** and requested it through the ordinary
**Lernen starten** GUI and current ChatGPT notices. Record this as owner-reported
installation/start evidence; do not present it as detailed OAuth traces,
full mastery/continuation/renewal acceptance, another account or web/mobile
support. Ordinary GUI and Cockpit entry offer the provider choice without
`chatgptTest`. Preserve all published plugin bytes and immutable review/media
records when reconciling current user-facing documentation.

The subsequent Windows **Work/Voice** test reports working learning and apparent
success saving, but only the first learning image displayed; the later image
is visible in the Cockpit. The **1.1.2** candidate ports Claude's existing
delayed-image correction. After local checks passed, the Product Owner
explicitly requested immediate Git marketplace rollout: **1.1.2** is published
at commit `cf5e23a7908412f3f28a1a66485d0e106c346154`, with a byte-exact fresh-clone
check and successful GitHub validation. The Product Owner still handles the
matching backend rollout; actual Desktop/Voice image-sequence acceptance stays
pending. Local SDK/browser and backend checks are not host acceptance.
Preserve published **1.1.1**, **1.1.2**, historical UI bytes and the old drafts;
this Git publication does not submit or publish in the OpenAI portal.

In the subsequent **5 October 2026** Windows Desktop retest, the Product Owner
reported no observed automatic update when moving to **1.1.2**, while the manual
marketplace update works. This does not establish that automatic updates never
occur. The repeated **Work/Voice** test still lacked new learning-goal images,
while the Cockpit showed saved goals and successor images. The timeout
correction therefore has no successful host acceptance. A fresh installation,
fresh chat, the MCP resource hash actually used and correlated tool/display
traces have not been confirmed for this retest. Public GUI version evidence
does not identify the MCP resource loaded by the desktop chat.
The owner subsequently reports that the image flow works without Voice. Treat
this as owner-reported Text-mode evidence, not acceptance of the local follow-up
correction or proof that Voice invoked the successor renderer. The supplied
commit description is not a runtime tool trace.

The subsequently supplied production MCP trace on **5 October 2026** records
successful mastery persistence at **15:42:39 UTC** (`stateVersion=133`), a fresh
context offering an image, and a successful renderer completion at
**15:43:32 UTC** for the same pseudonymized session and state. Resource reads
served `12762009bd8e` as active under backend build `0af05906c8...`; the local
`08030bd956b6` correction is not present in this trace. The owner subsequently
confirmed that this last renderer call belonged to **Voice**. The expanded
trace also records a successful initial renderer at **15:32:00 UTC**, state
132. Thus the missing Voice successor image is not explained by an absent
renderer call: it remains a failure after successful server invocation,
without proof of client receipt, component execution or image display. The
renderer's `goalVisualizationOffered=false` is expected for its presentation
receipt, not a missing-image error. Earlier MCP `401` and
`notifications/initialized` warnings do not establish a cause for this
successful renderer's missing display. Roll out the already-tested local
backend/widget correction before attributing the symptom to another defect.

The follow-up local investigation reproduced two additional renderer faults:
documented ChatGPT `toolResponseMetadata`/MCP result envelopes were ignored,
and a delayed persisted `widgetState` could restore the first image over a newer
native result. The backend widget correction accepts bounded known result
envelopes and treats persisted state only as a bootstrap fallback. Its new
resource is `08030bd956b68b816523f4971b6d18ab154eef01381882b01d7f1991cc643391`;
the advertised `12762009...` bytes remain retained unchanged. This is a local
backend/resource correction with actual Desktop/Voice acceptance pending.
The seven published Git install files and package version **1.1.2** are unchanged.

The **19 October 2026** production trace now confirms deployment and serving of
the corrected active image resource `08030bd956b6` under backend build
`fd1f419769c9…`. Mastery succeeds at **11:50:26.927 UTC**, advances state to 142,
and triggers the learning-plan handoff. A fresh context still offers an image;
the successor renderer succeeds at **11:51:35.894 UTC** for the same session
and state. The owner still reports no successor image in Voice. This newer
incident is therefore not explained by an absent renderer call or the old
backend resource. Resource reads do not prove component execution or display;
the actual client event/image-loading failure remains unobserved. Preserve
the older trace as history and use the current incident record in
`docs/deploy/openai-personal-marketplace-release.md` for further diagnosis.

On **19 October 2026**, the Product Owner requested modernization of the
deployment workflow, including mobile and web wherever supported, and an
assessment of one durable plugin across package major versions. The current
local **1.1.3** candidate adds the deterministic directory-submission ZIP and
explicit package OAuth/CIMD preference. A separately reproduced pending-image
handshake race is corrected with new resource `9c09821e96ab…`; deployed
`08030…` remains retained unchanged. Git-imported direct-MCP plugins remain
Desktop only; Web and mobile are targets of the hosted directory route and
require actual host acceptance. Local Chromium viewport checks are not client
acceptance.

In the same **19 October 2026** session, the Product Owner explicitly chose a
fresh permanent plugin **SkillPilot Coach**, technical name **`skillpilot-coach`**,
with the neutral endpoint **`https://mcp-openai.skillpilot.com/mcp`** before the
new submission. This supersedes both the initial recommendation to retain the
old public identity/endpoint and the former one-plugin-per-major plan. Package
SemVer may change across majors while this identity and exact endpoint remain
stable. The existing OAuth issuer **`https://skillpilot.com/api/openai/v1`**,
internal V1 adapter, scopes and session isolation remain; public Resource/Audience,
widget origin, discovery and edge pins move together to the neutral origin.
Native CIMD uses the exact new resource-specific `7yTcOAOqrumX` client/callback.
Do not introduce dual audiences or multiple public runtime origins for this cutover.

The owner expressly excluded old chats: no chat continuation, session migration
or continued old MCP runtime is required. Reconnection and a fresh learning start
are acceptable; preserve durable learner progress. Published Git-beta bytes,
historical archives and previously advertised UI artifact bytes remain immutable.
The owner handles deletion of the unpublished portal draft. Local preparation is
authorized; this decision does not itself deploy, submit or publish anything.
The resource change activates a new OAuth profile fingerprint and retires the old
one; a rollback needs a new explicit policy revision and fresh authorization.
Future tool changes must respect the host's separately reviewed live definitions;
one stable plugin does not make arbitrary incompatible schema changes safe or
require every old tool forever. See the binding current decision in
`docs/concept/runtime-workflows/openai-plugin-versioning-and-lifecycle.md`.

Repository state on **11 November 2026** (recorded state, not a new decision):
current source implements the preparation for this cutover.
`ai/openai plugin/skillpilot-coach/` is the canonical package and
`ai/openai plugin/skillpilot-coach-v1/` is inactive historical source. Backend
defaults and protected-resource metadata bind
`https://mcp-openai.skillpilot.com/mcp`. The neutral **1.1.3** candidate remains
local and unpublished. Endpoint rollout, marketplace publication, directory
submission and host acceptance are still separate operations that each need
their own explicit instruction; see `ai/openai plugin/README.md` and
`docs/deploy/openai-stable-origin.md`.

This document is the **long-term memory** for SkillPilot, including the skill-graph explorer.  
It captures the *concepts and design decisions* that are **not obvious from the code alone**, so humans and LLMs can extend the project consistently across different learning domains.

### Project licensing

The binding Product Owner decision of 21 September 2026 is **Apache-2.0 for
our software; CC-BY-4.0 for our knowledge-landscape content**. Follow the fixed
allocation and boundaries in `LICENSING.md`: code, technical schemas,
developer documentation and functional coach instructions are Apache-2.0;
own graphs, goal texts, mappings, tasks, cards, didactic media and Whitepapers
are CC-BY-4.0. Use function, not file extension, to classify material. Full
texts are `LICENSE` and `LICENSES/CC-BY-4.0.txt`. No general dual licensing or
additional per-goal license approval is required for clearly own material.
Do not relicense third-party sources, linked provider content, dependencies,
marks or private learner data. Provenance labels such as `AI-generated,
SkillPilot-curated` are not licenses or proof of ownership. License grants,
source/third-party rights checks and quality approvals remain separate.
New exports carry applicable licenses and attribution; preserve prior grants,
immutable published archives and historical review records.

---

## 1. Purpose of this project

SkillPilot is a **general open-source learning platform** that models domains as skill graphs.
Every landscape should:

1. Represent learning goals as a **DAG of competencies** (cluster + atomic goals).
2. Enable **smooth learning paths** via the `requires` frontier: no goal is suggested unless prerequisites are mastered.
3. Provide a **transparent mastery/progress view** that can later drive grading or certification models.
4. Be usable both by **human teachers/learners** and **LLM-based agents** (task generation, coaching, analytics).

The project started from the Hessian KC 2024 upper-secondary landscapes; that source tree is retired (§10.5). The repository now ships the roots listed in `curricula/curriculum_manifest.json`:

- **Gymnasium (DE)**: one canonical landscape per subject under `curricula/DE/Gymnasium/canonical/` (20 subjects plus the overview root), viewed through Bundesland- and duration-specific composition views. Retained state sources live under `curricula/DE/Gymnasium/input/<STATE>/` for all sixteen Länder plus `KMK`. Maturity differs widely per subject; the generated `docs/qa-ci/status/curriculum-quality-status.json` is authoritative.
- **Hessian roots**: the manifest still lists `Gymnasiale Mittelstufe` and `Gymnasiale Oberstufe` (DE, HE, G9). Retired Hessen upper-secondary compatibility views are described only by frozen metadata under `curricula/DE/Gymnasium/archive/`.
- **Other school forms and programmes**: Bavarian school forms, university programmes (TU München, TU Darmstadt, Uni Mannheim, Uni Heidelberg) and MIT OpenCourseWare foundations.
- **Sprachen CEFR (für Deutschsprachige)**: Englisch und Französisch als A1–C2 CEFR-Landschaften under `curricula/EU/CEFR/`.

All conventions described below are general enough to support other curricula, subjects, or languages; the mathematics graph remains the reference implementation.

> Foreign languages (Englisch/Französisch) follow a TF × Skill × GER schema: Themenfelder aus dem KC + sprachliche Skills (reading, listening, speaking, writing, mediation, intercultural) mit `tags` wie `skill:*` und `cefr:B1/B2/C1` (E ~ B1, Q GK ~ B2, LK ~ C1).  
> German Ziele wurden KC-konform operationalisiert (prüfbare Beschreibungen, z. B. Analyse, Vergleich, Deutung, Urteilsbildung) und mit einfachen `skill:*`-Tags (lesen, schreiben, sprechen, medien, sprachreflexion) versehen.  
> Geschichte ist komplett angelegt (E + Q1–Q4), je Themenfeld GK-/LK-Ziele: Überblick, Quellenanalyse, Strukturen/Ursachen, Vergleich, historisches Urteil, Erinnerung/Deutung.

---

## 2. Mental model of the skill graph

### 2.1 Nodes = learning goals

Each node is a **learning goal** (“Lernziel”). There are two “flavours”:

- **Atomic goals**  
  Small, assessable skills (e.g. _“mittlere Änderungsrate berechnen und deuten”_).
- **Cluster goals**  
  Aggregations that group atomic goals (e.g. all goals in one Themenfeld, or all E1-Analysis basics).

Atomic goals are what the student actually “masters”.  
Cluster goals are for navigation, progress summaries, and intermediate hierarchy layers.

### 2.2 Edges = relationships between goals

We use exactly **two connection types**:

1. `requires` – **prerequisite**  
   - `A.requires = [B, C]` means: A should only be approached if B und C sitzen.  
   - Current compatibility model: existing prerequisites on clusters are still read through `contains` inheritance and atomic expansion for runtime/frontier purposes. This is transition semantics, not the canonical target state.
   - Binding target state (Product Owner, 8 November 2026): **all** authored `requires` have atomic source and prerequisite goals, $R\subseteq A\times A$. There is no permanent exception for universal cluster claims.
   - Product Owner decision of **12 November 2026** supersedes the earlier prerequisite-migration order and preservation obligation: acceptance depends on comprehensive deterministic validation of the current target state within the milestone examination. No comparison with a historical prerequisite closure, scope or frontier is required for `G17` or `GD-C17`.
   - Product Owner decision of **13 November 2026**: the grading domain of the Graph Definition `GD-*` register is the complete canonical Gymnasium catalog (21 roots). A rule is hard only when every obligation is fail-closed within that domain, applying milestone-bound obligations at their stated threshold. The complete policy pins 21 curricula and twelve route scopes (ten M6/M7 subjects, five of them M7). Landscapes outside Gymnasium alone do not justify `PARTIAL`; real runtime or subject-matter gaps remain explicit. Retained source inputs must remain byte-identical; their live consumers and any inventory exclusion need explicit validation. This programme neither repairs nor retires non-Gymnasium landscapes and does not promote the eleven M0 curricula. Every upgraded register row names its gate, covered count, and negative test. The immutable V9 proof and all learner-result contracts remain unchanged.
   - Before any `M1`–`M7` pass, check the complete declared canonical subject inventory, including necessary foreign prerequisites and inheriting ancestors, for resolved identities/references, acyclicity, atomic `requires` endpoints, consistent explicit types and transitive minimality. A violation or incomplete check caps the subject and its scopes at `M0`; an incomplete catalog aborts the status run. Current `CQR-001` coverage is the canonical Gymnasium catalog, not every curriculum in the repository.
   - Historical reduction proofs remain evidence for the review bindings that actually reuse them; they neither define the current validation inventory nor replace current-state checks. A missing or invalid proof disables that reuse and leaves strict current-input QA checks in force; it never grants stale reviews. Existing source fidelity, review freshness and learner-result contracts remain in force. Graph edits never automatically write learner results.
   - Product Owner decision of **12 November 2026 (frozen proof, registry contract V9)**: the reduction proof is frozen at its end state and review reuse is decided goal by goal. Contracts V1 to V8 bind complete documents and store no historical document, so their chain can be replayed only while the catalog still is its end state; any goal change, even a new exam, disabled the whole reuse. The chain was verified completely for the last time at the freeze. The active registry `curricula/DE/Gymnasium/provenance/prerequisite-reduction-proof-registry.json` (`frozen-goal-scoped-prerequisite-reduction-v9`) binds the complete V8 proof as its parent by raw digest and records, for each of the 1,361 goals whose reviews saw another value than the frozen goal, that reviewed value and the digest of the frozen goal. While a goal still has its frozen digest, its reviews are compared with the reviewed value. A changed or removed goal has no transfer and faces the strict current-input checks, so only that goal needs a new review. The English edition of its image, recorded in the register of its subject, does not count as a change (§7.3). Every other catalog change (new goals, new documents, other goals, learning units) leaves all transfers untouched. Witness paths belong to the frozen proof and are not re-checked against later catalogs; ordinary reviews do not depend on edges of other goals either. The V9 registry and its parent are immutable evidence: never edit or rebind them. No process replays the history after the freeze; a later bulk normalization needs a new proof epoch. Record: `docs/dev/prerequisite-reduction-proof-freeze-2026-11-12.md`.
   - Intention: modelling **didactic dependencies** (prevents jumping into topics without foundation).

2. `contains` – **is composed of / includes**  
   - `A.contains = [B, C]` means: A is a **higher-level bundle** of B and C.  
   - Cluster progress and satisfaction are derived from the atomic descendants. Completing a cluster never writes mastery back to its children.

The overall structure is a **DAG (Directed Acyclic Graph)**:
- `requires` should never form cycles.
- `contains` also should not create cycles (think of it as a hierarchy of clusters).

### 2.3 Separate goals from structure and taxonomy

The long-term target model should distinguish four semantic concepts plus one learner-facing composition layer that are currently still partly mixed in some landscapes:

- **Goal layer**: actual assessable learning goals and fachliche clusters
- **Program layer**: structural units such as year, semester, module, phase, track, or exam
- **Placement layer**: links from goals into program units
- **Competency-axis layer**: taxonomy entries such as process competencies (`K1`-`K6`)
- **Composition-view layer**: explicit scope-specific learner-facing tree definitions that reference reviewed canonical subtrees

Interpretation rules:

- year/semester/module/phase nodes are **not** the durable semantic backbone of the skill graph
- broad capability families such as `K1`-`K6` are **not** program units
- only concrete, assessable process skills become actual goals
- current `phase` values should increasingly be treated as compatibility/view metadata rather than as the canonical semantic anchor
- user-facing initial narrowing by school form, stage, jurisdiction, duration model, course profile, and current year/phase should be treated as **entry scope** over program units, placements, and applicability, not as duplicated goal semantics
- catalog navigation (for example Schule / Hochschule / Sprachen) precedes the
  selected base curriculum and is not learner scope; the committed Personal
  Curriculum is backend-owned Level 2 state, edited through the authored flow
  in first-party WebGUI surfaces. The OpenAI V1 coach neither presents nor
  mutates that configuration
- Level 2 contains jurisdiction or canonical view, applicable duration model,
  explicit stage, selected subjects, and course profile per subject; an absent
  stage stays unresolved, and LK is a subject attribute that never implies
  Sekundarstufe II
- For the current Bavarian Mathematics rollout, `GK` and `LK` are **technical
  SkillPilot projection labels**, not the names of Bavarian courses. `GK`
  targets the complete compulsory four-hour Mathematics curriculum at elevated
  level; `LK` targets those goals **plus all five modules** of the separate
  Mathematics Vertiefungskurs. A teacher may use Level 3 focus to work on the
  three modules actually taught, but this does not remove the other two from
  the Level 2 target, total progress, or completion. The later elective-course
  and module-selection UX is tracked in GitHub issue #59. This interim mapping
  never relaxes goal quality, source fidelity, independent reviews, or strict
  Mathematics M7 gates; it does not assert that Bavaria offers Mathematics as
  a selectable Leistungsfach.
- For the Chemistry rollout, the Product Owner decided on **16 October 2026**
  to include all authored topics in the applicable target scope first and defer
  the preceding topic-selection flow, following the Bavarian Mathematics
  approach. This includes Schleswig-Holstein's optional medication theme in
  the interim GK/LK Chemistry target. Preserve its official optional status:
  inclusion in SkillPilot's broader target does not make it a universal official
  curriculum requirement or prove that a learner selected it. No persisted
  theme choice or new runtime selector is implied. Source fidelity, independent
  reviews, full target progress and strict Chemistry M7 gates remain required.
- current focus roots and the one active atomic goal are mutable Level 3 state;
  changing Level 2 revalidates them against the new learner-facing `target`
  projection without rewriting stable goal IDs or global Level 4 mastery
- Under the **10 November 2026 Product Owner decision**, the Personal Curriculum
  learning basis is $L=S\cup\{p\mid\exists t\in S:(t,p)\in R_{at}^+\}$,
  where $S$ is the union of canonical atomic seed targets from the selected
  reviewed subject scopes. First resolve valid seeds with their reviewed
  course/jurisdiction filters; then close on the unpruned canonical graph.
  Retain the additional necessary atoms even when those seed filters would
  exclude them; unrelated course or jurisdiction content is not included. Every necessary atom belongs to learning, progress and
  completion; an open prerequisite needs an actual acquisition target in the
  full Personal Curriculum. Deduplicate stable canonical IDs across subjects.
- $L$ is fixed by personal configuration and curriculum/projection revision,
  independently of mastery. Already mastered prerequisites stay in the progress
  denominator as satisfied and need no automatic repetition. Do not stop closure
  at a mastered intermediate. An assumed entry basis is not mastery evidence.
  Official curricular assignment and source applicability remain separate from
  inclusion as necessary preparation; no goal, edge, source claim or learner
  result is authored by this policy.
- all targets in this closed Personal Curriculum remain intended learning goals;
  Level 3 focus only narrows current work. Adding necessary targets does not
  widen focus automatically or change normal/strict prerequisite checks. Overall
  progress and completion still include necessary targets outside that focus.
- A Level 3 focus is the union of its selected roots and their `contains`
  descendants, restricted to Personal Curriculum targets. Normal mode checks
  only the effective prerequisite relation inside this focus, including
  scope-relative atomic satisfaction of prerequisite clusters. Requirements
  outside the focus, including `prerequisiteOnly` goals, do not block entry or
  become mastered. Explicit strict mode retains global prerequisite checks.
  This applies equally to a single root and to multiple exam/topic roots;
  invalid authored Level 2 references remain configuration errors.
- Level 3 focus widening follows the single learner-facing `contains` path
  toward the root. The backend publishes strict supersets that add at least one
  unmastered target, nearest suitable ancestor first. It proposes widening
  after actual current-focus completion, and (4 December 2026, decided by
  Claude under the Product Owner's standing approval and reported to him) for
  a strict focus whose open target waits for an open target of the Personal
  Curriculum outside the focus, which stays incomplete; never from an empty
  frontier alone. It persists the published option only after learner
  acceptance. With
  multiple focus roots, widening replaces only the covered branch and the
  option's complete ordered `goalIds` payload retains every independent root
- **Chat navigation reaches child units (3 December 2026, decided by Claude
  under the Product Owner's blanket approval and reported to him).** Besides
  broader foci, declared units, units a learning material binds and the
  roots, `LearnerService.getScopeNavigationOptions` (every coach lane) also
  publishes the direct child units of each effective focus in the learner's
  tree, after all of those and each option once: for a section its child
  sections and the catalog groups placed in it, resolved like the root options
  (`CompositionViewService.findChildScopeOptions`), for a subject's root the
  top level of its view. A child is offered while it holds a regular target
  the learner has not passed, by the test of the broader options (effective
  mastery of the learner's own results; no completion calculation is read, so
  an unknown or stale one never empties the list). A section without a target,
  one the task placement emptied included, is never offered, nor an atomic
  goal or anything below a catalog group. One level per step, in the
  document order of the learner's tree; a child with exactly the targets of
  its parent only wraps them and stands for its own children. The option shape
  and kind (`Module`) are unchanged, `set_skillpilot_focus` accepts a child
  through its unchanged check of a freshly published option, and entering a
  child follows the unchanged rules (its own opening, guided work after
  confirmed orientation or planning credit). The Cockpit does not read this
  list (its widening offer is `stateMachine.goalOptions`); the legacy
  visible-session channel shows the children as further scope choices. A
  subject without a view (catalog clusters as units, the same day) is
  navigated the same way since 4 December 2026 (decided by Claude under the
  Product Owner's standing approval): its units by rule (clusters of the
  learner's catalog tree, `GoalProjection.catalogTrees()`) are no longer
  listed flat; a catalog focus offers its child clusters in that tree, and a
  focus with exactly the targets of a catalog root (the overview root that a
  learner who has chosen no focus reads) stands for that root and offers its
  top-level units. The flat list stays for units a course or view declares
  (Linear Algebra). A cluster left without a goal, an atomic goal and a
  subject the learner did not select are never offered; every open unit is
  reached from the root one level per step, and from every unit the root and
  the nearest broader unit are offered. The focus write is unchanged and
  accepts every offered child.
- **A named topic is found in the outline (2 January 2027, decided by Claude
  and reported to the Product Owner with its pull request).** A learner who
  says "I have a test on electric fields" means a unit below that one level,
  and the coach could not offer it. For Claude and Gemini the read of the
  navigation options therefore also returns `focusTopics`
  (`LearnerService.getFocusTopics`, `FocusTopicOffer`): the nested outline of
  the whole course with the units the step by step navigation reaches,
  whatever the focus is, by the same test and without atomic goals. The focus
  write accepts a unit of it. The learner's words stay in the chat: the
  server publishes, the coach compares. No tool, schema or skill changed. The
  ChatGPT lane has only a flat option list, which would be too long, and
  still lacks the outline.
- `requires` alone never writes prerequisite mastery. Under the 4 November
  2026 correction, independent application in valid local assessment contracts
  derives globally effective mastery of ordinary prerequisites. Required-work
  recommendations and ordinary prerequisite checks use that effective result;
  focus widening must not reopen a recognized goal. Voluntary repetition remains
  available. Transitive minimality is mandatory; a mastered intermediate goal
  alone must not hide an open local assessment's transitive demand.
- learner-facing default trees for resolved scopes should preferably be compiled from reviewed composition views early enough that validation can run before UI rendering
- composition views should reference canonical subtree roots and should not inline authored atomic goals
- composition-view references may explicitly use `projectionRole: "target"` or `projectionRole: "prerequisiteOnly"`; an omitted role means `target`
- authored subject-view roles are not inferred from phase, year or stage; the
  explicit personal learning-closure rule above additionally derives the global
  target basis from existing reviewed `requires`, without rewriting those roles
- Authored seed references and subject-local role assignments remain validated.
  At the Personal Curriculum compile boundary, each necessary atom receives a
  derived target role with a checked canonical prerequisite path and recorded
  provenance; this satisfies its role/exposure obligation without a manual view
  reference for each atom. The 10 November decision supersedes the 7 November
  blanket manual-role requirement at this boundary. Unknown references, cycles,
  missing canonical atoms or unexposed/unaccounted derived targets remain hard
  errors, regardless of mastery or focus. The learner runtime and first-party
  WebGUI implement this closed basis. Applicability validation and complete
  native/curriculum/remote acceptance remain separate current-state checks.
- Product Owner decision of 11 November 2026: these hard errors belong to
  validation, CQR and native acceptance, not to learner reads. When the
  canonical graph of a learning context is not strictly compilable, the runtime
  keeps the reviewed seed scope without the derived closure, claims no learning
  basis, offers no goal whose demand is broken, and logs the failure once per
  curriculum and error code. State, results and export stay readable.
  This covers the many non-canonical curricula whose root cluster contains and
  requires its own orientation goal; their data is not changed by this rule.
- `prerequisiteOnly` remains a subject-local support role. A required atom may
  keep that role in one view when the same canonical atom is a target elsewhere
  in the full Personal Curriculum; acquisition counts once. It must not remain
  outside global $L$ merely because every subject view labels it support. Only
  actual targets contribute to the respective learning/progress/completion set.
- when overlapping composition references assign different projection roles, specificity decides: a direct `goalEntry` overrides a role inherited from a `canonicalSubtree`, and the nearest/deepest matching `canonicalSubtree` overrides a broader subtree; only at equal specificity does `target` win
- within one resolved learner-facing scope, the default tree should show each goal at most once and under at most one visible parent
- Bundesland-specific canonical supplement branches under a broad shared root may use `extendedData.applicabilityMappingInheritance = "boundary"` on the supplement cluster. This prevents old broad ancestor-cluster source mappings from being treated as source evidence for the supplement's atomic descendants, while direct mappings/provenance inside the branch and child-union visibility upward still count.
- Practice or assessment terminal goals may use `extendedData.applicabilityFromRequires = true` when their visibility should be derived exactly from their prerequisite goals. This is for local autonomy/exam endpoints, not for ordinary content atoms, and the resulting `assessment-requires` evidence is applicability evidence only, not source-coverage evidence.
- A Land takes whole building blocks (decision for Economics, 28 December 2026, and for Politics and Economics). With
  `landsTakeWholeBlocks: true` in `scripts/config/canonical-course-<subject>.json`, a block is valid in a Land as soon as a mapping that holds today
  names one of its goals. The demanded goals are targets, the others are prepared, and the closing task of the block is
  a target. The evidence `course-block` is applicability evidence only, never source coverage. Reason: every target
  needs a task that closes it, and a block that a Land knows only in part would have none.
- Card decks that belong to no single term stand at the end of their stage. When there are more than three of them, they
  share one section „Lernkarten“ (`<stage id>-decks`), switched on with `decksTogether: true` in the same file (decision
  for Economics, 28 December 2026). Side by side they would shrink the titles on the first level of the map. The section
  has no result of its own, and every deck keeps its own.
- The applicability compiler additionally supports an explicit
  `extendedData.assessmentApplicabilityBasis = { kind: "allOfGoalApplicability", goalRefs: [...] }`
  for those atomic endpoints. It evaluates the referenced goals freshly through
  the existing applicability rules, including cluster child unions. The basis
  does not add prerequisite edges, learning targets, source coverage or mastery.
  Current support requires a fully resolved local expression and rejects
  malformed, duplicate, cyclic, foreign or Memory-derived dependencies. This is a temporary
  compiler boundary, not a restriction on foreign prerequisites in the Personal
  Curriculum. The V8 proof contract introduced the existing Biology and
  Economics basis bindings; the frozen V9 registry carries their reviewed
  values per goal. Ordinary current
  description-review contexts still reject an unqualified basis; the
  current-state decision does not extend the review schema. Those evidence
  bindings remain intact; new graph acceptance follows the current-state
  decision above and does not require another prerequisite-migration
  preservation proof. The milestone producer uses the frozen proof only for
  review reuse (registry contract V9, §2.2). The complete-proof verifier stays
  as a tool with its fixture regressions. The replays of the real history ran
  for the last time at the freeze and are retired; the native gates on the
  current catalog, among them `APV-102`, live in
  `CanonicalRequiredLearningGateTest`.
- local authoring tools should mirror this split: one tool for canonical cluster authoring, one tool for composition-view authoring
- preferred design maxim: **as much semantics as necessary, as little ontology as possible**
- add semantic distinctions only when they solve a concrete authoring, migration, validation, projection, or runtime problem

Reference:

- `docs/concept/skill-graph/general-goal-system-and-migration.md`
- `docs/dev/skill-graph-minimal-schema-runtime-fallback-and-math-pilot.md`

### 2.4 Recursive learning units

**Documentation status, 19 November 2026.** The two Skill Graph compendia
describe a proposal for expert review of representative unit assessments.
The documentation revision is authorized. Adoption of the proposal as the
product contract and subject review of the Hessian E.1 example are pending.
The confirmed November contracts in §§2.3–2.4, 4 and 10.2 still govern
curriculum authoring, learner results, runtime work and QA. The Graph Definition
keeps the applicable recognition formulas in [§13.2](docs/concept/skill-graph/assessment-gated-completion.md#sec-transitive-demand)
and [§13.4](docs/concept/skill-graph/assessment-gated-completion.md#sec-global-effect),
and the applicable validity rules R1–R5 in [§13.3](docs/concept/skill-graph/assessment-gated-completion.md#sec-why-graph-not-enough).
“Binding target model” below refers to the confirmed November contracts,
including the 14–15 November ordering and stage-plan decisions; it does not
adopt the separate unit-assessment proposal of 19 November. The [discussion
paper](docs/concept/skill-graph/unit-assessment-discussion-2026-11-19.de.md)
sets out the changes that adoption would require.

**Learning units declared in a view, composition view 1.4 (built 30 November
2026, lane B of P1; contract `contracts/composition-view/v1.4/README.md`).** A
`structure` node of a view becomes a learning unit through one object,
`learningUnit: {promise, promiseEn, revision}`; the view root states
`learningUnitCoverage` (`"partial"` or `"complete"`). Label, parent unit (nearest
declared ancestor), order and `after` (the parent's `childOrder.after` projected onto
the declared siblings), own goals (atomic targets under the node and under no deeper
declared node) and the opening (the first child, when it is the unit's one own
orientation goal) are read from the view; a preparation counts on the unit's board
for cards and focus but is no own goal. Rules: connected, opening, one place, family
(one format per subject and Land once a view is 1.4; shared nodes agree).
**Readers:** `validate:composition-views` (CPV-012 to CPV-017), the unit validator
through one projection into the course model per view, merged pair of course
profiles and stored extension choice (`validate:learning-units`, R4 counts the
view's targets), the learner map, goal tree and `report:board-order` (declared
boards draw the Hasse diagram of `boardOrder.ts` and leave the report), the
backend's view loading (rules 1 to 4; rule 2 with the catalog's orientation goals)
and profile merge (a declared unit stays one unit with its id; regular wins over
an extension in the other profile only when the elective placement adds
nothing, else the family is refused), and its unit access
through `DeclaredCourseUnits` (focus = the section's focus ID, scope = the node
ID; the opening is the authored first child and wins over a material's).
**Refusals (Product Owner decision 2 of 30 November 2026):** the package builder
and consumers (subject ZIP, DPK compiler and validators, FWU-OWL, backend package
loader), the stage-plan materializer and the view editor refuse a 1.4 view or
either field, also under a relabelled header. The catalog gate against extensions
admits a 1.4 header with an empty `electionGroups`. No view under `curricula/`
declares units yet; before Mathematics declares units (P5) a lossless package
transport is due, because the required curriculum job compiles every Mathematics
view through package profile 1.3. The material-binding unit source stays until
the Hessian Physics files move to 1.4 (B5).

**Every section is a learning unit (Product Owner, 3 December 2026; see the
decision at the top).** In a view of any format, every `structure` node with
a regular target below it is a unit; the paragraph above holds for it with
"declared node" read as "section", and a `learningUnit` object only adds the
promise and revision. Own goals are the targets under the section and under
no deeper section; a target at the top level of a view lies outside every
unit, and a catalog cluster inside a section stays a grouping. Coverage is
computed for a view below format 1.4; a 1.4 view still states it as the
published schema requires, a stated `complete` stays a checked assurance and
a stated `partial` from the earlier model stays as stated. The opening is the
first child when it
is the unit's own orientation goal, or the one a learning material binds; a
unit without an opening is valid. Among the unit findings only a target under
two units is an error (level 1); an invalid `learningUnit` declaration and a
wrong or missing coverage statement of a 1.4 view fail as the unchanged
schema and checks require, and the Linear Algebra course keeps all its rules
hard. The board order, a unit without a task or above 8 goals, a task
outside every unit with goals, family differences and merged views that
disagree are level 2 findings; no opening, `LU-R1`, no English label, no
promise and `LU-R3` are level 3. Family findings compare only facts both
views carry, and only a Grundkurs and a Leistungskurs view of one Land and
duration are merged (a stored GK+LK view is no merge partner), the
Leistungskurs first as the backend does
(`CompositionViewService.matchCourseProfileScope`): a section the two views
place under different parents keeps the parent of the Leistungskurs, and the
difference is a level 2 family finding. In the backend the family check
reports the differences between the profiles of a merged pair. On merging,
the service takes the first profile's value for the unit facts where that is
defined (title, English label and `learningUnit` texts of a declared unit,
the order of two declared sibling units ordered against each other, the
parent of a section). Where a difference breaks a structure, format or
extension rule the service refuses the merged view as before the package (an
order conflict that involves an undeclared section, an implicit sibling
order beside an explicit one, other metadata or different extensions of a
declared unit, an elective placement with goals the regular one lacks,
different node kinds, mixed view formats). The family check may report such a
difference as level 2 too, so a finding alone is no clearance to merge; the
refusal keeps goals of an elective block from entering the base unasked. One
view that uses a structure node ID twice is a load error. The backend counts
a section as a
unit without checking the applicability of its goals against the view's
course profile and Land (18,976 units in the 387 views, the Cockpit
projection 17,645); only measurement reads that count, because guided entry,
unit progress and card scope keep reading declared units. The projection
is `projectViewLearningUnits` (`app/src/utils/compositionViewUnits.ts`); the
scripts read it through `app/scripts/lib/viewLearningUnits.ts`, and
`app/scripts/lib/viewUnitFindingsReport.ts` writes the report
`tmp/learning-unit-findings/findings.json` (schema version 3 since the
catalog units of 3 December 2026, below; with the task counts per
rule, the tasks that stay in a unit with goals but examine nothing
(`staysExaminingNothing`, no finding kind) and the sections the Cockpit does
not show (`removedSections`): `subjects`,
`views`, `oversizedUnits`, `configurations`, `findings` with the columns
`level`, `rule`, `unitId`, `goalId`, `code`, `merged`); only
`validate:learning-units` writes it, and `validate:composition-views` counts
and prints the findings. In the learner map the
identity of a board is chosen in this order: a plan-bound unit, a declared
view unit, the stage table (Mathematics and Physics), the Hessian calendar
records, a section a learning material binds (its board as before), then
every other section with a target (its board draws `boardOrder.ts`, or keeps
the tree's order on a cycle); an undeclared section around a single atomic
goal is presented by that goal. A view whose derived coverage is complete
qualifies for the map like a course that states it
(`completeViewUnitLandscapeIds` in `learnerUnitMapPreview.ts`); Mathematics
and Physics keep the map in every view. The shared fixture is
`contracts/composition-view/v1.4/examples/units` (a view in format 1.2
without any declaration, a unit without opening, a board with a cycle, a root
the runtime unwraps onto a canonical goal, two merged views whose units swap
their parents).

**Catalog clusters as units of a subject without a view (3 December 2026,
see the decision at the top).** Where the view lookup finds no view for a
Gymnasium subject the learner selected (`catalogUnitsApply`: framework
`canonical-gymnasium-*`, not the overview, no unit declared in the catalog;
`selectCatalogUnitLandscapeIds` with the selected subjects), the Cockpit's learner
projection applies `placeCatalogUnitsByRule` after the phase filter, which
keeps every placement of such a catalog (`normalizeLearnerProjectedEntries`
with the catalog landscapes, as `projectCatalogUnitsWithoutView` reads it
too), and before the Personal Curriculum, so that the lowest place wins before the
Personal Curriculum keeps the first of several places; then the task rule
runs. Each cluster of the one-place tree carries `compositionViewId`
`catalog-units:<landscapeId>`, `compositionAnchorNodeId` (its own goal ID) and
`compositionLabelEn` (its `titleEn`), the mark the runtime already sets on a
canonical goal that stands for an unwrapped root; `isCatalogUnitByRule` reads
it in the learner map (`learnerUnitMapPreview.ts`), in the tree's sibling
order (`treeSiblingOrder.ts`, catalog order for ties) and in the focus scope
(`buildCanonicalFocusScope`: a focus on such a unit reads the children the
learner's tree shows, not the canonical ones). `placeLearnerTreeUnits` runs
the tail of the learner's tree. `projectViewLearningUnits` never follows a
presentation folder (`personalCurriculumProjection.presentationOnly`). A
cluster that rule 2 leaves without children, or that arrives without one, is
not shown in the
Cockpit and stays addressable, like a cluster the task rule leaves without a
goal; `shownCatalogClustersAbove` joins both to the nearest shown cluster
above, which a focus on them displays (`useAppCore`, display only). The map
qualifies such a subject through `completeViewUnitLandscapeIds`; no subject
list grows. `validate:learning-units` reads each subject catalog as
delivered without a view (`projectCatalogUnitsWithoutView`, the whole
catalog as the superset of the backend's filters) and the findings report
has schema version 3 (with `staysExaminingNothing`): `catalogs` holds per
subject the counts of a view row,
`reachesFallback`, `scopes` (combinations of Land and stage with and without a
view of exactly that stage for the Land or all Länder, any course profile or
duration model), `secondPlaces` and
`emptiedClusters`; the configurations `catalog:<subject>` appear in
`configurations` and `findings`, never in the view rows. In the Physics
catalog without a view the map does not show the programme unit
`physics-constant-acceleration`, whose goals lie under two clusters (one map
finding, reached only without a stage or, in the upper stage and across both
stages, without a stored course).

**Guided unit entry, Product Owner decision of 22 November 2026.** Each
pedagogical unit with assessments of its own has one atomic orientation goal.
For new and revised cuts since 17 December 2026 only a course and a folder
with its own larger question have one (decided, not built, see the folder rule
at the top).
On entering the unit, show its place, an illustrated situation, a short topic
overview and its learning promise. Browsing changes no learner result. Guided
study starts with this goal. Content, exercises and flashcard practice follow
its personal completion or a valid, version-bound planning credit for that
orientation. A learner can speculate, ask a question or go straight to the
closing offer. The coach summarizes the outlook and records the binary result
only after the learner accepts that offer. On return, use existing evidence
and offer the next step. The green disc with a check records a personally
completed opening. An indirect credit has the gray ring with the check. A
preparation waiver grants neither.

Apply the rule to the unit actually entered. Guided descent from a parent
introduces the parent and then the child. Direct entry into a child introduces
the child with a short reference to the parent. Structural groupings give
location without an extra atomic goal. A deliberate direct assessment attempt
can start before orientation. Leaving before submission returns to the guided
path with its outstanding opening. In the E.1 unit assignment, A–D suffice.
The first implementation covers E.1 and its assessed child in Hessen G8/G9.

**Learner-facing hierarchy, 21 November 2026.** The target for a given learner
and scope is one containment hierarchy shared by the Cockpit tree and the
graphical learning map. The same unit has the same children and an atomic
goal opens under the same parent in both views. Prerequisite arrows, source
references and links to practice material do not create an additional owner.
A presentation group containing only a single atomic learning goal must not
create a navigable learning unit around it. Open the goal directly and retain
its context, direct actions and evidence. Keep declared programme stages,
source scope and independent unit promises, assessments and ordering intact.
Verify parity against actual displayed parent paths in the same scope as the
tree and map converge. The learner tree places visible prerequisites and authored unit steps before their successors, including within nested units. Independent siblings retain a stable order.

**Learner-facing goal marks for all subjects and scopes (Product Owner,
1 December 2026, on Fable's proposal).** Every learner-facing goal, unit and
section has one mark with two channels
([goal marks](docs/concept/skill-graph/goal-marks.md); one component
`app/src/components/GoalMark.tsx` with the pure `resolveMarkState` in
`app/src/components/goalKindMarks.ts`, used by the tree, the map with its rails
and search results, the goal card and the header counter). The glyph says the
kind and no state ever replaces it: `Target` for a subject goal, `Signpost`
for an opening, `ClipboardList` for an assessment, `GalleryVerticalEnd` for a
deck and `Layers3` for every grouping node. Declared learning units and
sections share that one glyph: after the conversion to units every goal lies
in a unit, and the few grouping nodes above the top units (a stage or a phase,
for example) use the same glyph. Colour and a small badge at the lower right
say the state: open is the ink colour without a badge; active is amber with a
filled paper plane; the learner's own successful evidence is green (one green,
`#059669` light and `#34d399` dark) with a filled disc and a check; a
documented credit, where assessed work on another goal counts for this one, is
gray with an open ring around the same check. When a goal is active and
already has evidence, the active badge wins and the accessible name carries
both. Units and sections have no result of their own: their badge is a pie of
the own (green) and credited (gray) share of their atomic goals, and the disc
or, as soon as one goal is credited, the ring when all have evidence; the
goal card counts a unit the same way. On 23 November 2026 the Product Owner
removed the minus sign. An atom with no individual evidence or reviewed credit
keeps its open or active mark, including when the current assignment can
finish without it. No mark is ever red (only successes are stored, so a goal
or unit has no state that red could show; red appears only apart from the
marks, see `docs/concept/skill-graph/goal-marks.md`), light colours have at least 3:1 on white, and "not yet reachable" is
not shown, never as a lock. **Product Owner, 1 December 2026: the focus region
by intensity (variant C).** The learning focus region (everything under the
chosen goal, unit or section) is shown by intensity alone, never by another
hue, uniformly in the tree, on the map's boxes, rails and search results and
on the goal card: outside, the glyph of every state is a pale neutral
(`--mark-dim`, `#76869c` light, `#718197` dark, at least 3:1) while the badge
keeps its shape and full state colour, and the title is regular gray
(`--focus-ink-outside`, `#5a697f` / `#91a0b5`, at least 4.5:1); inside, the
title is strong (`#0f172a` / `#f1f5f9`, weight 600), also for a passed goal.
Without a focus, and on an entry that contains the focus, everything stays as
without a focus. The sky line at the rows is gone; the sky dot stays at the
focus root and in the tree header. The goal card adds one line, "Im Lernfokus:
<Titel des Fokus>" or "Außerhalb des Lernfokus"; the map draws a box outside
with a neutral edge, and its selection spotlight stays a separate transient
fade. One region, computed in `LearnerView.tsx` over the tree's goals
(`app/src/utils/focusRegion.ts`), serves all surfaces; every goal entry
carries it in its accessible description, and the floors hold on hovered and
selected rows. Every mark has an accessible
name of kind and state ("Prüfung, noch offen", "Lerneinheit, 6 von 11 mit
Nachweis: …"). The learning map's board follows the dark mode. The meta line
names "Einstieg", "Prüfung" and "Lernkarten"; "Fachziel" and "Motivation" are
gone. An opening is recognized by `semanticKind: "orientation"` first. Tree,
map, counts and accessible labels report this consistently. Goal and unit
tiles offer ordinary navigation without practice buttons. A certified
section's completion stays a separate seal beside the unit title; the mark
counts only the goals. Display choices never write mastery. This replaces the
rule of 30 November 2026, under which only the open mark showed the kind and a
check or paper plane took its place.

**Hessian E.1 pilot decision, 20 November 2026.** For an explicitly selected
unit-qualification assignment, passing the four designated versions A–D ends
the required work for that assignment. An individually open goal remains
available voluntarily or due under a separate explicit assignment. A valid historical part receipt
counts towards its part after a scope change. If it lacks the planning-release
binding at grading, the cockpit and coach explain its missing planning
credit. A separate due assignment takes priority on a request to
continue. Once the unit assignment is complete and no such work is due, offer
a choice of individually open targets of the same unit for voluntary study.
The additional horizontal-throw examination remains available voluntarily and
has its own result. The local acceptance preview opts into the pilot. Its
separate runtime setting defaults to off. The Product Owner reserves the
pedagogical acceptance of E.1 and subsequent acceptance of the Hessian template.

**Section selections in atomic plans, 21 November 2026.** With the unit
assessment pilot enabled, a section selection contributes the goals required
by its applicable assessment policy. This applies when reading an existing
plan as well as creating a new one. An old E.1 section selection that captured
the voluntary horizontal-throw exam contributes 20 positions instead of 21
in the Sek II GK example since the E.1 cut described below (19 instead of 20
in the cross-stage view), and 23 instead of 24 (22 instead of 23) since the
three new openings of the E.1 children of 1 December 2026. An explicit selection of that exam still counts, including
in older plans that stored it only once across overlapping blocks. Stored
selections, assessment receipts and individual mastery are preserved. With
the pilot disabled, plans use their stored goal lists. Code that counts or
offers plan work reads the backend's effective plan
(`LearnerLearningPlanService.effectivePlanBlocks`), which applies this policy.
A plan that still
names an exam edition retired since then stays valid without that entry; see
the E.1 cut below.

**E.1 cut, 23 and 24 November 2026.** The Product Owner accepted a cut of the
Hessian section E.1 into four child structures in learning order:
"Gleichförmige Bewegung", "Freier Fall schwerer Kugeln", "Kugel und Feder,
Luft und Vakuum" and "Zwei Bewegungen zugleich". Only "Freier Fall schwerer
Kugeln" is a declared unit of the catalog. Since the integration of the pilot
E.1 to E.3 (1 December 2026, record
`curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-e3-units-20261201-v1/`)
every child of E.1, E.2, its six children and E.3 has its own opening, bound
like the free fall by a learning material of `curricula/unit-learning-materials.json`
(eleven new openings, thirteen with E.1 and the free fall). Thirteen closing
tasks of E.2 and E.3 are declared in `app/scripts/applyLearningUnitAssessments.mjs`
and enter the catalog and their units only when released after review. N1 to N3
of the E.1 children wait for the E.1 section assessment policy. Since the decision of 30 November 2026
such units are declared in the Hessian view, not in the canonical catalog
(lifted as the target on 13 December 2026: units are cut once in the
canonical catalog with core and extensions, and a Land is a projection of it;
decided, not built, see the decision at the top);
composition view 1.4 carries that declaration, and no Hessian view uses it
yet: its rule 4 refuses the Hessian Grundkurs and Leistungskurs pairs, whose
stage wrappers differ by the profile token, and the force goal of the fourth
E.2 child, which the Sek I excerpts place in Jahrgangsstufe 8. Reference
frames and the velocity vector of the horizontal throw belong to E.3. Road
traffic follows friction in E.2 and has no canonical friction prerequisite,
because Bavaria assesses it kinematically in Jahrgangsstufe 10. The cut split
four atomic goals out of existing ones: the t-v diagram with displacement as
area, the time-position and time-velocity laws, the fall of light and heavy
bodies, and the velocity vector of the throw.

Parts A–D remain the four required parts of the E.1 assignment. Since the
pilot integration of 1 December 2026 part A stands at the end of "Freier Fall
schwerer Kugeln" beside part D, because it also asks for reading limits and
deviations of that child; its bytes and its requires are unchanged. The voluntary
additions are the horizontal-throw exam and the own task with two free-fall
series. The horizontal-throw exam is offered in a revised edition since
24 November 2026: its task 6 and grading now evidence the model-limits goal.
Its first pass mark of 35.5 of 36 points falls under the pass-mark decision
below and is being replaced. The earlier edition could be passed
with task 6 left empty, so the revised edition has its own assessment id
(`bcc56921-7107-5f5f-b721-3d5e0d7e1cd9`). Passes of the earlier edition stay
with the earlier id (`6ea3fb3c-abdc-568f-ab13-97c36dc274e4`) in the historical
container and never count for the revised edition, as the Graph Definition
requires for a new recognition claim.

**Stored plans and retired goals, Product Owner decision of 24 November 2026.**
A stored plan that still names a retired goal stays valid, as long as the
rest of it still works. This covers the earlier horizontal-throw edition, the
multiphase exam and every other atomic goal that the catalog retains only as
history (`extendedData.applicabilityProjection = "excluded"`, offered in no
learner-facing view). The backend reads the plan without the retired entry:
a section selection continues with its other goals, and a block that names
nothing else is not shown. The stored blocks, the receipts and the mastery
are kept unchanged, and nothing is pointed at another edition. A plan of
which nothing else is left is outdated as before. A new or edited plan cannot
select a retired goal. Unit assignments keep their own edition binding. Goals
that leave the learner's scope are read away in the same way, also when the
learner changed the Personal Curriculum (Product Owner decision of 7 December
2026 below). A stored active goal that is no longer visible to the
learner counts as no active goal in the coach context (25 November 2026): the
coach offers the frontier and describes the focused unit as usual, and the
stored id stays until the learner chooses the next goal.

**Tasks outside the learner's course, 5 December 2026.** The tasks that the
course rule takes out of a learner's Personal Curriculum, and the goals that
left the learning basis with them (`LearnerService.courseExcludedGoalIds`),
join the retired goals of stored plans (`retiredGoalIds`): a stored plan
reads without them and stays valid while the rest carries, and a plan of
which nothing is left is unevaluable (outdated, ordinary learning open). The
stored blocks are not rewritten. Unlike a retired goal, a backup import does
not apply the rule at all: it checks and stores the plan as the backup held it
(`LearnerService.withoutCourseRuleOfTasks`, part of the projection key), and
the plan's fingerprint records that reading; so a block of only dropped tasks
neither fails nor outdates it, and a change of course brings the entries back
without a migration. See the decision at the top.

**Goals that left the learner's scope, and the order of a stored plan,
Product Owner decision of 7 December 2026, with the corrections of the review
of the same day.** A stored plan reads without every atomic goal it captured
that lies outside the learner's current learning scope of the plan's subject
but inside the widest learning scope of the learner's Land and stage
(`LearnerService.goalsOutsideLearningScope`, part of `retiredGoalIds`),
whatever the cause: the course rule of tasks or the learner's own change of
course or extensions. The widest scope is read from the same projection with
a copy of the Personal Curriculum in which every subject with a stored course
takes both courses (`GK+LK`) and every subject whose view offers extensions
takes all of them (`extensionSelection: "maximum"`); Land, stage and duration
stay as stored (`widestLearningScopeConfig`). A subject of the upper stage
without a stored course reads its catalog of the Land and stage, which already
holds every course and offers no extensions, so it is its own widest scope
and nothing is read away for it. A goal outside the widest scope is not read
away: a change of Land or stage outdates a plan that holds a goal of the
former Land or stage, as before. Limit: a catalog correction that takes a
goal out of every course of the Land and stage outdates the plan as before
too. The plan stays valid while the rest carries, and a plan of which nothing
is left is outdated. A block is not read only when none of its goals is left
and none of its foci still names something, either because no focus is left
or because none of the remaining sections resolves for the learner
(`LearnerService.learningPlanFocusResolves`); a block whose section still
resolves keeps it, and a block with goals left keeps them. A goal the catalog
does not know still outdates the plan, the plan of a deselected subject stays
history, and a new or edited plan cannot select such a goal. Every path reads
a stored plan alike (`LearnerLearningPlanService.runtimePlanBlocks`): plan
view, continuation, handoff, activation, exam scope, compatibility, order
check, fingerprint, progress and backup import first read a section of a view
the learner no longer has as the same section of the current view
(`withCurrentSectionFoci`) and then read the goals away; the export and the
stored blocks, receipts, results and fingerprints are not rewritten. An edit
checks the goals a block captured against the plan as it reads, so a plan
that reads valid saves unchanged. A backup import stores the plan as the
backup held it, so a goal that comes back into the scope is read again; a
plan that is not evaluable only because all its goals are read away is kept
as held under the learner's curriculum, not marked as an outdated restore,
and reads again once its goals are back.
The order of a stored plan is checked when it is saved, not when it is read: a
plan whose order a later prerequisite of the catalog contradicts stays valid
(`LearnerService.isLearningPlanCompatible` asks only that its due dates can be
computed), and every path that offers one of its goals still asks the
learner's frontier, so the prerequisite comes first. An edit is repaired where
the server can, as before (a goal moves only within its block, in a paused
block as in an active one). The order is read twice
(`learningPlanOrderConflictsInBothReadings`): as the plan is, and with every
paused block active, because a pause changes the due dates of the other
blocks. A conflict the stored plan has in either reading, read as the plan
view shows it (the section assessment policy of E.1 included), refuses
nothing; a conflict of the edited plan that the stored plan has in neither
reading is refused (`LearnerService.storedLearningPlanOrderConflicts`,
`LearningPlanPrerequisiteScheduleConflictException`), and a new plan keeps
none. So a pause can neither hide nor carry in a new conflict. The plan's
fingerprint follows the same rule. A backup import stores the plan as the
backup held it, neither repaired nor outdated for its order. As far as the
order is concerned, only a schedule whose due dates cannot be computed
outdates a plan, when it is read and when it is restored; the other reasons
above still do. A failure of the server stays one: the fingerprint and the
progress pass a 5xx on and never read it as a changed curriculum.

**Existing plans after a regrouping, 25 November 2026.** The same decision
covers goals that a regrouping of the curriculum moves to another section (the
E.1 cut moved road traffic to E.2 and reference frames to E.3). A plan that
existed before keeps the goals it captured, as long as each is still a goal of
the subject in the learner's scope: when the plan is read, when a backup of it
is restored and when it is edited. A kept goal stays only in a block that
names the same sections as the block it was captured in. Which of several
sections a goal came from is not stored, so a block with one section more or
one less is a new selection, and a block whose foci are all single goals never
keeps another goal. A newly selected goal must satisfy the ordinary rule, it
lies under a section of its block. A kept goal remains planned work, not only
a counted entry: the backend offers it at its scheduled place under the goal's
own focus, with the usual frontier and unit-opening checks, in the plan view,
in automatic and explicit continuation and in the handoff after a passed goal,
before any other goal of the subject. The handoff of an ordinary plan judges
every goal under the focus it will run under, as plan continuation does; the
frontier of all plan goals taken together can hide a due goal behind one that
is scheduled later. It then stores what plan continuation would store for that
goal and focus: a unit opening the stored focus requires comes first, and the
goal is kept for the return. A plan with an exam decides under the exam's
scope. Its activation keeps a goal in progress exactly if the write under that
scope accepts it, directly or behind its required opening; otherwise the
exam's next goal is chosen. The focus a goal will run under is the one the
transition stores for it (`runtimeFocusGoalId`): the section in a block with
one section, the goal itself in a block with several sections or after a
regrouping. Every selection judges a due goal under exactly that focus (plan
view, continuation, handoff, keeping a goal in progress at activation); judged
under all sections of its block, the announced step differed from the stored
one, or nothing started (issue #197, 26 November 2026). The goal itself as
focus is an explicit individual choice: the teaching order of a unit does not
defer it, and the opening of the outer unit comes before the opening of its
own unit. A section as focus would let `deferredUnitStudyGoals` hide a planned
goal behind earlier steps of the unit; do not store it for a block with
several sections without resolving that. Two things stay tied to the block
and not to the single goal, found by the independent review: a goal in
progress is kept at activation also behind its required opening (the response
names the opening, the goal stays focus and return goal, even when another
plan goal is due earlier), and the study recommendations of a unit are read
in the context of the block's sections, because the frontier of a single goal
does not hold an independent preparation. Open: whether a block with several
sections counts as direct entry into the child unit (then only the child's
opening) is a product decision; and the Cockpit's `continuePlan` stores more
focus entries than it reports when an opening is required. A backup
whose plan names a retired goal next to other goals is restored as the plan
applies today, without that entry; before, such a backup could not be
restored. Still outdated: a plan whose section no longer resolves in the
learner's views, and a plan of which nothing is left.

**A stored section of a former view, 2 December 2026.** A plan block names a
section by the ID of its view (`composition:<viewId>:structure:<nodeId>`). A
view that gets a new ID therefore made every plan naming one of its sections
outdated although the section still exists: the Hessian Physics views were
split by duration model on 17 November 2026 (pull request #160), and a Physics
plan stored before that day, which named the upper-stage section of the view
without a duration model, stopped resolving. The backend now reads such a reference as the
section with the same node ID in the learner's current view of the plan's
subject (`LearnerService.withCurrentSectionFoci`, called where stored blocks
are read and where a request arrives, next to the translation of unit IDs).
It applies only when the named view is none of the learner's views, belongs to
the plan's subject, and exactly one current view of that subject holds a
structure with that node ID. Nothing is written when a plan is read; the next
save stores the current ID. A node ID that no current view holds stays as it
is and the plan outdated. Consequence for view work: a view may get a new ID
without a migration of stored plans as long as its node IDs stay; renaming a
node that plans can name still needs one. The plan then also counts as a
current stored plan again, so a shared activation must include it.

The Cockpit side of the same report: on a device without a draft the shared
activation sends a stored plan back unchanged, also an outdated one. When the
server refuses that batch (a definite 4xx, not a timeout or server fault), the
Cockpit tries the planning once without the outdated stored plans, which may
stay out of a batch, and names the subject that stays unchanged; it remembers
the refusal for that stored revision. Before, the refusal was shown as "the
state could not be checked" and blocked every subject. The plan editor shows
the plan stored for the learner where the device holds no draft sections, and
changing it starts from that plan (`teacherCoursePlanFromStoredLearnerPlan`):
the draft's planning basis is today's scope with the goals the stored plan
holds counted as open, so an unchanged takeover compares as the active plan.
Where its sections hold other goals today (the curriculum grew since the plan
was applied) the comparison reports `projected-goals-changed`, and the panel
says in words that applying brings the learner's plan to that state. A stored
plan with a unit assignment, or with a topic the current curriculum does not
hold, is shown but not taken over.

**Removing a subject plan, 2 December 2026.** The Product Owner had removed
the sections of two plans in the editor and the plans stayed with the learner.
Until then a stored subject plan could only be replaced: an activation refuses
a plan without blocks, so a draft whose sections were all removed changed
nothing for the learner, and the stored plan was sent back unchanged with
every later activation. `DELETE
/api/ui/learners/{id}/learning-plans/by-landscape?landscapeId=…&expectedRevision=…`
(`LearnerLearningPlanService.removePlan`) removes the plan of one subject and
nothing else: the other plans, the focus, the goal in progress, plan-guided
learning and every learning result stay as they are. The revision must be the
one the caller saw (409 otherwise) and a subject without a plan answers 404.
Removing always works (Product Owner, 2 December 2026): a plan that no longer
fits the curriculum is removed like any other, and a unit assignment the plan
holds goes with it, while passed parts stay as learning results; the editor
names the assignment in its confirmation. In the plan editor the plan the learner has is shown whenever the draft of the
device holds no section, also after the last section was removed, and "Bei
… entfernen" removes it after one confirmation.

**Section selection of a subject plan, 26 November 2026 (issue #216).** A
learning plan belongs to one subject. A section of that subject's view can
hold the learning place of a goal of another subject: a Mathematics
preparation in a Physics topic, or the "Notwendige Grundlagen" of a phase. Two
rules follow. First, the complete selection of a section is the counted goals
of the plan's subject under it; a goal of another subject there belongs to the
plan of its own subject and is left out. Since 29 December 2026 the goals of a
whole block that the course shares with another subject count as goals of the
plan's subject (`TeachingSubjects`); the rule stays for single preparations.
Before, one such goal refused the
whole section (HTTP 400), with and without Mathematics in the Personal
Curriculum. Measured on `main` over the 80 Physics views a learner scope
resolves to: 808 of 3,955 sections could not be selected, among them the
subject root in every view, every stage and phase, and in Hesse
"Einführungsphase: Mechanik", E.5, Q1 and Q2 (E.6 and Q4 in two of the four
course views each); 650 of them can be selected now, no section is newly
refused and no selection that worked before changes. Still refused, and
rightly: a focus that is not a section of the plan's subject as soon as it
holds a goal of another subject (a Physics section in a Mathematics plan), a
goal of another subject submitted in a block, and a section that holds no goal
of the subject for the learner (143 foundation areas, 133 of them with
Mathematics only, and 15 sections with goals of another course or Land only).
Second, a section of a subject's view asks for that subject, also when a goal
of another subject lies under it: the plans and the exam of a subject bind
what asks for that subject. Before, the subjects of a focus were derived from
every goal under it, so the exam of a Mathematics plan bound a Physics plan
or focus on such a section and hid its Physics goals; the independent review
found this, and it became reachable for plans with the first rule. Third, the
goal of the other subject under the section, and a required opening of that
subject, stay bound by the plans of their own subject, for the offer and for
the write that starts them: during a Mathematics exam a Mathematics
preparation outside the exam is neither offered under the Physics section nor
started from it. The exam that counts is the one going on in that subject
once the focus of the frontier is the stored one, as the write under it sees
it: that focus is the exam binding, never the goal asked about and, for a
continuation that stores a new focus, never the old stored one. An opening is
admitted by the rule for openings. The first rule sits in
`LearnerService.validateLearningPlanFocus`, which every reader of a plan's
sections uses, the second in `requestedLearningPlanSubjects`, used by the
scope of followed plans and by the subject a stored focus binds manual choices
to, the third in `foreignSubjectPlanScopes`, applied by both frontier
computations, which the write reads; it evaluates the other subject's plans
once per subject (`followedPlanScope`). A section without a goal of its own
subject asks for the subjects it holds, as before. Subject ids are compared
exactly. Consequences to know: a stored plan with such a section,
outdated since the learning places entered the views, is evaluated again, and
a stored milestone that names such a section as its topic binds its exam like
any other section topic. Not changed: the plan selection of the trainer view
does not offer a foundation area that holds preparations only. Three things
existed before and are open (issue #212): confirming a unit opening replaces
the section by the goals of the learning path, and for goals of two subjects
the older rule of a focus across subjects applies, under which a paused plan
of the other subject does not bind them; and the choices in chat and the
explicit request for a subject judge a goal of another subject as its own
focus, so that a later exam of exactly that goal is selected by asking for it
(with this package also reachable through the choices without a named subject
under such a section). Closed with this package, at the root in the rule of
issue #205: a plan whose learning is all paused narrows learning to nothing,
so it must be a plan that can be evaluated; a paused plan that is outdated
leaves ordinary learning open instead of closing its subject (§10.2). Record:
`contracts/stage-plan-review-evidence/2026-11-26/issue-216-section-selection/`.

**Backup with a plan that cannot be read, Product Owner decision of
25 November 2026.** A backup restores the learning results also when a plan
it holds cannot be read against the curriculum today: a section or exam topic
of it no longer resolves, it names a goal the learner's scope does not know,
nothing of it is left, or the catalog no longer has its landscape. Before, one such plan
refused the whole backup. A plan of a subject the learner no longer chooses is
not such a plan: it restores as before and is history until the subject is
chosen again. The plan is taken over as the backup held it and stored as
outdated: its stored curriculum is the fixed marker
`LearnerLearningPlan.RESTORED_OUTDATED_CURRICULUM_ID` instead of a curriculum
id, because the backup does not carry the curriculum the plan was captured
for. Every reader of plans compares the stored curriculum with the learner's
chosen one, so the plan is outdated for all of them and behaves like every
outdated plan: it supplies no next step, obligation, credit or continuation,
and a readable plan next to it is restored as usual. Saving the plan anew
makes it an ordinary plan of today's curriculum. A backup of the outdated plan
holds the same blocks. A plan that is not well formed (missing ids, unknown
kinds, missing dates, exceeded limits) still refuses the backup, and so does a
server error while the plan is read. The form check does not ask whether a
save would accept the plan today: the archived values are kept, not their
normalized form, and a plan whose only block is an exam day is kept too. The
plan of a landscape the catalog no longer has stays in storage and in later
backups; the plan list does not show it, because no plan can be saved for
that landscape. The boundary of failures: a client error while the plan is
read against the curriculum (subject, goals, sections, exam topics, due dates
that cannot be computed) is an outdated reference. A plan that cannot be
evaluated only because all its goals have left the learner's scope within the
widest scope of the Land and stage is none: it is kept as held under the
learner's curriculum and reads again once its goals are back (7 December
2026). A server error is passed on
and refuses the backup. Kept as outdated as well, because the results come first, are a plan
that was read and then fails with a client error, and a plan that fails with
an `IllegalStateException` or `IllegalArgumentException`; the backend logs
these as unexpected failures with their cause, not as outdated references.

**Outdated plan with an exam day, 25 November 2026.** The readers of stored
plans catch the client error of `LearnerService.resolveLearningPlanGoalIds`
when an exam topic no longer resolves, and treat the plan as outdated. A
learner reaches this state by changing the course of a subject (the sections
of the Leistungskurs view have other ids than those of the Grundkurs view), or
by restoring such a plan. The caught error had still marked the readers'
transaction for rollback: for a learner following plans the plan list of the
Cockpit, the plan status, plan continuation and the coach context ended in a
server error. The method now declares `noRollbackFor` for the client error; it
only reads, and a caller that lets the error pass still rolls back. Rule for
new code: a transactional read method whose client error a caller handles must
not mark that caller's transaction, either by `noRollbackFor` or by returning
the outcome instead of throwing. Issue #205 was closed on 26 November 2026: a
plan that cannot be evaluated defines no exam scope, so ordinary learning stays
open also with an active exam day (§10.2).

**Goal in progress after a regrouping, 25 November 2026.** The same holds for
the goal a learner is working on. When a regrouping moves an ordinary goal in
progress out of the section the learner focuses, the learner keeps their
place: as long as the goal is a target of the Personal Curriculum in a subject
of the focus, the backend keeps it for teaching and completion (frontier,
required unit opening, the coach's unit context, and the state check that
would otherwise clear it). The focus the learner chose stays what they chose:
the focus list of the Cockpit, the stored focus, navigation options,
completion offers and the backup do not gain the goal, and nothing is written.
A focus written by the learner, also the same focus written again, still ends
work on a goal outside it, and a new ordinary goal can only be started inside
the focus. The rule reads the present state of goal and focus; it keeps no
record of why the goal lies outside. Exams and card decks are
not kept this way: an exam outside the focus is governed by its
direct-assessment binding or the explicit choice of its offer. A learner who
follows plans is governed by the scope of the plans.

On 24 November the Product Owner approved the return of the
multiphase exam to E.1. Two independent review rounds then found that its
edition evidences no whole goal, so it is retired in the historical container
without a successor and without any transfer of results. Its voluntary
Leistungskurs place after the fourth child is reserved for an edition that
independent review accepts, under a new assessment id. The planning release
reviewed on 24 November credits only the accelerated-motion goal from part D.

Three findings of that review are deferred to a follow-up package on
preparation chains: the Hamburg routes to the motion-law goal and the Saxon
rows on energy conservation and radial force are supported by the official
text, but the canonical preparation of these goals is stronger than what the
lower stage of the Land supplies. Until that package right-sizes the chains,
these goals are not activated as lower-stage targets there.

**Mixed E.1 exam retired, 25 November 2026.** The exam "Bewegungsanalyse und
freier Fall" (`a9562b05-c54d-5635-9244-3f7dd24a8642`) is retired for all
Länder. The Product Owner had asked on 24 November why it showed as a single
exam on the E.1 board, and whether it was needed and fitted its context. It
listed the free-fall experiment, road traffic and spreadsheet modelling as
covered, but asked for no experiment and no spreadsheet, and any one of its
four steps could be left out at the pass mark of 15 of 25 points. It keeps its
identity, task and rubric in the historical container; no view offers it, and
stored plans and passes follow the decision of 24 November above. The E.1
parent material names no closing exam. Its parts A–D remain: as the unit
assignment where the pilot is enabled, as ordinary exams of the child units
otherwise. The child unit "Freier Fall schwerer Kugeln" keeps its own closing
exam. The
free-fall experiment has a dedicated exam in Hesse and Saxony only, as before.
Four sister exams of the same build keep their places until the unit reviews
of E.2 to E.4 have given their goals own checks ("Kreisbewegung,
Gravitation und Gasmodell", "Thermodynamik und Rotationssystem",
"Kontextaufgaben zu Sport, Verkehr und Sicherheit lösen", "Mehrschrittige
Bewegungsmodelle mit Reibung und Chaos analysieren"). Record:
`curricula/DE/Gymnasium/quality/assessment-review/physik/e1-mixed-exam-retirement-20261125-v1/`.

**E.2 cut, 24 and 25 November 2026.** The Product Owner accepted a cut of the
Hessian section E.2 into six child structures in learning order: "Trägheit:
Was ohne Kraft geschieht", "Kraft, Masse und Beschleunigung", "Kraft und
Gegenkraft", "Mehrere Kräfte zugleich: schiefe Ebene, Reibung, Bremsen",
"Energie bleibt erhalten" and "Impuls und Stöße" (three axioms, one interplay
of forces, two conservation laws). They are view structures of the eight
Hessian views until they have opening goals and coverage reviews. Their order
is the actual demand between their goals. The three gravitation goals moved
to E.5, together with the Leistungskurs energy goal that needs the potential.
Explicit learning places of prerequisite-only goals follow that demand: in the
four Leistungskurs views six Mathematics preparations (vectors in space, scalar
product, chain rule) moved from the common preparation area of the
Einführungsphase to E.5, where alone they are needed in that phase.
The Leistungskurs momentum goal and the collisions in the centre-of-mass frame
stay at the end of "Impuls und Stöße": the first because the E.5
Leistungskurs exam requires it in the Einführungsphase, the second until the
mixed E.2 exams that require it have successors. The move of both
Leistungskurs deepenings to the Qualifikationsphase, part of the accepted cut,
therefore waits for the E.5 review. The four mixed E.2 exams stay at E.2 level
until each child has its own closing check. New goals (force decomposition on
the incline, force balance, friction from the normal force, momentum of two
bodies) and the narrower text of Newton's second axiom follow in a second step
with their reviews. For that step the Product Owner decided on 25 November
2026: in Hesse the incline with trigonometry and the friction coefficient with
its sticking limit are a deepening of "Mehrere Kräfte zugleich" outside the
mandatory scope, with their own check, because no Hessian official text
carries them (decided as a voluntary deepening; since the decision of
27 November 2026 to be offered as an elective extension); the mandatory
closing check of that child uses the balance of forces on a line (drive,
friction, braking). Record:
`curricula/DE/Gymnasium/quality/learning-units/physics-he-e2-child-structures-2026-11-25/`.

**E.2, second step, part 1: momentum and Newton's second axiom, 25 November
2026.** The cluster Impuls has three new goals: individual and total momentum
of two bodies on a line (`53afbda1`), the mean resultant force from a change
of momentum (`ecbaa101`) and, for the Leistungskurs, the instantaneous
resultant force as the slope in a momentum-time diagram (`059c1adc`, requires
the Mathematics goal `b1dcc191`). Conservation of momentum `839ecc8f` requires
the first, and the Leistungskurs derivation `f524f05c` requires the third.
Newton's second axiom `a94cfe1c` now states F = m·a for constant mass in an
inertial frame; the rate form of momentum lies with the new goals. The text of
`839ecc8f` names its conditions exactly: the same bodies in an inertial frame
before and after an interaction, with zero net external impulse over the time
considered. A goal is a target only where the official text of the Land
carries the performance (total momentum in 48 of the 90 Physics views, mean
force in five, instantaneous force in the two Saxon Leistungskurs views);
elsewhere it is a preparation with its own learning place. Saxony and
Saxony-Anhalt place the Leistungskurs derivation after the Mathematics goal.
A lower-stage target needs a closing route to a task of its scope (CQR-104),
so two short tasks of SkillPilot's own close the routes that no existing task
could: total momentum for Hamburg and Thuringia (`d8fc6295`, 10 of 12 points)
and mean force for Baden-Württemberg (`b50e9903`, 8 of 10). They lie directly
under the Physics root with the tag `SekI`; membership in the lower-stage
exercise cluster would require nine national offers that no source carries.
Lesson for every new lower-stage target: plan its closing route with the
goal, and raise the pinned count of curricular goals in
`app/scripts/applyLearningUnitAssessments.mjs`. Open: the place of the impulse
goal `e790de73` in Bavarian grade 8, which pulls conservation of momentum
there although the official text names it in grade 10. Whether `839ecc8f`
needs `5f289cdc` was answered in part 2. Record:
`curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/`.

**E.2, second step, part 2: deriving the kinetic energy, 26 November 2026.**
The cluster Energie has a new goal: derive the formula of the kinetic energy
from the work of a constant resultant force on a body that starts from rest,
justify the factor ½ by the triangle area in the time-velocity diagram and
explain the dependence on the square of the speed (`2d3f849e`; requires work
as a change of energy `c1c71daa`, the laws of motion `262f807a` and the
Mathematics goal `2c4830e6`). It is a target in exactly 14 of the 90 Physics
views, where the official text asks for the derivation: the eight Hessian
views, four Saarland views and the two Saxon Leistungskurs views. Elsewhere it
has no place, not even as a preparation. Its own task `e0085acf` (four parts
of three points, passed from 10 of 12) lies in "Übungen E-Phase"; it is an
ordinary assessment and closes no child structure. The goal for using the
formula, `7eeff2de`, is unchanged. An independent node review led to three
corrected prerequisites: potential energy `6affc2ea` requires the qualitative
distinction of mechanical energy forms `722857cf` and the Mathematics goal
`a6469c01` instead of kinetic energy; the three goals that use kinetic energy
(`e359f8bb`, `78cf6eff` and the trolley task `0cf2a5b0`) require `7eeff2de`
directly; and conservation of momentum `839ecc8f` no longer requires the
application of Newton's second axiom `5f289cdc`. The frozen transfers of the
three goals that gained `7eeff2de` end with the change of those goals; current
strict reviews replace them. In Hesse the official row "kinetische Energie (grafische
Herleitung der Formel)" now maps to the new goal, and the row on the
conservation of kinetic and potential energy remains the witness of
`7eeff2de`; whether the first row should name both goals is a question for the
Hessian pass of the source programme. Noted and not changed: the near-Earth
potential energy as a direct prerequisite of the Leistungskurs proof, the
legibility of the older Leistungskurs image, and the older trolley task
(German only, 10 of 16 points). Record:
`curricula/DE/Gymnasium/quality/learning-units/physics-e2-energy-derivation-20261126-v1/`.

**E.2, second step, part 3: forces on one body, 26 November 2026.** Two new
goals with a task each. "Kräfte auf einer Linie bilanzieren" (`6ba20688`):
for a chosen body the learner fixes a positive direction, adds its external
forces along one line with their signs, gives the resultant with its
direction and explains why a zero sum fits rest as well as uniform motion on
a straight line; it requires the qualitative goal on forces and inertia
`5ea765ac`, the arrow goal `b77a7e93` and the Mathematics goal `4b67bed9`
(adding integers). "Die Gewichtskraft am Hang zeichnerisch zerlegen"
(`77b44d13`): the learner constructs the components of the weight parallel
and perpendicular to the plane to scale, reads them and checks that their
vector sum gives the weight again; it requires the graphical composition of
forces `41d35667` and mass versus weight `9c328f68`. The tasks are `d513289a`
(four parts of five points, passed from 17 of 20) and `4af06e7e` (four parts
of four points, passed from 13.5 of 16; its image gives the weight arrow and
the force scale and no angle). Roles follow the rule that a goal is a target
only where the Land's official text carries the performance. The force
balance and its task are a target in 61 of the 90 Physics views (13 Länder).
In 20 further views the force balance is a preparation with its own learning
place and without its task, because a goal of that view needs it, mostly the
friction model `30ddb2d7`: the Hamburg and Rhineland-Palatinate course views,
the four national course views and the pure upper-stage views of Brandenburg,
Berlin, Bavaria and Lower Saxony. Nine views do not contain it: the five of
Baden-Württemberg and four lower-stage views without a user. The graphical
resolution and its task are a target in 18 views (Bavaria, Bremen,
Mecklenburg-Vorpommern, Saxony-Anhalt and the Saxon Leistungskurs) and absent
elsewhere, also in Hesse. In the eight Hessian views with E.2 the force
balance and its task lie in "Mehrere Kräfte zugleich"; the task is the
mandatory closing check of that child which the decision of 25 November
asked for. A view that spans both stages has one place per goal: in 18 such
views the upper stage carries it and the second, lower-stage place is not
set. The friction model `30ddb2d7` and the foundation task `be6d4895` now
require the force balance. Two goal texts are narrower: `5f289cdc` applies
ΣF = m·a "for a given resultant or a given acceleration", and the curve goal
`e2da5eec` compares the required static friction mv²/r with a stated
available maximum, so that it needs no friction coefficient. Held back as
reviewed candidates outside the catalog until the elective extensions of the
personalization exist (decision of 27 November 2026): the
weight components with sine and cosine, sticking and sliding with the normal
force, their two tasks and the Hessian deepening check; the mixed Grundkurs
exam `22561c66` stays a regular task beside the new one until then. In the
Saxon Leistungskurs the resolution is bound as a partial mapping to a row of
the registered 2019 plan; the 2026 edition says the same and has no
registered source identity yet (source programme). Stored plans: a complete
Hessian E.2 plan saved before this package keeps its selection, bytes and
revision, and a fresh selection of the section contains both new entries
(`ClaudeV1CompletionRouteIntegrationTest`). The pinned number of curricular
Physics goals is 497, and the backend test that pins the lower-stage seeds
per Land follows (four more in Bavaria, Mecklenburg-Vorpommern and
Saxony-Anhalt, two more in Hesse, Saarland, Saxony and Thuringia). Lesson of
the takeover: a task, its solution and the cards of its goal are read against
`knowledge-context --full` of the task before they are sealed. The first
hand-over asked for the acceleration and named Newton's second axiom in the
force-balance task, called the weight "a property of the body" against the
goal that distinguishes mass and weight, and used the sum sign on a card;
blind marking checks that a rubric scores consistently, not that a task stays
inside what the learner has secured. The dossier now holds a table of every
technical term the learner reads in the two tasks and cards, with the goal
that secures it. Record:
`curricula/DE/Gymnasium/quality/learning-units/physics-e2-forces-20261126-w1/`.

**Q1 to Q4 cuts of Hessian Physics, 4 December 2026 (decided by Claude
under the Product Owner's standing approval and reported to him; built by
Codex).** The Qualifikationsphase is cut like E.1 and E.2, half-year by
half-year. In the eight Hessian views that hold the upper stage:

- Q1 "Elektrisches Feld" has four children in learning order: "Ladung und
  Stromstärke", "Coulomb-Gesetz, Feldstärke und Feldlinien", "Potenzial und
  Kondensator" (with the two parts "Spannung, Potenzial und Plattenkondensator"
  and "Kondensator als Energiespeicher") and "Geladene Teilchen im elektrischen
  Feld". "Magnetisches Feld" has three: "Magnetfeld und Flussdichte",
  "Lorentzkraft und Teilchenbahnen" and "Magnete, Dipole und technische
  Anwendungen".
- Q2 "Schwingungen" has two children: "Harmonische Schwingungen" and "Gedämpfte
  und erzwungene Schwingungen". "Induktion" has three: "Induktion",
  "Selbstinduktion und elektromagnetischer Schwingkreis" and "Wechselstrom und
  Maxwell-Überblick". "Mechanische Wellen" has three: "Harmonische Wellen",
  "Wellenphänomene, Überlagerung und stehende Wellen" and "Anwendungen der
  Wellenlehre".
- Q3 "Elektromagnetische Wellen" has three children: "Licht als
  elektromagnetische Welle", "Interferenz und Beugung von Licht" and
  "Vertiefungen zur Optik". "Welle-Teilchen-Dualismus" stays one section.
  "Atomvorstellungen" has two: "Bohr'sches Atommodell und Energieniveaus" and
  "Spektren und Röntgenstrahlung".
- Q4 "Quantenobjekte" has four children: "Quantenobjekte am Doppelspalt:
  Zufall, Interferenz, Komplementarität", "Atommodell im Potenzialtopf",
  "Unbestimmtheit und Messung" and "Quantenphysikalisches Weltbild".
  "Kernphysik" has two: "Radioaktive Strahlung und Zerfallsgesetze" and
  "Bindungsenergie, Kernreaktionen und Kernmodelle". "Spezielle
  Relativitätstheorie" has two under the same section IDs in both courses:
  "Postulate, Zeitdilatation und Längenkontraktion" and "Lorentztransformation,
  Masse und Energie", whose four goals carry only the Leistungskurs tag, so
  the Grundkurs shows the first child alone. "Astrophysik" has seven: "Unser
  Sonnensystem", "Kosmologie", "Sonne und Sterne" and the four deepenings
  "Vertiefung: Himmelsbeobachtung", "Vertiefung: Sonne und Sternspektren",
  "Vertiefung: Sterne, Doppelsterne und Gravitationswellen" and "Vertiefung:
  Galaxien, Kosmologie und Exoplaneten". "Technische Anwendungen der
  Quantenphysik", "Elementarteilchen und Standardmodell" and
  "Festkörperphysik" stay one section each.

These are view structures, not declared units; each of the 22 leaf sections of
Q1 to Q3 and each of the 15 children of Q4 has at most eight understanding
goals. The catalog is unchanged, and in every view the atomic regular targets
and preparations are the same goal by goal.

Nine goals moved to the half-year of their official row. The four induction
goals `a522c8c0`, `1a037489`, `fdcd5faf` and `af1094c1` moved from Q1 to Q2.2,
where the Kerncurriculum lists them (printed page 37); they are part of the
child "Induktion", which keeps the section ID
`physics-q2-induction-foundations`. The hydrogen orbitals `b1f00a6d` with the
history of atomic models `8ea46612`, and in the Leistungskurs single-photon
interference `c5413852`, moved from Q3 to Q4.1; the laser with resonator modes
`0172ca41` (Leistungskurs) from Q3.3 to Q4.2; electron diffraction `e296aba6`
from Q4.1 to Q3.2. Linear polarisation of light (`549269d3`) stays in Q3.1,
its official place. The Q4 cut moved no goal to another half-year. Antimatter
and pair annihilation (`48e3d6c2`, Leistungskurs) stays in Q4.1, in
"Unbestimmtheit und Messung": the task `b585ff81` examines it and closes Q4.1
in both courses, and a move to "Elementarteilchen und Standardmodell" would
have put that closing behind the elective fields in the Leistungskurs. Since
#428 (8 December 2026) `b585ff81` no longer requires `48e3d6c2`, which none of
its parts examines; the goal stays in Q4.1. Its own tags name the
Leistungskurs only since then: its parts examine the energies in the infinite
potential well, the probability reading of the wave function and the
position-momentum uncertainty, which the Kerncurriculum assigns to the
Leistungskurs (Q4.1). The Grundkurs views still name it; the course filter
leaves it out, so it closes Q4.1 in the Leistungskurs only.

Rules for every cut of the Qualifikationsphase:

- **No stored plan becomes outdated.** No section ID disappears (the Grundkurs
  section "Kondensator" keeps its ID under the new label, and the three
  cross-stage Grundkurs views keep the section "Notwendige Grundlagen" under
  Q2.2 with its four capacitor preparations), and the authored task sections
  stay as written; the task placement decides where a task is learned. A
  stored plan keeps the entries it captured (six for the induction section,
  where a new selection now gets ten), and a block on a task section that the
  placement has emptied continues with its task under the task's own focus.
  A child may continue an existing section ID under a new label when its
  earlier goals stay in it: "Bindungsenergie, Kernreaktionen und Kernmodelle"
  continues `physics-b034-nuclear` (`physics-b034-nuclear-sekii` in the
  cross-stage views) and "Sonne und Sterne" continues `physics-b034-stars`. A
  block stored on such a section keeps exactly the goals it captured, also the
  radiation-risk goal `bb5c5eab`, which a new selection of the cross-stage
  nuclear child no longer gets because it now lies in "Radioaktive Strahlung
  und Zerfallsgesetze".
- **The official row decides the half-year** of a goal.
- **A task that examines goals of two sections closes their smallest common
  section**: `dbe230d5` (one goal of Q1, one of Q2) closes the common upper
  stage, and `ab2b9c0f` closes "Anwendungen der Wellenlehre" in the Grundkurs
  and "Mechanische Wellen" in the Leistungskurs. A task collection whose tasks
  examine goals of two half-years lies behind the later half-year at the
  common upper stage: the collection of Q3
  (`he-physics-topic-b47a2a23-b56d-5433-9036-075d6bb7c782`) keeps its ID and
  tasks, is labelled "Übungen Q3 und Q4" and hangs directly behind Q4, because
  three of its tasks (`a94f9b05`, and in the Leistungskurs `23530be9` and
  `2c3f9ee1`) examine goals that now lie in Q4. The two nuclear tasks
  `4daef009` and `5a5bc118` examine goals of both nuclear children and close
  "Kernphysik". Since #428 (8 December 2026) `4daef009` no longer requires
  `3b50255a` and `7e719cc2`, which none of its parts examines; without the
  nuclear-energy goal of the other child it moves into "Radioaktive Strahlung
  und Zerfallsgesetze".
- **A group without a Hessian source row stays pure.** A group boundary is not
  moved to give a group a task of its own when that puts a goal with a Hessian
  row of its own into a group that otherwise has none; such a group can become
  an elective extension of the personalization ("Vertiefungen zur Optik"; the
  grating goal `91683676` stays in "Interferenz und Beugung von Licht"; the
  four astrophysics deepenings with 32 goals). The Kerncurriculum makes only
  Themenfeld 1 of Q4 binding (printed page 44); the choice among Q4.2 to Q4.6
  belongs to the personalization, and the cut keeps the present scope of every
  course.
- **Sibling order follows the actual demand.** Two orders in Q1 follow the
  teaching sequence without a prerequisite between their goals (capacitor
  after Coulomb's law, magnets and dipoles after the particle paths) and are
  recorded as named exceptions of the order check, as are the reviewed
  sequences of the Q3 and Q4 children.

Trap found by Codex's complete run: helpers and tests that read the direct
children of a section break when a cut nests them one level deeper
(`app/scripts/lib/hePhysicsQuantumScope.ts` for the Berlin and Brandenburg
template; `CompositionViewServiceTest` pins the direct structures of the upper
stage). A cut branch is ready only after the complete local job balance.

Open after the four cuts: every Q1 leaf has a task of its own, in Q2 only two
of the eight children in the Leistungskurs and four in the Grundkurs, in Q3
four of the six ("Vertiefungen zur Optik" and "Spektren und Röntgenstrahlung"
have none), among the new Q4 children six of the fifteen in the Leistungskurs
and five of the fourteen the Grundkurs shows; the missing closing tasks are a
package of their own. Q3 has no
half-year exam of its own for now; narrowing `a94f9b05` to Q3 is catalog work
with a comparison of all Länder. "Wechselstrom und Maxwell-Überblick",
"Anwendungen der Wellenlehre" and "Vertiefungen zur Optik" bundle existing
goals without a Hessian source row of their own and wait for the
personalization with a base and extensions. The general interference of two
point sources and the polarisability of mechanical transverse waves (rows of
Q2.3) have no goal that carries their wording, and three points of Q3 wait for
a catalog package (the mass-energy equivalence `bfea7a23`, which the
Grundkurs does not get as a regular target although Hesse and Saxony list it
there, because the goal carries only the Leistungskurs tag, and which its
prerequisite keeps out of Q3.2; the edge between the Bragg condition and X-ray
spectra; the source mapping of the photoelectric data evaluation); each needs
a comparison of all Länder first. Q4 adds four such points: the two
overlapping goals on position-momentum uncertainty, three radiation
preparations that also have partial upper-stage rows for Q4.3, the place of
pair annihilation together with a narrower task `b585ff81`, and single source
mappings (terms of the quantum worldview, solar system, star types,
main-sequence stars). A replay of a stored block must leave open a goal that
still has demand: continuation skips an open goal without remaining demand
(an orientation goal that is no required unit entry, or a goal whose requiring
assessments are all passed), the block then counts as complete and
continuation goes on beyond the plan. The Q4 capture left the opening
`70b358bf` of "Festkörperphysik" open in five control blocks and recorded
the E.1 opening as their continuation; the Q4 plan test leaves a task of that
section open instead and expects every stored block to continue with its own
goal.
Records:
`curricula/DE/Gymnasium/quality/learning-units/physics-he-q1-child-structures-2026-12-04/`,
`curricula/DE/Gymnasium/quality/learning-units/physics-he-q2-child-structures-2026-12-04/`,
`curricula/DE/Gymnasium/quality/learning-units/physics-he-q3-child-structures-2026-12-04/`
and
`curricula/DE/Gymnasium/quality/learning-units/physics-he-q4-child-structures-2026-12-04/`.

**E.5 to E.7 cut of Hessian Physics, 5 December 2026 (decided by Claude under
the Product Owner's standing approval, built by an Opus 5.5 agent, reviewed
independently by a Codex run).** In the eight Hessian views with the upper
stage, the optional topics E.5 to E.7 each have a fixed order of children. E.5
groups gravitation into planetary motion, astronomical worldviews and a
deepening on gravitational potential and energy (5, 4 and 2 regular
understanding goals in the Grundkurs, 5, 4 and 5 in the Leistungskurs). E.6
covers internal energy and the two laws, the ideal gas, entropy as a state
quantity, entropy balance, microstates and efficiency (4, 7, 7, 5, 4 and 6
goals). E.7 covers torque, angular momentum and rotational energy, then
precession and applications (5 and 4). Prerequisites carry the sequence in E.6
and E.7. The last step in E.5 is a teaching decision. Each view gains eleven
section IDs and keeps every earlier section and every entry with its role and
learning-place flag. The catalog clusters stay whole. Only target entries
move, and preparations acquired at a topic stay there before its children. In
the Leistungskurs the target entry `eb31f0a7` brings its three Grundkurs-only
goals into “Astronomische Weltbilder” before `6d18104b`, which needs them.
That child shows four regular goals and these three prerequisites. The catalog
and the other views keep their contents. All 1,112 combinations of view and
visible task keep their task placement. The topic tasks follow the children
and the two mixed tasks still close the Einführungsphase. The plan comparison
replayed 92 stored blocks across twelve profiles with the same selection,
offer, continuation and restoration. Four further foci were already
unavailable. Fresh selections of 44 blocks differ only in order. The permanent
fixture
`backend/src/test/resources/fixtures/he-physics-e5-e7-before-cut-20261205.json`
covers 34 blocks across six profiles. The timing of Mathematics prerequisites
is unchanged. The topic labels keep “(nicht verbindlich)”. Elective extensions
for mixed children, the course tags or prerequisite of `6d18104b`, English
labels and closing tasks for all eleven children remain open.
See the [E.5 to E.7 record](curricula/DE/Gymnasium/quality/learning-units/physics-he-e5-e7-child-structures-2026-12-05/README.md).

**Lower-stage cut of Hessian Physics, 5 December 2026 (decided by Claude under
the Product Owner's standing approval, built by an Opus 5.5 agent, reviewed
independently by a Codex run).** The four cross-stage views for G9 or with no
duration and the lower-stage G9 view follow the G9 syllabus (printed pages 6,
9 and 11). Each of three sections gains three children. In 7.1 the ray model
(6 understanding goals) precedes both reflection and refraction (3) and
lenses, the eye and safety (3). In 7.4 the properties of bodies (4) stand on
their own, and motion (1) precedes forces (7, or 8 in the pure lower stage).
In 8.2 static electricity and voltage (3) precede circuits (8), then household
applications and safety (5). These five links follow actual prerequisites.
Each view gains nine section IDs. Every earlier section keeps its goals, each
entry keeps its role and learning-place flag, and the timing of Mathematics
prerequisites is unchanged. Clusters stay whole and preparations stay at the
parent before its children. The catalog, other views and section 8.1 keep
their contents. In each view the task rule assigns 14 tasks from the existing
exercise collections to the new children. The sole authored task move is
`d513289a` with its goal `6ba20688` into the forces child of 7.4 in
`de-he-seki-g9`. Both already lie in E.2 in the cross-stage views. Two tasks
still close 7.1, one closes 8.2 and seven close the whole lower stage. Five of
those seven examine goals of the three regrouped sections. The plan comparison
replayed all 166 blocks that could be created across seven profiles with the
same selection, offer, continuation and restoration. Nine further foci were
already unavailable. Fresh selections of 63 blocks differ only in order. The
permanent fixture
`backend/src/test/resources/fixtures/he-physics-ps-before-cut-20261205.json`
covers 70 blocks across three profiles. Open points include the place of
mechanical energy (`722857cf`), total internal reflection (`58fc7852`) and
lens imaging (`078ce4d2`), the fixed year groups in the generator and the
elective boundaries in six children. The source-row comparison for those
boundaries covers regular goals of 7.1, 7.4 and 8.2 only. The nine children
still need English labels. The motion child and 7.4 as a whole each lack a
closing task.
See the [lower-stage record](curricula/DE/Gymnasium/quality/learning-units/physics-he-seki-child-structures-2026-12-05/README.md).

**E cut of Hessian Mathematics, 4 December 2026 (decided by Claude under the
Product Owner's standing approval and reported to him; built by Codex).** In
the eight Hessian Mathematics views that hold the upper stage the
Einführungsphase is grouped by the Themenfelder of the Kerncurriculum (print
pages 27 and 30 to 34), in learning order:

- E.1 "Funktionen und ihre Darstellung": "Diagramme lesen und Aussagen
  prüfen" (only in the pure Grundkurs view), "Funktionsbegriff, Definitions-
  und Wertemenge", "Darstellungen erstellen und wechseln", "Ganzrationale
  Funktionen: Symmetrie, Randverhalten, Verschieben und Strecken" and
  "Besondere Punkte und Modellieren mit linearen und quadratischen
  Funktionen".
- E.2 "Einführung des Ableitungsbegriffs": "Änderungsraten und Ableitung an
  einer Stelle", "Ableitungsregeln", "Tangente, Normale und Steigungswinkel"
  and "Ableitungsfunktion, grafisches Ableiten und Stammfunktion".
- E.3 "Anwendungen des Ableitungsbegriffs": "Funktionsuntersuchung
  ganzrationaler Funktionen" and "Rekonstruktion, Modellieren und
  Extremalprobleme".
- E.4 "Exponentialfunktionen": "Wachstums- und Zerfallsprozesse", "Natürliche
  Exponentialfunktion" and "Produkt- und Kettenregel".
- E.5 "Trigonometrische Funktionen": "Periodische Prozesse" and "Ableitungen
  der Sinus- und Kosinusfunktion".
- E.6 "Weitere Verfahren zum Lösen von Gleichungen" stays one section with
  eight goals. "Digitale Werkzeuge in der Analysis" follows it as a section of
  its own, because the use of the calculator requires bisection.
- E.7 "Folgen und Reihen": "Folgen", "Reihen" and, in the Leistungskurs only,
  "Taylorpolynome der Exponentialfunktion".

Before the cut E.1 held 62 understanding goals in the Grundkurs and 69 in the
Leistungskurs, most of them from other Themenfelder; now it holds 26 and 21,
and the goals with a source row of their own field rose from 49 to 80 and
from 51 to 82. The rules of the Physics cuts apply: the catalog is unchanged,
every view keeps its regular targets, preparations, seed sets and closed
learning bases, no section ID disappears (19 are added per view, 20 in the
pure Grundkurs view), and no leaf holds more than eight understanding goals.
The timing of all 202,604 relations between Physics goals and their
Mathematics prerequisites in the eight Hessian Physics views is unchanged.
The mixed task `e7013f6e` examines goals of E.1, E.2, E.4 and E.6 and closes
the Einführungsphase; in the two pure upper-stage views its authored reference
moved from E.1 behind E.7. `2c30949d` examines goals of both children of E.5
and closes E.5; `c87597fd` and `9634bfe1` together close E.4, which now holds
18 regular understanding goals in the Grundkurs instead of ten. Three backend
tests pinned such values (the size and closing task of E.4, the content digest
of the provisioned Mathematics package, the first scope offered after a
completed goal) and only the complete backend run found them. Open: eleven of the twenty leaves per course have no task of
their own, and 39 of the 112 understanding goals of the Leistungskurs cut
have no Hessian row of their own, among them the three tool goals and the
three Taylor goals. Every change of a Mathematics view gives the Mathematics
package v1.3 a new content digest and adds a redistribution ledger of about
1.1 MiB to `curricula/DE/Gymnasium/quality/package-redistribution/` (15 of
the 30 MiB allowed for an evidence folder after this cut); the earlier
ledgers are bound by sealed evidence and stay. The plan regression replays
228 stored blocks of twelve profiles
(`backend/src/test/resources/fixtures/he-math-e-before-cut-20261204.json`)
and leaves open, besides the goal under test, every assessment of the block
that requires it. Record:
`curricula/DE/Gymnasium/quality/learning-units/mathematics-he-e-child-structures-2026-12-04/`.

**Q1 cut of Hessian Mathematics, 5 December 2026 (decided by Claude under the
Product Owner's standing approval, built by Codex and reviewed independently
by Claude).** In the eight views with the upper stage, Q1.3 now groups its
understanding goals in three children, in list order with no prerequisite
between them. "Integralfunktion und Hauptsatz vertiefen" holds 6 goals in the
Grundkurs and 7 in the Leistungskurs, "Exponentialfunktionen mit
ganzrationalen Funktionen verknüpfen" 3 and 6, and "Wachstums- und
Zerfallsprozesse modellieren" 4 and 5. The first child groups only goals
without a current Hessian source row of their own, so it can later become an
elective extension. Three goals moved from Q1.3 to Q1.4, where the
Kerncurriculum places the form approach for both courses. `dc3c6e19` has a
source row there, while `d108ec1f` and `5ccf0d90` follow by content. This
gives Q1.4 its first regular goals in all four Grundkurs views. The counts for
Q1.1 through Q1.5 are now 7, 2, 13, 3 and 3 in the Grundkurs and 8, 7, 18, 5
and 4 in the Leistungskurs. Each view gains three section IDs. Every view
retains its catalog entries, roles, learning-place flags and existing section
IDs. All 14 tested configurations retain their seed sets and closed learning
bases. All 202,604 timing relations between Physics goals and Mathematics
prerequisites retain their classification. The Mathematics package v1.3 has a
new digest and redistribution ledger. The plan regression replays 84
historical blocks across twelve configurations. A Q1.3 block still offers and
resumes its captured form-approach goal in Q1.4 with its dependent assessments
open. Task `5886c6e8` closes Q1.3. Its scoring covers the logistic model and
its comparison with exponential growth. Logistic growth (also goal
`848af536`), integration by parts and substitution (`226e5c66`), and solids of
revolution (`6420e4be`) remain open Grundkurs content questions. Q1.2, Q1.4
and the third child of Q1.3 have no task of their own. In the Grundkurs this
also applies to Q1.1 and the second child of Q1.3.
See the [Q1 record](curricula/DE/Gymnasium/quality/learning-units/mathematics-he-q1-child-structures-2026-12-05/README.md) and [PR #382](https://github.com/enpasos/skillpilot/pull/382).

**Q2 cut of Hessian Mathematics, 5 December 2026 (decided by Claude under the
Product Owner's standing approval, built by an Opus 5.5 agent, reviewed
independently by a fresh Opus 5.5 agent, as Codex was at its usage limit).**
In the eight views with the upper stage, the five Themenfelder Q2.1 to Q2.5
cover calculus, vectors and figures in space, lines and planes, transition
matrices and matrices for geometric transformations. Together they have 18
children and 92 understanding goals per Grundkurs view, and 24 children and
127 goals per cross-stage Leistungskurs view. The upper-stage-only
Leistungskurs has 23 children and 122 goals because five volume goals there
are preparations. A child needs a regular target, so those preparations remain
directly in Q2.3. The former Q2 section "Skalarprodukt und Analytische
Geometrie" keeps its ID and becomes the six-goal child "Gerade und Ebene:
Lage, Schnittpunkt und Winkel" of Q2.3. Two goals move from Q2.3 to Q2.2 in
both courses and five more move from Q2.3 to Q2.1 in the Leistungskurs. There
`bd2c5e29` now closes Q2.1. Every leaf has at most eight understanding goals.
Every earlier section ID survives. The task references stay in their authored
exercise collection. Goal roles and learning-place flags, seed sets and closed
learning bases of the 14 tested configurations, and the timing of Mathematics
prerequisites in Physics are unchanged. The Mathematics package v1.3 has a new
digest and redistribution ledger. The plan regression replays 72 stored blocks
on six sections across twelve configurations. With dependent assessments open,
a former Q2.3 block still offers and resumes the angle goal `265af6af`
(Grundkurs) or the parameter goal `71683f37` (Leistungskurs and combined
course). A block on the former supplements section likewise keeps `18be713b`.
Ten of the 18 Grundkurs children and ten of the 24 cross-stage Leistungskurs
children lack a task of their own, as do nine of the 23 upper-stage-only
Leistungskurs children. The role and placement of the volume goals and the
course-crossing prerequisites await catalog review. Two existing Q2.3
preparations depend transitively on Q2.4. The independent review also recorded
the missing LK label on "Parameter und zusammengesetzte Funktionen" and the
partial replay of the pre-cut views in the new generator test.
See the [Q2 record](https://github.com/enpasos/skillpilot/tree/abfb12132f5a3ff4f2382fa989cc97583f521be2/curricula/DE/Gymnasium/quality/learning-units/mathematics-he-q2-child-structures-2026-12-05) and [independent review](https://github.com/enpasos/skillpilot/pull/393#issuecomment-7440749098).

**Achievable pass marks, Product Owner decision of 24 November 2026.** His
words: pass marks must be achievable, without frustration for learners "who
have understood everything but now and then make small formal errors out of
carelessness". The occasion were the marks of 19 of 20, 15.5 of 16 and 35.5 of
36 points that the E.1 cut had activated. They met the earlier check (below
full marks) and still failed a learner after two small slips, because the
review treated every single facet as indispensable. The rule derived from his
decision and from the accepted Hessian parts A to D (14 of 17, 15 of 18, 17 of
20). He confirmed the bound of 85 percent on 25 November 2026:

- A new or revised graded assessment has a pass mark of at most 85 percent of
  its points. `scripts/check_exam_pass_marks.py` enforces this in curriculum CI
  against the base commit.
- Indispensable content is protected by weight, not by the pass mark. A rubric
  names few carrying performances of the covered goals, each with more points
  than the slack between the maximum and the pass mark, so that none can be
  skipped entirely. A single facet inside such a performance may be missing.
- A minor slip (arithmetic, sign, unit, rounding, label) with the core visibly
  right costs at most half a point, once, without follow-on deductions. A
  misconception that is stated and maintained loses the points of its
  performance.
- When this is not possible, the remedy is another task, a separate
  assessment or a narrower coverage claim, never a mark near the maximum.

On 24 November 2026 the canonical catalog held 233 graded assessments above 85
percent, 134 of them at full marks (Chemistry, Physics and Mathematics). They
are legacy material: the check reports them and blocks them only when they are
revised. Their rework is a separate package per subject.

The Product Owner confirmed **Lerneinheit** (English **learning unit**,
conceptual name `LearningUnit`) on **4 November 2026**. This replaces the former
curricular-level terminology. Personalization Levels 1–4, QA maturity and goal
`level` difficulty retain their meanings.

- A unit states what learners will be able to do and why it matters. A motivational
  introduction leads into goals and optional subunits. Calendar years, semesters
  and navigation headings are not automatically assessed learning units.
- Assign unit roles through authoritative placements or reviewed composition
  structure for a resolved scope/revision. Every acquisition target has one
  direct owner in that hierarchy. Ancestors aggregate child targets; general
  canonical multiple-parent containment is still permitted.
- Derive unit completion from all required child completions and its own
  goal-type results. No extra unit mastery is stored. A parent may add an
  integrative assessment; an aggregate needs no redundant extra examination.
- Local recognition applies only to directly owned ordinary targets under the
  reviewed assessment contract. Never turn a parent's descendant union into a
  second shortcut. Valid direct and implicit competence remains globally effective
  while a later or parent exam is open. Exams and cards always need their own
  explicit results; a parent pass never passes them implicitly.
- **Whole-unit order (B9, 14 November 2026).** Only an explicitly authored
  `after` states the intended full completion of one unit before another
  starts; it is order, never a new whole-unit prerequisite type. Atomic
  prerequisites demand only their competencies. The former undecided access
  profile is retired in the binding target model: `after` blocks no starts
  or direct assessment attempts and changes neither frontier nor mastery.
  Task availability, authentication, scope and session binding remain their
  own contracts. This does not claim removal of historical code paths;
  independent branches may proceed in parallel.
- **Composition child order (16 November 2026).** Source composition format
  `1.2` supports an optional `structure.childOrder.after` list of
  `{unit, after}` pairs naming direct structure children. It declares a partial
  planning order; an empty list declares no additional child order. Actual
  atomic demand still applies and must satisfy E3. Without this
  field, legacy sibling-order behavior remains. Checked stage-plan bindings
  retain priority. Filtering must preserve reachability through removed
  intermediate children and reduce the visible order transitively. Unknown,
  self, duplicate, cyclic or transitively redundant declarations fail
  authoring validation. This changes neither canonical `requires` nor learner
  scope, frontier, mastery or task access. Do not downgrade the new source
  format into an older export contract that cannot retain its order.
  Author a justified partial order, never an adjacency chain copied from the
  display list. Check E3 against actual cross-unit demand: empty declarations
  are not a shortcut for leaving required ordering unexplained. Repair an
  incoherent unit grouping before declaring whole-unit sequencing.
- **Explicit acquisition placement (16 November 2026).** In composition format
  `1.2`, a nested atomic `goalEntry` with `projectionRole: prerequisiteOnly`
  may declare `acquisitionPlacement: true`. This preserves its reviewed learning
  place as an internal presentation template. Only the backend's closed Personal
  Curriculum learning basis authorizes materialization, and an already visible
  target placement wins. Among multiple explicit templates, the goal's owning
  subject takes precedence over a foreign-subject fallback; wrapper depth
  across subjects is not curricular authority. Check the combined map for
  earlier demand and repair inappropriate authored timing. The flag creates
  no seeds, prerequisites or mastery.
  Unmarked support entries, global support declarations and broad support
  subtrees remain scope metadata; their location alone is never acquisition
  authority. Public views without Personal Curriculum metadata stay unchanged.
- Preserve effective atomic acyclicity and transitive minimality. When whole-unit
  sequencing is intended, additionally check the projected block graph at every
  relevant boundary: atomic acyclicity alone does not guarantee a unit order.
  Include inherited, indirect, cluster, hidden and cross-subject requirements.
- Optional workload claims need documented entry assumptions, supported effort
  estimates, reserve and overall/subject budgets. Count shared acquisition once;
  `weight` and raw goal counts are not time estimates. An assumed entry competency
  is not a learner mastery write.
- **Purpose (Product Owner, 11 November 2026).** A unit establishes solid,
  independent application of its promise before planned learning builds on it.
  Its assessments expose essential misconceptions; a gap leads to focused
  learning and a fresh equivalent assessment instead of a false completion. Unit
  boundaries follow meaningful conceptual transitions, not existing exams,
  target quotas, tidy headings or edge density; never add or remove edges to
  fit a cut. The ordinary grading contract applies: no hidden pass rule and no
  second stored outcome. This is a didactic requirement, not an access lock.
- **Unit validity rules (Product Owner, 11 November 2026).** Recognition (§4)
  is only sound if units hard-satisfy five rules, each with a fixed placement:
  - R1: every own ordinary content goal of a unit lies on a prerequisite path
    from at least one own assessment of that unit, directly or transitively; a
    path that leads only to a memory goal does not count. Validity condition of
    the unit definition, same class as acyclicity: hard from the first authored
    unit; a unit that violates it cannot be merged.
  - R2: for every own ordinary goal, at least one own assessment that requires
    it has reviewed evidence that its tasks and normal grading really test the
    goal. Milestone M5 (assessment approval and coverage metadata), with the
    current per-goal binding at M7; without it the curriculum does not reach
    the milestone.
  - R3: an assessment claims coverage only for goals it requires directly or
    transitively (coverage ⊆ Reach⁺ over the atomic prerequisite relation), so
    the assessment that actually tests a goal is among those the recognition
    rule waits for. Same placement as R1.
  - R4: every acquisition target has exactly one directly owning unit. Same
    placement as R1.
  - R5: a later re-cut of units or later edges never grant additional
    recognition to existing results; the contract is versioned. Runtime
    contract and precondition before implicit recognition is enabled in
    production.
  Implicit recognition exists only inside units whose contract satisfies R1–R4
  with reviewed coverage. Otherwise the unit's goals stay open, and the
  violation keeps the curriculum from reaching the milestone. A goal that no
  assessment covers therefore stays open *and* is a rule violation; it is never
  recognized for free ([Graph Definition §13.3](docs/concept/skill-graph/assessment-gated-completion.md#sec-why-graph-not-enough);
  `GD-U05`, `GD-U06`, `GD-U15`,
  `GD-A07`, `GD-A08`, `GD-A10`, `GD-A12`, `GD-A18`).
- **Resumption (Product Owner, 12 November 2026).** The learning-unit work is
  resumed; the working plan is
  `docs/dev/mathematics-physics-learning-units-plan.md` (Mathematics first, then
  Physics). The catalog of units is derived in-house, block by block, from the
  canonical graph and the design sheet; an external proposal is at most a
  recorded origin, never a contract. The whole-unit access question left open
  at that date was retired by B9 on 14 November 2026; only declared `after`
  orders whole-unit completion, without need or access locks.
- **Unit contract (Product Owner, 12 November 2026).** Learning units are part
  of the landscape and live in the existing placement layer; the Product Owner
  rejected a separate catalog file beside the landscape as a bolt-on and asked
  for a stable long-term contract, with a new schema version wherever one is
  needed. A unit is a `programUnits` entry of kind `learningUnit` (`id`,
  `label`, `labelEn`, `promise`, `promiseEn`, `revision`, optional
  `parentUnitId` naming the unit that requires it as a child). It owns atomic
  goals of the same landscape through `goalPlacements` of relation `own`,
  which carry exactly `goalId`, `unitId` and `relation` (no `context`). Reviewed coverage (R2) is the unit's
  `coverageReviews`, one entry per own assessment, hash-bound to that
  assessment's task, solution and rubric; goal objects carry nothing of the
  unit contract, so a review never changes a goal's bytes. The
  optional landscape field `learningUnitCoverage` is `partial` or `complete`.
  The declaration is closed: whole-unit prerequisites, access locks and waiver
  lists cannot be expressed. Curriculum-package contract 1.2
  (`contracts/curriculum-package/v1.2`) carries the units; builds under 1.0 or
  1.1 project them out completely, and published files of earlier versions
  stay unchanged. The completion profiles and scopes of contract 1.1 implement
  the superseded waiver semantics and remain in operation only until the
  runtime switches. Since 30 November 2026 a learning unit of the runtime
  landscape may name the sibling learning units (the same `parentUnitId`, or
  both at the top level) that it comes `after`, order only under B9; the unit
  validator rejects unknown, self, duplicate, non-sibling, cyclic and
  transitively redundant entries (E4), an `order` that does not follow them
  and, where a set of siblings declares an order, demand between them that the
  order does not cover (E3), `test:learning-unit-contracts` holds the Linear
  Algebra course to these rules, and package contract 1.2 does not carry the
  field, so a 1.2 build of such a landscape fails closed until a later package
  version adds it. **The order of a board (Product Owner, 30 November 2026).**
  A board is a unit with its nodes: its child units and its own atomic goals
  (the top-level units of a landscape form a board too). The declared `after`
  among the child units, the demand lifted from the `requires` of the goals to
  the nodes, the rule that the unit's opening comes first and the closing rule
  generate the order of the board; they must be acyclic (E2, `LU-E2`, each
  cycle reported with a `requires` that lies on it), and the Hasse diagram of
  that order is what is modelled and drawn. Closing rule (Product Owner, 30
  November 2026, "Von Determinants dürfte nur ein Pfeil ausgehen"): the
  closing goals of a unit are its own goals, other than the opening, that no
  child unit follows through declared order and demand; every child unit
  comes before them, so they hang on the last unit and each earlier unit of a
  declared chain has one outgoing arrow. The rule closes no cycle of its own
  (a goal that a child unit needs is no closing goal). The order of own goals
  is derived and no field stores it. A card deck needs the goals of its cards
  (Product Owner, 19 December 2026: "Auch das Einbetten der Lernkartenstapel
  muss generell gefixt werden"): on every board it stands on it follows the
  nodes that hold them and is a closing goal only where no node but the
  opening holds one. The learner map draws the order on every board, a stage
  and the top level included (Product Owner, 19 December 2026); sections a
  learning material binds and course units that do not cover their goals keep
  their own arrows. One pure function holds
  the rule (`app/src/utils/boardOrder.ts`) for the validator, the learner map
  and the goal book, whose page order must be a linear extension of the order
  on every board (`GBU-011`). For the Gymnasium the checks run as a report
  only (`npm --prefix app run report:board-order`). See Graph Definition §11.5.
- **Unit validator (12 November 2026).** `npm --prefix app run
  validate:learning-units` enforces R1, R3 and R4 plus the declaration rules
  fail-closed for every learning unit in the canonical landscapes and runs in
  the required curriculum CI; only `learningUnitCoverage: "complete"` requires
  an owner for every atomic goal. Missing R2 evidence is reported, not
  rejected; it is not yet a milestone gate. R5 and implicit recognition are
  not implemented: a learning unit has no runtime effect, and every goal is
  still completed by its own explicit result. Never add an edge, weaken a goal
  description or cut a unit to turn the validator green; a finding is a
  subject-review task.
- **Bindings ignore the learning-unit layer (12 November 2026).** Evidence
  about goals, edges and assessments binds the landscape with its
  learning-unit layer projected out: without `programUnits` of kind
  `learningUnit`, without `goalPlacements` of relation `own` or towards a
  learning unit, and without `learningUnitCoverage`. It is the projection the
  package build applies for contracts 1.0 and 1.1; for a landscape without
  units it is the identity. Contracts V1 to V8 of the prerequisite-reduction
  proof and the input pin of the Mathematics duration layout fingerprint that
  projection; a registry record keeps its full digest. Since the freeze of
  12 November 2026 the active V9 registry binds single goals (§2.2), so
  neither a unit edit nor an unrelated goal change stales review reuse; the
  duration-layout pin still goes stale on any goal change in Mathematics.
  Carriers that predate learning units follow the same rule: a 1.0 or
  1.1 build and the legacy subject export (with its MEM/FWU roundtrip) ship
  the landscape without the layer; only contract 1.2 carries units. This was
  the recommendation presented to the Product Owner on 12 November 2026 after
  the first placement attempt broke the proof chain; the Product Owner asked
  to proceed. Never rebind a proof by hand and never touch a floor to place a
  unit. Record: `docs/dev/canonical-math-learning-unit-pilot-binding-review-2026-11-12.md`.
- **Redistribution ledger (Product Owner, 12 November 2026).** The committed,
  CI-checked package-redistribution ledger is always the one of the contract
  under which packages are released: today 1.0. The 1.2 ledger binds the 1.2
  model, because a redistribution review must see everything that ships; it
  is generated per build and is committed, taking over the CI check, when the
  runtime switches to contract 1.2. Do not commit a ledger that no CI step
  checks.
- **First placed unit (12 November 2026), first reviewed coverage
  (13 November 2026).** Canonical Mathematics contains the pilot unit
  `math-dot-product-projection` (one ordinary goal, one assessment). Its first
  assessment did not satisfy R2
  (`curricula/DE/Gymnasium/quality/learning-units/math-dot-product-projection-2026-11-12.md`).
  Since 13 November the unit owns the assessment
  `be48054d-48f7-54c0-8248-d0a462ad6dc9`, written for it, and carries the
  first coverage review: two independent machine reviewers, the second without
  knowledge of the first, found R2 satisfied for the bound text
  (`curricula/DE/Gymnasium/quality/learning-units/math-dot-product-projection-2026-11-13.md`).
  The earlier assessment keeps its ID outside the unit; its passes are not
  upgraded. A coverage review is machine content review bound to the task and
  rubric revisions: any change to task, solution, grading note or rubric needs
  a new review. The earlier completion profile `math-dot-product-projection`
  still names the earlier assessment and stays unchanged until the runtime
  stage retires the profile path: production runs in automatic mode, which
  skips the completion-profile and completion-scope directories, so the
  profile only serves the historical profile-path tests and the 1.1 package
  profile.
- **Second unit and the assessment tool (13 November 2026).** Canonical
  Mathematics also contains `math-natural-numbers` (five grade 5 goals, two
  assessments written for it, `49507f95-d079-5113-8aac-1a08299473a3` and
  `de7e0bb2-262a-50e7-8398-f91ab1b365ca`), with reviewed coverage for all five
  goals
  (`curricula/DE/Gymnasium/quality/learning-units/math-natural-numbers-2026-11-13.md`).
  Unit assessments are authored in a source file under
  `curricula/DE/Gymnasium/assessments/` and placed by
  `app/scripts/applyLearningUnitAssessments.mjs`, which derives the assessment
  goal, its cluster membership, the semantic-kind decision, the unit and its
  coverage reviews; `npm --prefix app run check:learning-unit-assessments`
  fails in required CI when catalog and sources differ. Do not edit a unit
  assessment in the canonical file by hand. The pilot stays a unit of its own
  (decided 13 November): its goal is a learning target in few configurations,
  and in a shared unit its assessment would hold back the recognition of the
  three core dot-product goals everywhere. The assessment model has one task
  per assessment ID; fresh task variants for repeat attempts need a contract
  extension and backend selection and belong to the runtime stage.
- **First Physics unit (13 November 2026) and experimental goals (Product
  Owner, 14 November 2026).** Canonical Physics contains
  `physics-constant-acceleration` (two goals of the introductory phase, one
  assessment written for it, `c5807a37-129e-5df6-8989-482bc7f5683e`) with
  reviewed coverage for both goals
  (`curricula/DE/Gymnasium/quality/learning-units/physics-constant-acceleration-2026-11-13.md`).
  Since the E.1 cut of 23 November 2026 (§2.4) the unit is revision
  `2026-11-23-v4`, "Freier Fall schwerer Kugeln": it owns its opening goal,
  the accelerated-motion goal and the acceleration-log exam with its variant,
  and the planning release of 24 November credits that one goal.
  The goal "Freier Fall experimentell untersuchen" is outside the unit: two
  independent reviewers found R2 not satisfied for an assessment that
  evaluates given measurement data, and disagreed on whether own measurement
  data or planning plus evaluation would satisfy it. Experimental goals get
  no special treatment (Product Owner, 14 November 2026; this replaces the
  decision of the same day that they are never recognized). An experimental
  goal is a content goal like any other: it joins a unit once an own
  assessment of that unit requires it and a coverage review confirms that the
  assessment tests it, and it is then recognized like the unit's other goals.
  Until then it stays outside the unit. What an assessment must demand to
  test a unit assessment remains subject to the review of its exact task.
  On 23 November 2026 the Product Owner confirmed that experimental subject
  goals are ordinary required targets in the applicable curriculum. Author a
  feasible home investigation or supply an equivalent route for the named
  skill, for example a documented dataset in the chat. An external simulation
  can support an appropriate modelling question. Learners identify the data
  source and do the interpretation themselves. Record personal setup or data
  acquisition only when the learner carried it out. The assessment credit for
  each goal depends on the actual reviewed performance. The contract needs no marker
  and no `ownExplicit` relation.
- **Knowledge context of a unit (13 November 2026).** Nothing is written by
  hand about the subject matter of a unit: its knowledge context is the union
  of the contexts of its own goals and assessments (§2.5). Tasks, memory
  cards, goal images and coach examples of a unit stay inside it; whether an
  assessment does becomes part of its R2 review, not a new validity rule.
- **Unit structure (Product Owner decision, 14 November 2026; not
  implemented).** `docs/concept/skill-graph/learning-unit-wiring-concept-2026-11-14.md`
  is the binding statement (decisions B1 to B16). Three concepts build on each
  other: a cluster structures goals; a unit is a cluster that is learned in
  one piece (begun, completed, and only then what lies after it) and thereby
  takes part in the order; a unit with assessments additionally proves the
  independent application of its own content goals. Being a unit is declared
  in the unit entry of the placement layer, which points to the cluster; own
  goals and sub-units follow from `contains`. Not every cluster is a unit,
  and subjects are not. A unit has assessments when its entry names coverage
  reviews for own assessments; these assessments lie in its cluster (they
  move there; view rule 5 rules out a second parent cluster) and cover each
  of its own content goals (R1 to R5 unchanged). A unit without assessments
  only orders its goals and may hold content goals directly; in the end every
  content goal lies in a unit with assessments. Only content goals need a
  unit. The children of a unit are its direct sub-units and its own goals;
  there are no uniform levels. Subject units live in the canonical landscape
  and hold in every Land; stages, school years and phases are plan units of a
  Land across the selected subjects, in a fixed order. (Amended on
  30 November 2026: a unit belongs to the course of a Land and is declared in
  its view, while goals stay shared; not built yet, see the decisions of
  30 November at the top. On 13 December 2026 the Product Owner lifted that
  amendment as the target: subject units are cut once in the canonical
  catalog, each with a core and extensions, and a Land is a time-ordered
  subset of it; decided, not built, see the decision at the top.) Between two
  units that
  are children of the same unit the relation is `after` (the intended order:
  the other unit is completed before this one begins); between atomic goals
  it is `requires`, which is a special `after` that additionally states the
  need. An `after` holds for all goals of its two units, as an order and
  never as a need, and no cluster carries `requires`. Rules E1 to E4 keep the
  two consistent, each looking at the children of one unit (E1: units form a
  tree; E2: an order of all goals exists that keeps every need and every
  `after` with each unit in one piece; E3: the `requires` between goals of
  different units are a subset of the `after` inherited to the leaves, that
  is, where a need separates two child units of the smallest unit that
  contains both goals, the `after` between them is declared; E4: no redundant
  declaration among the children of a unit). An `after` never changes the
  frontier and locks nothing. In the learning mode "unit by unit" it decides
  which reachable goal comes next: first from a child that is due (everything
  it must come after is done), among those from a unit already begun. That a
  unit builds on the independent application of another is said only by its
  `after` and followed by the learning mode: no `requires` points to an
  assessment goal, and there is no unit lock, so the open access profile of
  Graph Definition §11.5 is dropped. The 170 existing edges from ordinary
  goals to assessments contradict this and go to the subject review. Every Land
  carries a subject unit without sub-units whole in one plan unit. The
  learner map shows units and atomic goals only: for display, the learner's
  graph is cleaned of the clusters that are not units, `contains` is kept
  across the removed clusters, and subjects act as filters. All clusters
  appear in the goal tree. Units are introduced top-down: plan units first
  (only the plans of the Länder change), subject units below them, their
  assessments last. There is no timeline and no stage-specific rule. Never
  author `requires` on a cluster of a canonical landscape: today's readers
  inherit it to every atomic goal and `CQR-001` rejects it; inheritance stays
  the reading of transition data outside the canonical Gymnasium catalog.
  Until the follow-up work in section 10 of the document is done, the tools
  enforce the unit contract of 12 November. The applicable rules in Graph
  Definition §§11–13 distinguish the confirmed binding target model from that
  implemented compatibility contract; target wording does not assert completed
  migration. The separately marked 19 November proposal has not replaced either
  contract.
  A first, surface-only step is implemented: the learner map
  (`app/src/utils/learnerNavigation/learnerUnitMapProjection.ts` and
  `learnerUnitMapPreview.ts`) renders the learner's graph as units and atomic
  goals for Mathematics and Physics of the Gymnasium and for qualifying
  courses (next sentence); its construction-site notice is gone since
  3 December 2026. Other subjects appear in the goal tree. Since 27 November 2026 a
  course outside these two subjects gets the map from its own data: it
  qualifies when it states complete unit coverage
  (`learningUnitCoverage: "complete"`) and every delivered atomic goal has
  exactly one owning learning unit (`own` placement), without an entry in a
  list of subjects; the first such course is Linear Algebra (MIT 18.06
  aligned). A partial unit layer does not qualify. A course shows the units it
  declares; its view sections never join the stages of the Gymnasium. The
  backend passes the coverage statement on with the unit layer of the
  delivered landscape. A course whose tree comes through a composition view
  qualifies since 3 December 2026 when its derived unit coverage is complete
  (decision at the top).
  Since 30 November 2026 the map draws nested declared
  units (issue #234): a unit that names a `parentUnitId` lies inside its
  parent at any depth; sibling units take their declared `order` (without it
  the present tree order) in the map's children, the laid-out board and the
  goal tree alike; a parent's board starts at its own opening (semantic kind
  `orientation`, or the legacy tag, as in the backend), then shows its child
  units, then its other own goals; a parent without own goals still holds its
  children, a cluster that encloses another with the same goals opens the
  enclosing unit, and a parent's progress counts every atom of its total
  scope. Under a declared course unit the goal tree never puts a goal before
  the sibling branch that holds one of its visible prerequisites; since
  3 December 2026 the sections of the Gymnasium trees follow the same order.
  One deck rule holds across the Cockpit
  (map, card actions, goal card, detail view and learning book), the
  backend's: a `vocabularySource`, an `srs-deck` tag or the `memorization`
  tag, so a course deck needs no `srs-deck:` tag. A deck that lies in the unit
  of its own goals offers its full deck there (also for three Mathematics
  decks in 36 Gymnasium views), and card practice on a unit's board waits for
  that unit's own opening. In the backend a learner who chose a parent unit
  keeps it as focus while descending to a child's opening that the guided
  path offers, with or without AutoPilot; entering a child's opening that the
  path does not offer yet makes the child the focus (22 November 2026). A
  course whose declared units own all its goals offers its top-level units as
  initial scope options. Tree siblings follow the shared
  projected prerequisite and study order wherever the map shows those siblings.
  For Mathematics and Physics the map takes the sections of the Land views as
  units, always at the deepest top-down step (the step control was removed on
  17 November 2026), orders sibling sections by the rule of a board (since
  3 December 2026), and merges the two
  stages across the subjects through a provisional table of view node ids
  (`PROVISIONAL_STAGE_PLAN_UNITS`), to be removed once plan units are
  declared. `buildLearnerMapProjection` is kept but no longer rendered.
  Since 30 November 2026 a selected atomic goal shows its direct
  prerequisites from other units on a rail at the board's left edge ("Braucht
  aus anderen Einheiten") and the goals of other units that need it on a rail
  at the right edge ("Wird gebraucht in anderen Einheiten"), two rows above
  the footer at phone width, each entry with its check mark, title and unit
  path, more than six on one side bundled by unit and a prerequisite from a
  later unit with the red backward mark; a click selects that goal on its own
  board and starts and writes nothing, a goal the map does not show is named
  only, and the former "Waypoints" panel and the chain icon on the boxes are
  gone (`app/src/components/learningUnitMap/outsideConnections.ts`).
  Since 30 November 2026 the map draws the declared `after` of sibling course
  units as solid declared arrows and no derived arrow that this order already
  implies, keeps the red backward mark for demand against it and the dashed
  derived arrow for demand between siblings without a declared order, and the
  Linear Algebra course declares its order on every level, derived from the
  requirements of its goals. The board of a course unit
  draws exactly its modelled order (the order of a board, above): the
  declared order and the derived order between a child unit and an own goal of
  the parent as solid arrows, no arrow that follows from a longer path, the
  closing goals on the last unit, the opening's arrows on every board that
  has one (also on a board without child units, to the goals nothing else
  precedes; a block has no opening), and since 19 December 2026 the arrows to
  a deck that the goals of its cards give. Part I
  of the Linear Algebra course thus draws its 21 declared steps and one arrow
  from the opening to its first block; in Part II the connecting block, whose
  goal "Measure areas and volumes" needs the cofactor block, comes after the
  last block, and one arrow leaves the cofactor block. The units an integrating goal draws on are
  on the rails of the selected goal. Since 19 December 2026 the boards of the
  Gymnasium draw their order by the same rule, except sections a learning
  material binds. An arrow that is alone on a side of a box leaves and enters
  at the middle of that side. Every arrow has its own two ports and its own
  route; an order that has no arrow (the units in their declared order, a
  parent's other goals behind its last unit) only fixes the layers of the
  layout and is never routed, because a route shared with a drawn arrow
  shows a connection that does not exist (`testLearnerUnitMapLayout.ts`
  checks all 41 boards of the Linear Algebra course).


- **Stage authority and normative precedence (15 November 2026).** The F7
  bilingual Graph Definition source states the binding target model and
  labels the previous 1.2 ownership representation as compatibility. One
  shared plan per Land and duration model governs all selected subjects;
  course profiles may select contributions but cannot contradict the stage
  of a stable goal. Its full root has only Sekundarstufe I and II, exactly
  II `after` I; orientation, practice and assessment goals belong inside
  these stages. A single-stage view is a derived excerpt; the nationwide
  canonical structure is no Land plan. `Geführt in` means source-evidenced
  curricular assignment; `steht in` means learning placement. A canonical
  phase may justify an explicitly provisional default, never official
  coverage. A support reference's authored position asserts no stage.
  Necessary atoms outside the carried seed targets receive one derived
  placement at their earliest actual need in the closed personal scope,
  independently of mastery. Already carried late targets are not silently
  moved; their backflows remain findings until explicitly repaired.
  E1 to E4 apply per declaration layer and to derived preparation. R4 is
  E1; R1 to R5 govern units with assessments. Assessment-free units only
  order and recognize nothing. `GD-U14`'s formerly open access profile is
  retired in the target model, without claiming historical code removal.
  The stage-plan foundation under `contracts/curriculum-package/v1.3/` is
  not a published package version. Zero real Land plans are activated;
  shared production-reader migration remains open. Subject-unit migration,
  B3/B13 acceptance, packages, recognition and learning-mode runtime require
  F8 to F13 and their own evidence. Existing atomic G17 across the complete
  21-root catalog, immutable V9 evidence, quality floors, focus rules,
  learner results and recognition semantics remain unchanged.

This is concept documentation plus a static authoring contract and validator,
not an implemented runtime or access policy. See `docs/concept/skill-graph/learning-units.md`,
`docs/concept/skill-graph/learning-unit-progression.md`,
`docs/concept/skill-graph/learning-unit-design-and-examples.md` (design criteria
and worked candidates) and Graph Definition §11 (learning units), §12 (optional
acquisition and time planning) and [§13.3](docs/concept/skill-graph/assessment-gated-completion.md#sec-why-graph-not-enough)
(applicable unit validity rules);
capacity details remain in `docs/concept/didactic/curriculum-time-axis-and-pacing.md`.

### 2.5 Knowledge context

Product Owner requirement of 13 November 2026: **the learner's knowledge
context must be respected.** For every learning goal it is derived
deterministically from data stored in the graph, compact enough to accompany
every step, and given to every AI step that generates or reviews content of
the skill landscape, as a constant cross-check, and to the coach together
with the respective goal.

- **Definition.** The secured goals `W(g)` of an atomic goal are the atomic
  goals it requires directly or transitively (inherit, expand to atoms, close
  transitively). The knowledge context is a projection, not stored data: the
  goal itself, what it builds on (the goals of `W(g)` that no other goal of
  `W(g)` requires), the secured goals, what leads on from it (its direct
  dependents), and what is "not yet" (the first goals of the same area
  outside `W(g)`; an area is a cluster directly below the subject root).
  Only ordinary goals are listed. Assessments and cards introduce no new
  subject matter. Check an assessment against `W(q)`. Check each card
  against its understanding goals (`originGoalIds`) and their knowledge
  contexts. Verify that the course prepares learners by the first possible
  recall, including for a card released immediately.
- **Rule of use.** Authors, reviewers and coaches may rely on `W(g)` and
  justified baseline knowledge. Introduce what the goal itself teaches.
  When the catalog teaches a skill in its own goal, secure it before
  assuming it. A gap in the catalog is no evidence of baseline knowledge.
- **Sufficiency.** The context is exactly as good as the edges. The existing
  gates establish that `requires` is acyclic, atomic and transitively minimal;
  none establishes that the prerequisites of a goal suffice to learn it. The
  derivation of 13 November 2026 shows, for example, that the Mathematics
  goal on differentiating polynomial functions secures no goal on linear,
  quadratic, power or polynomial functions; in English, History and Latin no
  ordinary goal has any prerequisite. Until a subject is reviewed for
  sufficiency, its derived context is a mirror for the graph and must not be
  used to restrict the coach.
- **Review and repair.** Review the derived context against the
  independent task. Decide what to teach in place and what learners must
  already know. Close the gap by first use under the general directive of
  12 December 2026. Preserve the official assignment and explain the actual
  learning placement. Never invent a source claim, add a spurious edge or
  silently narrow a goal to make a context fit.
- **Monotone verdicts.** An added edge only enlarges `W(g)`; content that
  stayed inside the context still does. Only a goal whose `W(g)` loses a goal
  needs its content reviewed again.
- **Tool.** `npm --prefix app run knowledge-context -- <goalId> [--full]`
  prints the context of one goal, `-- --cluster <goalId>` of every atomic
  goal below a cluster, and `npm --prefix app run report:knowledge-context`
  the sizes per subject (`app/scripts/lib/knowledgeContext.ts`, built on the
  graph class of the learning-unit validator; `test:knowledge-context` runs
  in required CI and pins no catalog count). Derive the context with this
  tool before generating or reviewing content of a goal; do not re-derive it
  by hand.
- **Status.** Only the derivation exists. No gate, no generation pipeline
  and no coach uses the context yet. Order of introduction: derive (done),
  review sufficiency block by block (pilot done on 13 November 2026: 20 of 39
  goals insufficient by both independent reviewers,
  `docs/dev/knowledge-context-sufficiency-pilot-2026-11-13.md`; subject
  review of its 15 high-confidence findings on 14 November 2026: both
  reviewers recommend twelve edges and two narrower goal texts, which would
  change 14 goals, and disagree on one cross-subject Physics edge; nothing is
  applied yet, `docs/dev/knowledge-context-subject-review-2026-11-14.md`),
  check images, cards and tasks, serve the coach per subject once it is
  sufficient. Open: whether
  sufficiency becomes a milestone gate, and whether goals should name the
  terms they introduce. Do not call the context of a goal "context" alone;
  that word names the resolved curriculum context.

See `docs/concept/skill-graph/knowledge-context.md` and the working plan
`docs/dev/mathematics-physics-learning-units-plan.md`, sections 4, 6 and 7.

---

## 3. Semantics of the `Goal` fields

The `Goal` type in code currently uses a minimal set of fields.  
Semantics (the “meaning”) of those fields is:

- `id`  
  Short, stable identifier, used everywhere in the app.  
  Conventions (examples):
  - E-phase: `L_A1`, `L_AG4`, `TF_E2`, …
  - Q3 Stochastik: `TF_Q3_2_WAHRSCH_VERTEILUNGEN`, `Q3_2_03_BERNOULLI_KETTEN`, …

- `title`  
  Short phrase naming the competence. Shown prominently in the UI.

- `description`  
  Full-sentence learning goal, typically of the form:  
  _“Die lernende Person kann …”_  
  This should be understandable for teachers and learners, not only for machines.

- `phase`  
  Curriculum-specific grouping (semester, module, year).  
  *Example (Hessen math):* `E`, `Q1`, `Q2`, `Q3`, `Q4`.

- `area`  
  Domain area or strand (e.g. `Analysis`, `Geometry`, `Process Skills`). Adjust freely per landscape.

- `level`  
  Difficulty tier for the native curriculum.  
  *Example (Hessen math):* `1/2/3` map to Anforderungsbereiche I–III. In other landscapes, map to whatever taxonomy you need.

- `core`  
  - `true` = Kernziel (Pflichtstoff für alle Schüler:innen).
  - `false` = Erweiterung (typisch: LK-Inhalte oder Vertiefungen).

- `weight`  
  Relative importance of this goal for **progress and later grading**.  
  Used to compute weighted averages over sets of goals (e.g. all E1 core goals).
  - **Hessen Math (Gymnasiale Oberstufe, KC 2024):**  
    Atomic goals use `weight = 1`.  
    Cluster goals use `weight = (# of unique atomic descendants)` so progress is proportional to actual goal count.  
    If a goal appears under multiple parents, clusters count that atomic goal only once (set‑union) to avoid double counting.

- `requires`  
  List of IDs that are **didactic prerequisites** for this goal.  
  LLMs and UIs should:
  - use these to avoid suggesting goals whose prerequisites are clearly nicht gemeistert,
  - use them to compute “Frontiers” (see below).

- `contains`  
  List of IDs that are **subgoals** of this goal (cluster relationship).  
  Mainly used for navigation (“drill down”) and summaries.

- `examples`  
  List of **example task IDs** or labels that exercise this goal.  
  Actual tasks/exercises can be kept elsewhere; this field is just a cross-reference.

> **Important invariant for agents:**  
> When adding or modifying goals, keep the DAG property: do not introduce `requires` or `contains` cycles.

---

## 4. Mastery model

The **4 November 2026 Product Owner decision** supersedes the 31 October
preparation-discharge model. Transitive minimality remains mandatory. Direct
ordinary mastery establishes understanding; implicit mastery establishes the
competence through independent application in its relevant passed assessments.
Both mean completed globally: effective mastery satisfies later prerequisites
and counts toward total progress. Later consumers, focus changes and a different
Personal Curriculum do not withdraw a valid recognition.

Store only the existing binary result per atomic goal: `mastery[goalId] ∈ {0,1}`.
Here `0` means no explicit completion; a goal may nevertheless be effectively
mastered through derived recognition. Let M be explicit mastery and I the
recognition derived from fixed authoritative learning-unit contracts; use M_eff = M ∪ I
for competence, ordinary prerequisites and total progress. This is not a second
stored outcome, partial mastery, a higher numeric tier or a separate pass.
Assessment and memory goals themselves are never implicit: use their normal
binary grading or verified-recall results.

Recognition considers every transitive consumer within the authoritative
directly owning learning unit. Traverse full effective prerequisite paths through mastered
intermediate goals. In Q → B → A, ordinary B alone mastered does not discharge
A while the local exam Q is open. Once all relevant local assessment/card
obligations are met, A and B can be recognized and remain completed for later
units. A child unit can finish while a later or parent exam is open. A temporary
focus is not a learning unit. Uncovered ordinary endpoints are authoring
faults, never zero-work recognition: since 3 December 2026 the runtime requires
a regular target that no assessment and no card deck of the learner's Personal
Curriculum covers to be passed itself (see the decision at the top). A failed
structural calculation gives no new implicit credit. Required card targets
remain explicit independently.

**Confirmation of 11 November 2026 (Product Owner).** This recognition rule
stays: implicit mastery is derived per valid local contract of the owning
learning unit, and an own ordinary goal is recognized once it is no longer
required by any open own assessment or memory goal of that unit (`N_U`, `I_U`
in [Graph Definition §13.2](docs/concept/skill-graph/assessment-gated-completion.md#sec-transitive-demand)).
Example: assessments Q1 and Q2 belong to the same
unit and both require A; when Q1 is passed, A stays open until Q2 is passed as
well. The alternative recorded on the archived branch of PR #83 as a
"6 November 2026 target decision" (immediate recognition from the qualified
coverage list `C(q)` of a single passed assessment, including proof by a parent
or foreign unit) was reviewed and is **not adopted**. Do not port its formulas,
its rewrite of `docs/concept/skill-graph/latex/check-assessment-model.py` or its
diagrams. The rule is only sound inside units that satisfy the validity rules
R1–R5 of §2.4.

The normal tasks and rubrics MUST require independent application of every
competence recognized by the relevant assessment set. A missing essential
competence must not be compensated by unrelated points while it is recognized.
Independent review tests whether passing without a claimed competence is
possible. A requires path supplies structure, not proof of task quality.
No extra runtime qualifying evidence, manually curated waiver list, second
per-part result or mastery backfill is permitted. Unreviewed legacy tasks do
not automatically satisfy this stronger authoring contract.

Keep recognition semantics stable for each assessment identity and retain the
authoritative authorship context needed to reconstruct it outside today's
selected plan. New graph edges or a broader new unit must not grant additional
competencies to old exam results (rule R5: the contract is versioned, and this
runtime contract is a precondition before implicit recognition is enabled in
production). Equivalent task forms preserve that contract;
a different recognition claim requires a distinct assessment identity or an
explicitly reviewed migration. Do not invent a learner qualification registry.

See `docs/concept/skill-graph/assessment-gated-completion.md` and the decision
record `docs/concept/skill-graph/completion-semantics-clarification-2026-11-04.md`.
This is the corrected concept, not a claim that current main implements it.
Implementation was replanned on 12 November 2026 after the concept
reconciliation (`docs/dev/mathematics-physics-learning-units-plan.md`, §2.4);
old PR work is reused selectively. Do not continue the old PR's
runtime/curriculum rollout.

Cluster progress aggregates effective mastery of unique atomic descendants;
no cluster or unit completion writes mastery to its children.

For goals authoritatively classified as `semanticKind: "orientation"`, this
numeric field is only a compatibility completion marker: `1` means that the
learner received the motivation/orientation, either explicitly wished to
continue or actively engaged in a tailored motivational follow-up, and then
accepted a separate coach offer to close after a positive summary. Merely
repeating or selecting one of the possibilities offered by the coach starts
that follow-up; it does not complete the orientation. The coach must connect
the selected interest to concrete things the learner can understand, explore,
shape, or do, and invite one low-pressure personal reaction, choice, or
question. This does **not** certify subject-matter mastery. Orientation must
show concrete possibilities and honest positive perspectives of the following
material; it must not test prior knowledge, terminology, calculations,
details, correctness, transfer, recall, or exam performance. Do not expose a
graded 0/50/100 mastery control for these nodes.

Goal types determine how this one outcome is reached. Orientation follows the
interaction contract above. SRS/memorization goals (`srs-deck:*` /
`memorization`) derive their goal outcome from card-level review data under the
memory workflow; a coach must not manually assign it. Card scheduling and
review data describe the learning process, not additional goal-result states.

**Implementation status (30 October 2026):** new general mastery writes enforce
`0` or `1`, and ordinary atomic goal controls offer binary choices. Historical
numeric rows remain readable through the shared legacy threshold `>= 0.9`;
this does not introduce partial outcomes or round existing database values.
The technical completion pilot, protected card synchronization and import
boundaries are documented in `docs/dev/assessment-gated-completion-pilot.md`.
Goal-type workflow details remain in
`docs/concept/runtime-workflows/learning-workflow.md`.

The intended use is:

1. **Learner, teacher or coach** records whether an ordinary atomic goal is mastered under its completion contract.
2. The backend computes aggregate progress from the binary atomic outcomes.
3. A grading rule (not yet implemented) maps these to familiar school grades (1–6).

When agents generate feedback or suggestions, they should:

- Use the authoritative mastered/not-mastered result; do not invent degrees of mastery.
- Suggest unmastered goals whose effective prerequisites are satisfied under
  the selected normal or strict scope mode.

For coach-led learning, finishing a task and mastering a goal are distinct.
The coach makes its evidence decision privately when sufficient learner work
is available. For an ordinary content goal this can happen during the chat;
for an `examData` assessment goal it happens after grading the complete
submission. A solved task alone does not imply mastery, and a learner's
agreement is not evidence. Genuine multi-step transfer within one task can
suffice; count the evidence, not the number of task labels. Once every aspect
is sufficiently shown, stop assessing; there is no extra-task quota. When the
goal is mastered, commit the success
immediately, before claiming it was saved or announcing a successor. Do not
condition this write on a separate learner agreement to close. If the write
fails, do not claim that the goal was saved. Guide ordinary learning toward
mastery with targeted checks of any missing aspect. After a confirmed save,
say that the goal is mastered and saved, offer the backend-selected next topic
if available, and wait for the learner's answer. A learner may instead remain
for questions or optional unassessed practice without reopening saved mastery.
If evidence is missing, never offer mastery or a mastered next topic as a
learner choice. An accepted, authorized offer cannot be reversed by reflection
on unchanged work; report an actual session, state or write failure as such.
A request for the next topic after declining another task never accepts that
task. If the goal remains open, use only authorized redirect options and never
infer mastery from that request. An unsuccessful exam attempt
produces feedback but no learner-state write: SkillPilot does not distinguish
"not passed" from "not attempted", and the learner may retry the same exam
without a limit. After grading, disclose the score, result, tasks and solution
and discuss them on request. This can reduce the evidential value of a later
retry of the same exam; it is a known current limitation without a special
countermeasure. A verdict on the submitted work stays fixed unless the learner
provides new substantive work or an actual grading error is corrected; a
plain "weiter" does not trigger reassessment. After feedback, invite questions
or continuation and wait for the learner's reply before showing the next task
or goal. Apply this with or without autopilot. Answer questions about the
current content and respect a pause. Begin new content and render its image
only after recognizable agreement to continue, such as “Alles klar, weiter”.
At the actual end, offer a fitting close without assuming a next task. Small
explanations and hints during an unfinished task do not need separate
confirmation. Orientation and Verified Recall retain their goal-type workflows
for reaching the same single binary goal outcome.

---

## 5. Frontier: “next sensible steps”

The **frontier** of a learner is the set of goals that are **good next candidates**:

- All checked `requires` are satisfied: within the
  selected focus in normal mode, globally in explicit strict mode.
- The atomic goal itself is not yet mastered.

For the set `M_A` of mastered atomic goals:

```text
Frontier F = {
  g ∈ targetAtomicGoals(focus) \ M_A |
    ∀ r ∈ checkedRequires(g, focus, strictMode):
      satisfied(r, M_A, focus, strictMode)
}
```

For atomic prerequisites, satisfaction means mastery. For prerequisite clusters,
it means mastery of all atomic descendants relevant to the selected mode. Normal
mode restricts requirements and cluster satisfaction to the focus; strict mode
checks them globally. See the complete definitions in
`docs/concept/skill-graph/graph-definition.md`, §4.2 (global frontier) and
§5.3 (normal and strict mode).

Agents that recommend tasks should:

* Use the **frontier** as the primary pool for “what next?”.
* Possibly sort frontier goals by:

  * phase,
  * area,
  * level,
  * or teacher preference.

The frontier is backend-owned (§12.1). The Cockpit and the coach adapters
consume the backend result instead of recomputing it.

The required frontier (what the coach offers in chat) holds the goals with
remaining demand: the open obligations of the automatic completion
(assessments, card decks, required unit entries, required regular goals) and
their open prerequisites. Since 3 December 2026 every regular target that no
assessment and no card deck of the learner's Personal Curriculum covers is an
obligation of its own, so the coach offers it until it is passed; it is
offered once each prerequisite is passed or credited. A covered goal keeps the
demand and credit it has without the rule: it is offered while an assessment,
deck or other unchanged obligation that requires it is open, and credited once
none is, also when an uncovered target requires it. Orientation goals are no
obligations of their own; one that a demanded goal requires is demanded with
it (Bavaria, Italian Sek II: the opening `7c89bfc4` before the six regular
targets), and a material-bound opening can be an explicit obligation.
Preparations that nothing needs stay outside the demand and remain available
on explicit choice. A strict focus whose open target waits for an open target
of the Personal Curriculum outside the focus offers nothing to start; the
backend then leads to the broader focus (`requiredAction=setScope` with its
choices, as for a completed focus) and the focus stays incomplete.

A deck the runtime cannot resolve counts as not passed in the frontier's
demand (3 December 2026, after the phase 2 runtime review). Such a deck (no
deck reference, or one the deck resolver refuses or cannot find) is a property
of the catalog, the same for every learner, and a deck goal is passed only with
current Verified Recall evidence, which cannot exist for it. Whatever its
stored result says, the goal stays an open obligation: its preparation stays
demanded, and a stored pass completes no focus and offers no wider one. The
goal itself is not offered while its deck cannot be read. Otherwise unknown
stays unknown: an unavailable catalog, a failed card-state query, an unreadable
stored card state, an empty deck or any other failure of the demand leaves the
required frontier empty, as since 31 October 2026. The completion statement
reads strictly, so `levelCompletion` reports such a curriculum as unavailable.

---

## 6. Mapping curricula into the graph (canonical superset vs. Land projection)

> **Directive of 13 December 2026 (canonical Gymnasium subjects):** Separate the **subject-ordered canonical catalog** strictly from each **Land's time-ordered projection** (decision at the top). In the canonical catalog under `curricula/DE/Gymnasium/canonical/`, organize goals and learning units (`core + extensions`) by subject progression and coherent learning steps using stable UUIDs — **never** by one Land's school years or semesters (`E`, `Q1–Q4`, `TF_E2`). School years (`5–10`) and semesters (`E`, `Q1–Q4`) belong in the Land's `.view.json` projection (and retained state-scoped sources under `input/<STATE>/`). Read the Hessian example below as how an official Land syllabus is extracted and mapped onto its Land timeline (or into a standalone single-framework graph), not as a semester template for the shared canonical catalog.

Any curriculum or skill framework can be mapped by following a clear source-to-graph discipline.  
For the Hessian *Kerncurriculum Mathematik gymnasiale Oberstufe* this means:

1. **Process competencies (K1–K6)** – argumentieren, modellieren, Darstellungen verwenden, …
2. **Content competencies per topic field** – e.g. E.1–E.7, Q1.1–Q4.3.
3. **Cross-cutting dimensions** – Leitideen (L1–L5), digitale Werkzeuge, etc.

Whatever the framework, interpret it as a **universe of required goals** and encode it as a skill graph using the following strategy.

### 6.1 Structural layers

To stay organized, we think in **layers**:

* **Layer 0: Root (optional)** – one node that contains everything.
* **Layer 1: High-level clusters** – e.g. Kurshalbjahre, grade levels, or modules (`E_Analysis`, `Q1_Analysis`, … in the Hessian case).
* **Layer 2: Topic clusters** – one per table row / topic grouping (e.g. `TF_E2`, `TF_Q3_2_WAHRSCH_VERTEILUNGEN`). These `contains` the atomic goals derived from that unit.
* **Layer 3: Atomic goals** – each bullet (or small cluster of bullets) becomes 1–3 measurable goals.

Agents adding new content from the curriculum should:

* Prefer to add **atomic goals on Layer 3**.
* Link them to an appropriate **Themenfeld-cluster (Layer 2)** via `contains`.
* Optionally adjust the relevant **Kurshalbjahr-cluster (Layer 1)**.

### 6.2 Dependencies (`requires`) between Themenfeldern

Dependencies between Themenfeldern should be **simple and regular**, not over-engineered:

* Within a Themenfeld:

  * Order atomic goals in a reasonable sequence.
  * Let each goal require the 1–2 key predecessors.

* Between Themenfeldern (or modules):

  * Use the logical structure of the curriculum:
    * Example: `Q1` Analysis requires the E-phase basics; `TF_Q3_2` (binomial distributions) requires `TF_Q3_1` (foundations).
  * Express these dependencies through the relevant **atomic goals at both ends**, as required by §2.2. Cluster-level `requires` in existing data are transitional, including claims applying to all descendants; migrate them in the order defined there. Derive topic-level summaries from the atomic layer.

Agents should **avoid creating very long or tangled `requires` chains**
if they can be expressed via a small number of well-chosen prerequisites.

### 6.3 Phase-local autonomy branches vs. global final-exam branches

For phase-based school curricula, ordinary didactic routes should normally end in **phase-local terminal autonomy goals**, not only in distant global final-exam nodes.

Practical modeling rule:

* Create local autonomy clusters such as `Übungen E-Phase`, `Übungen Q1`, `Übungen Q2`, `Übungen Q3`, `Übungen Q4` where appropriate.
* Initial rollout scope: canonical Gymnasium Mathematik, Sekundarstufe I. In that scope, model local autonomy at the year level: each visible year or year-band scope must contain a `Prüfungen Jahrgangsstufe <n>` folder inside the respective year/year-band structure, and the actual assessment tasks live as individual exam nodes below that folder.
* Do not place ordinary Sek-I year practice for canonical Gymnasium Mathematik as one separate `Übungen Sekundarstufe I` learner-facing branch or as a separate `Sek-I-Abschlussaufgaben Mathematik` capstone. The learner-facing terminal endpoints for Sek I mathematics are the individual year-level exam tasks under the matching `Prüfungen Jahrgangsstufe <n>` folders.
* If an old aggregate Sek-I practice cluster is retained only for compatibility, keep it out of learner-facing composition views and mark it with `extendedData.applicabilityProjection = "excluded"` so child-union applicability does not project it as a visible branch.
* Sek-I mathematics exam tasks must use coherent, age-appropriate contexts that actually carry the mathematics. Avoid copied umbrella scenarios, artificial mega-contexts, and tasks that only wrap isolated procedures in decorative prose.
* For year-level exam tasks, prefer a low-floor/high-ceiling shape: an accessible entry from concrete data or representations, followed by at least one reasoning, checking, model-limit, or explanation prompt at a level appropriate to the year.
* Keep each exam node's `requires` and `examData.coveredGoalIds` aligned with the goals that the task actually assesses; do not bulk-copy the entire year coverage onto every individual task.
* Other Sek-I subjects or school forms may adopt the same pattern after their own learner-facing composition views and assessment semantics have been reviewed; do not force the Mathematik rollout rule onto them by default.
* If the curriculum has cross-phase process competencies, a separate branch such as `Übungen Prozesskompetenzen` can be appropriate.
* Keep global Abitur/final-exam branches **separate** from these local exercise branches.
* Do not use the global final-exam branch as the only terminal target for ordinary phase goals.

Interpretation:

* Local exercise branches model ordinary klausur-style self-sufficiency inside a phase.
* In canonical Gymnasium Mathematik Sek I, year exam folders make it possible to verify that each learning route ends in a task appropriate to the learner's current year, instead of only in a coarse stage-level practice bucket.
* Global final-exam branches model an additional assessment layer with different selection and assessment semantics.
* Mature learner-facing landscapes should aim for atomic route coverage from motivation anchors through ordinary atomic goals toward one or more local terminal autonomy goals.

---

## 7. Conventions for new learning goals

When adding new goals (especially atomic ones), follow these conventions:

1. **Descriptions are student-facing**

   * Use *“Die lernende Person kann …”* style wording.
   * Make them specific enough to be tested in 1–3 tasks.
   * Formulate competencies around motivation, understanding, reasoning, or
     purposeful application, problem solving, and construction. Merely looking
     up a formula and substituting values is not a learning goal.
   * Do not mention a *Formelsammlung* / *formula sheet* in canonical goal
     titles or descriptions unless the normative curriculum explicitly makes
     its use part of the competence. Such a rare exception must be documented
     with an exact source reference and quote in
     `scripts/config/competency-wording-exceptions.json`. Source-extraction
     artifacts may retain the original wording without becoming operative
     competence formulations.
   * Never convert `ae`, `oe`, or `ue` to umlauts indiscriminately in authored
     or displayed text. Review every proposed word and field in its actual
     context first; valid spellings such as `Fotoeffekt`, `photoelektrisch`,
     `Koeffizient`, names, URLs, IDs, and formulas must remain intact. Record
     corrections as explicit before/after cases and update only their affected
     evidence bindings. A spelling fix is not a new substantive QA approval.
   * **Write every mathematical expression in TeX (Product Owner, 27 November
     2026).** A rendered formula reads much better than its plain-text
     imitation. In titles, descriptions, tasks, solutions, scoring steps, cards
     and the titles of linked material a formula stands between `$…$`; a
     displayed formula stands alone between two lines `$$` (a `$$…$$` inside a
     line is rendered inline). This includes a single variable in running
     text. Do not imitate typesetting with superscript and subscript
     characters, the minus sign, arrows or pieces of large brackets.
     Alternative texts of images stay plain, because a screen reader reads
     them. Every surface that shows such a text renders it (goal card, tree,
     learning map, cards); a new surface that shows titles uses
     `MathText`, which typesets formulas and leaves the rest literal (no
     Markdown), and tooltips and accessible names use `plainMathText`. For courses built with units
     (`learningUnitCoverage: "complete"`) two checks enforce the rule:
     `scripts/check_course_formulas.py` reports imitation characters, an
     equals sign, a caret or a tuple of numbers outside a formula and a
     formula delimiter beside a space (also in the course's Markdown files), and `npm --prefix app run
     test:course-formula-rendering` renders every formula through the
     Cockpit's own pipeline. The check cannot see a lone variable written as a
     plain letter; that stays a matter of review. For the canonical
     Gymnasium catalogs of Mathematics and Physics the same check holds an
     upper bound per catalog with its decks
     (`scripts/config/formula-typesetting-bounds.json`, 477 and 567 texts on
     27 November 2026): a change that adds a plain-text formula fails, a
     change that removes some lowers the bound with it. The Product Owner
     asked on 27 November 2026 to convert the catalogs; the conversion runs
     in batches, typesetting only (the notation stays, each rewritten passage
     reads back to the old text), released assessments as label-only
     successors, goals of the frozen registry V9 last, because a changed goal
     needs a new strict review of its prerequisites.

2. **Stable IDs (UUIDs in canonical catalogs, no semester prefixes)**

   * Canonical Gymnasium landscapes and composition views use stable UUIDs for atomic goals and clusters. Do **not** encode a single Land's semester or table number (such as `E2_01_...`, `Q3_2_03_...` or `TF_...`) into canonical goal IDs or canonical unit structure.
   * Human-readable structural slugs apply only in standalone non-canonical fixtures or legacy archives that explicitly use them.

3. **Keep goals atomic**

   * Avoid “kann Analysis in der Oberstufe”.
   * Aim for granularity where one exam task can reasonably assess 1–3 goals.

4. **DAG sanity**

   * Check that `requires` and `contains` don’t produce cycles.
   * `requires` should generally **point “backwards” in time** (to earlier phases or earlier goals in the same Themenfeld).

5. **Core vs Extension**

   * In canonical Gymnasium catalogs (decisions of 5 and 13 December 2026), course scope (`GK` vs. `LK`) is carried by course tags and `release.courseLevel` (with tasks filtered per stored course by `CourseTaskScope`), not by a legacy boolean `core` field.
   * Every canonical unit is cut into a **core** (with its own closing task requiring only core goals, and cards bound only to core goals) and optional **extensions** (LK-only deepenings or single-Land topics, each with its own task and cards), so leaving an extension out always leaves a complete, assessable unit.

6. **Separate local autonomy from global exam layers**

   * In phase-based school curricula, add explicit local terminal autonomy branches for ordinary learning routes.
   * Keep global Abitur/final-exam goals on their own branch instead of mixing them into the normal phase exercise structure.
   * Do not introduce coarse cluster-level `requires` just to connect ordinary curriculum goals to a global exam branch.

### 7.1 Semantic atomicity review

Technical content leaf nodes (`contains: []`) are not automatically semantically atomic.

Rule:

* A content leaf goal is semantically atomic only if it contains exactly one content learning goal.
* Broad titles/descriptions that combine independent routines such as “A, B und C bestimmen” should be split or sent to developer review.
* Some combinations such as “berechnen und deuten” may still be one semantic goal; this must be judged from the content, not from keywords alone.
* Non-content leaves such as motivation anchors, SRS/memorization decks, terminal practice nodes, and `examData` assessment nodes are out of scope for semantic content atomicity; they are covered by their own QA lanes.

Process:

* Semantic atomicity is tracked in external review ledgers under `curricula/DE/Gymnasium/quality/semantic-atomicity/`.
* Review records use `atomic`, `needs_developer_review`, or `non_atomic`.
* `atomic` means `semanticAtomic: true`; uncertain or too-broad goals stay visible in the review queue.
* Review records include a fingerprint of semantic fields, so later small graph edits make prior decisions stale until the goal is reviewed again.
* The local Workbench route `/semantic-atomicity-review` is only an algorithmic ledger editor. Semantic bulk review decisions are made from the Codex command line and then written back to the ledger.
* The pilot documentation is `docs/qa-ci/semantic-atomicity-review.md`.

### 7.2 Memory-card review

Memory/SRS cards are not a default learning strategy. They are justified only where a learner must reliably recall compact facts, formulas, vocabulary, notation, definitions, or similar hard memory items. Ordinary mathematical understanding should remain anchored in explanation, worked examples, problem solving, `requires`, and assessment nodes.

Rule:

* Normal SkillPilot learning goals must exist first.
* Then all relevant ordinary atomic goals in the configured scope are reviewed for memory-card suitability.
* The review is tracked under `curricula/DE/Gymnasium/quality/memory-card-review/`.
* Review records use `no_memory_needed`, `memory_required`, or `needs_developer_review`.
* `memory_required` records must reference concrete `memoryGoalIds` and `deckIds`.
* Every active primary card must also be reviewed in the matching `*.cards.review.jsonl` ledger.
* A kept card needs `kept`, `necessary: true`, and at least one concrete `originGoalId`.
* Each `originGoalId` of a kept card must be a current `memory_required` ordinary atomic goal and must reference the card's deck.
* Configured `visibilityScopes` must prove that when a `memory_required` goal is visible in a learner-facing composition view, at least one of its referenced memory goals is visible in that same view.
* Cards marked `remove` may stay in the card ledger as an audit trail, but they must be removed from active deck files.
* Every existing `nodeKind: "memory"` / `memorization` / `srs-deck:*` goal in the configured scope must be traced back through kept cards and at least one `memory_required` decision.
* Review records include a fingerprint of semantic goal fields, so goal text changes make the decision stale.
* Human-readable audit reports under `docs/qa-ci/status/memory-card-review-*.md` are generated from the ledgers; they must not be edited as a second source of truth.
* `CQR-302` is the M6 dashboard rule for memory-card decision tracing. `M5` stays the core curriculum QA level and does not depend on memory-card review configuration. Missing or open memory-card review configuration counts as open for `M6`. In the status generated on 10 November 2026 it passes for Biologie, Chemie, Deutsch, Geschichte, Informatik, Latein, Mathematik, Physik, Politik und Wirtschaft and Wirtschaftswissenschaften (all `Gymnasium, DE`); Biologie, Chemie, Mathematik, Physik and Wirtschaftswissenschaften additionally pass `CQR-303` (M7). This list is a snapshot: the generated `docs/qa-ci/status/curriculum-quality-status.json` and the protected floors in `app/scripts/config/curriculum-maturity-floor-policy.json` are authoritative.

Naming and ownership:

* Public memory decks for canonical German Gymnasium subjects are owned by the DE/Gymnasium canonical layer, not by a Bundesland source lane.
* Deck IDs, active card IDs, and public deck filenames must not encode source-state prefixes such as `he`, `hes`, or `DE-HE`; use canonical scope names such as `de_gymnasium_math_*`, `de_gymnasium_physics_*`, and `de_gymnasium_chemistry_*`.
* Canonical deck source files live under `curricula/DE/Gymnasium/memory-decks/` and are deployed to runtime `/data/...` files. They intentionally do not live below `curricula/DE/Gymnasium/canonical/`, because that directory is reserved for `SkillLandscape` JSON files scanned by validators.
* Bundesland-specific visibility is handled by composition views, applicability, provenance, and review ledgers. It must not be encoded by duplicating decks or by naming a canonical deck after one source state.
* Source-state information may remain in provenance and retained source assets, but not in learner-facing SRS deck identifiers.

Interpretation:

* `no_memory_needed` is the conservative default.
* A deck should stay narrow and should not become a second curriculum hidden inside flashcards.
* Passing `CQR-302` means the configured scope has current semantic goal-level decisions, current card-level origin traces, configured learner-facing visibility for required memory nodes, and no unresolved/removal debt in active decks. It upgrades a curriculum from core-ready `M5` to memory-layer-ready `M6`.
* Canonical description, assessment, route, mapping, or composition-view work is not complete until the curriculum-quality status has been regenerated and the protected maturity floors have been checked. A previously reached maturity such as `M6` must not silently fall to a lower level; the floor gate reports the concrete non-passing CQR rules and fails closed. Lowering a protected floor requires an explicit product-owner decision with the fachliche reason recorded in the floor policy.
* The CQR gate pins every canonical Gymnasium catalog entry and every registered
  QA scope. It checks the catalog independently, requires each applicable rule
  result exactly once with `pass`, and rejects unpinned maturity gains as well
  as losses. The Git base policy protects pins and existing endpoint-visibility
  coverage against removal or reduction. `CQR-001`, `CQR-002` and `CQR-501`
  apply even at `M0`; the complete-catalog G17 checker also fails CI directly.
  Endpoint visibility (`CQR-104`) is explicitly pinned for eight of twelve
  scopes. The four upper-secondary Mathematics, Physics, Chemistry and Biology
  gaps remain open; an unconfigured scope is not a visibility pass. Direct
  route coverage (`CQR-102`) applies to all twelve scopes, while the stronger
  semantic route rule (`GVR-012`) is required in four scopes (Mathematics
  Sek I/Sek II, Biology Sek II and Physics Sek II). Physics Sek I and Chemistry
  Sek II retain five/three route findings; six other scopes lack complete
  current ledgers. The shared factory adds reviewed explicit Physics
  `goalEntry` stage targets to the established QA lanes (96→101 and 306→316
  curricular atoms), without changing terminals, graphs, views or roles.
  Separately, 43 inherited Physics Sek II stage targets lie beyond that lane;
  42 lack a terminal route in the broader diagnostic. Four passing registered
  scopes do not prove complete stage-target coverage. The shared semantic
  scope inventory accounts for all twelve. These limits must
  remain visible in the rule register; no review or learner result is inferred.
* Product Owner decision of **13 November 2026**: `GVR-012` shall become
  mandatory from subject maturity `M7`, covering every registered QA scope of
  each subject obligated to meet M7. This binding target has not yet been
  activated across that domain: four of today's seven M7 scopes pass and are
  directly required.
  First close the remaining current M7 classification and route gaps with
  evidence, then enforce the complete M7 obligation, including future
  promotions. The inventory remains twelve scopes; the five M6 scopes join
  the mandatory domain when their subjects advance to M7. `GVR-012` stays
  `PARTIAL` until that complete domain is fail-closed; twelve passing scopes
  are not required merely because all twelve remain in the inventory. Keep
  the four existing required scopes and all maturity pins unchanged and
  protected even through later status changes. A later hard `GVR-012` gate
  does not automatically upgrade broader `GD-*` obligations. This
  decision neither lowers floors nor supplies missing pass evidence. The
  twelve-scope semantic audit remains diagnostic, with failure on missing
  M6 ledgers as well; it is not an M7 promotion check.
* Do not turn a review queue green by bulk-writing `no_memory_needed`; each decision must be made from the current goal semantics.
* Card box (23 November 2026, with the scope clarification of 12 December
  2026). Determine course membership before release. Check the intended
  independent work and the later steps that need it. Provide the necessary
  preparation by first use. A goal tagged only for the other course is a
  reason to check, never sufficient evidence to exclude a card. See the
  [roots of unity decision](curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-complex-v1/cards.md).
  An excluded card is neither counted nor offered. Its stored state survives.
  A card included in the course is *released* when every one of its
  understanding goals that counts for the learner is passed. Counted goals are
  the learner-facing target goals of the learner's current projection;
  prerequisite-only entries do not count. Passed means the learner's own stored
  mastery or an evidence-backed unit planning credit. A card without an
  understanding goal, or with none that counts, is released; this keeps
  language and legacy decks on their former behaviour and avoids a deck goal
  that can never be mastered. A card is *removed* once its Verified Recall
  result is passed. The box holds the released, not yet removed cards. A box
  card is due when it has no practice schedule or its next review is reached.
  A locked or removed card is never due, never delivered in a practice batch
  and cannot be rated. Release is derived on read from mastery and credits;
  passing a goal writes nothing for its cards.
* A pending, counted card in a required deck can still need a goal after
  an exam pass. Keep that goal and its necessary preparation reachable in
  ordinary study. A waiver for lack of remaining exam demand does not
  release a card. Use the same card state for the coach and dated plans.
  If a strict focus has nothing to start and a card needs a goal outside
  it, offer a broader focus in chat and keep the current focus incomplete.
  A passed recall contributes no further demand. The separate assessment
  route of a unit keeps its own completion contract.
* The understanding goals of a card are its `originGoalIds` (§13). Backend,
  Cockpit and scripts read the field first and the card tag `goal:<id>` only as
  a fallback for decks that do not carry the field.
* Unit cards are derived from the unit hierarchy: the cards of the deck goals
  in the learner's target projection whose understanding goals are atomic
  content goals of the unit. A unit material's `flashcardGoalId` is no longer a
  condition for practice, and neither is a still open active goal. Guided card
  work still follows confirmed or credited unit orientation, and a completion
  route that owns navigation still wins. The context is the learner's explicit
  unit focus when the active goal lies inside it, otherwise the innermost
  learner-facing unit on the active goal's unit path that has cards. Due cards
  of earlier units outside that context are an open point of issue #192.
* Card state is stored as one row per learner, deck goal node and card in
  `learner_card_state`; a practice rating or a recall result changes only the
  rows of the cards concerned. `learner_client_state` is the untouched fallback
  copy of the one-time migration (Liquibase change 047) and is no longer read
  or written. The signed learner export and the Cockpit client-state endpoint
  keep their shape. Whether one card under two deck goals shares one state is
  not decided. Parsed decks are shared by all learners; no request parses a
  pinned or packaged deck again.
* The Cockpit follows the same rules through the server: the client-state
  snapshot names the cards that are not released in `lockedCardIds`, and the
  Cockpit sync ignores practice entries for locked cards without stored state.
  The Cockpit never decides release on its own.
* Coach card step (Claude and ChatGPT lanes, one shared projection). Every
  full coach context carries a server-owned `cardStep` block: `dueCards` and
  `boxCards` of the card context, `proposeCheck`, an `offerKey`, the published
  `practiceAction` (`start_skillpilot_memory_practice` with `goalId`,
  `practiceScopeId` and `expectedStateVersion`), the `checkAction`
  (`start_skillpilot_verified_recall` with `practiceScopeId` and
  `expectedStateVersion` since 1 December 2026, issue #230) and one imperative
  instruction. The server chooses the instruction: with Autopilot on the coach
  opens the due cards before the next goal; with Autopilot off the cards are
  the first option and the learner chooses. The step is offered at most once
  per `offerKey`, which changes with the next completed goal. It is empty
  while a deck goal or an exam is the active goal, and it yields to
  status-only questions, pauses, explicit subject or goal requests, feedback
  still owed and a completion route that owns navigation. Without an active
  goal and without a single explicit unit focus, the unit of the last
  completed goal is the card context. The block contains counts and
  identifiers only, never card text.
* Unit card check. `start_skillpilot_verified_recall` with the arguments of
  `cardStep.checkAction` starts the check of exactly that unit at that
  revision, in both lanes through one shared start
  (`CoachUnitProjection.startUnitCheck`); another unit is `CONFLICT`. A
  changed revision is `STALE_STATE` in Claude and a state-version conflict
  with one reload in ChatGPT. In ChatGPT a unit check requires both
  published arguments (issue #230, 12 December 2026). Only the Claude
  transition release may start the current unit check with an empty call
  until its plugin tells the coach to copy the arguments.
  Product Owner, 1 December 2026: no unit
  card check and no unit flashcard practice starts while an exam or a deck
  goal is the active goal (the service refuses both with `CONFLICT`); an empty
  call with an active deck goal checks that deck as before. The server chooses
  the deck goal and the batch; the batch and grading capabilities carry the
  unit, so the answer and result calls need no new arguments, and the service
  still answers and grades an issued batch within its unit after a change of
  context, an exam included. ChatGPT binds a batch to the revision it was
  issued at, so after any state change the coach reloads. In Claude a batch
  lasts as long as the learning session and survives a change that does not
  concern its cards (27 December 2026: its capabilities had ended after five
  minutes, so a learner who needed longer for ten cards was told that the
  learner state had changed). It ends when its results are saved, when the
  checked deck goal is no longer active, or when an exam or a deck goal becomes
  active during a unit check. The write of the results keeps its own revision
  check. Results are written per card. The deck goal's mastery stays derived and no other goal's mastery
  is written. The learner's active goal does not change, and the result
  returns to it. The coach proposes the check only when `proposeCheck` is true
  (every released, not yet verified card of the context has at least two
  successful practice reviews); the learner's explicit request is not blocked
  by that rule. With an active deck goal, Verified Recall covers all released,
  not yet verified cards of the deck.
* Distance between lesson and check (Product Owner, 27 December 2026). A
  released card is not eligible for Verified Recall while the result of one of
  its counted understanding goals dates from the current calendar day in
  Europe/Berlin (`SrsCardRelease.waitsForNextDay`, read from the stored time of
  the goal result). This holds for every entrance: unit check, active deck
  goal, single card, explicit request. A credited goal has no result of its own
  and makes no card wait. A batch issued before midnight is judged by its issue
  instant. Practice is not affected. A deck goal whose open cards all wait is
  not on offer and does not stay active, `cardStep.instruction` tells the coach
  that the check opens tomorrow, and the Cockpit reads the waiting cards from
  `learnedTodayCardIds`. When such cards are all that is left to start in the
  focus, the backend requires `setScope` with the broader-focus choices, so the
  learner goes on the same day; the focus itself stays incomplete.
* Verified Recall status `waiting` also means that every released card of the
  scope is verified while other cards are still locked or outside the unit.
  The Claude, Gemini and OpenAI texts distinguish this from the same-day block
  (`nextEligibleAt` set), never promise a continuation tomorrow in that case
  and never report the deck goal as completed. The card step block exists in
  the Claude and ChatGPT lanes; Gemini shares the release, removal and wording
  rules.
* The OpenAI V1 coach offers normal due-card practice through the dedicated
  `start_skillpilot_memory_practice` MCP Apps UI resource. The model-visible
  result contains only bounded status and progress; card front, back and the
  bounded due-card batch live only in result `_meta` for the component.
  `review_skillpilot_memory_practice_card` is app-only, accepts exactly the
  displayed card plus `not_known` or `known`, maps those choices to the internal
  spaced-repetition qualities `1` or `4`, and updates only that card's
  repetition schedule. It never changes mastery or the active goal. Turning a
  card and moving backward or forward inside the supplied batch are component-
  local operations and must not call a tool or write learner state. The model
  starts the component exactly once; after a bounded batch has been reviewed,
  only the component may call the start tool again with the newest state version
  to load the next due batch. Since 8 December 2026 the start result with cards
  hands the practice over in its text: the coach replies with at most one short
  sentence and waits; thinking aloud, a pause or silence asks for nothing (no
  tool call, no card, no rating); an explicit question is answered briefly with
  the practice left open; the cards are opened again only on the learner's
  explicit request. It stands in the result because it must hold at once, also
  with an open microphone, where every coach reply or repeated start call can
  take the card out of the learner's view. Keeping the card visible is a matter
  of the component and its host, not of this rule. Since 9 December 2026 the
  same text says what the one sentence holds in a spoken conversation: the
  cards are used on the screen, and the learner turns voice mode off for the
  practice and can turn it on again afterwards (`OpenAiDeCoachMcpContractTest`
  holds it). The reason is the Product Owner's run of that day in the desktop
  client, his report and no recorded trace: with voice on the card view
  disappeared again, "Keep in view" did not keep it usable, and the cards were
  properly visible only with voice off. The FAQ of the web app carries the
  advice for learners (`voice-display` in
  `app/src/utils/faqViewCopy.ts`). Practice during voice remains unsolved.
  Practising cards by conversation in voice mode has been proposed and awaits
  a decision.
* The component keeps a running practice usable while the conversation goes on
  (8 December 2026). The Codex client hides the component whenever its place in
  the thread disappears, which voice causes each time the coach speaks; the
  instance and its state survive, and after five minutes out of view it is
  built anew from the original result (finding from the client's own code, see
  `ai/openai app/README.md`; that the view disappears in voice was observed in
  the desktop client on 9 December 2026). Therefore:
  one control "Im Blick behalten" / "Keep in view" asks the host, on the
  learner's click only, for a display mode beside the conversation (`pip` where
  offered, else `fullscreen`, in the Codex client a tab in the side panel) and
  offers the way back; a rebuilt component restores card, side, ratings and
  progress from the host's widget state in every order of delivery and writes
  no state before the learner acts; and when the server refuses a rating
  because the card is no longer due (private result marker
  `_meta.skillpilotMemoryCardError = "CARD_NOT_DUE"`, ChatGPT lane only) or the
  state version is stale, the component records nothing, says so and reads the
  due cards once. The host is never recognised by its name. A changed component
  is a new content-addressed resource: the start tool's resource URI and the
  advertised contract fingerprint change with it, and its predecessor stays
  served byte for byte. Since 9 December 2026 a formula on a card cuts its
  vertical overflow: a browser gives a formula that may scroll sideways a
  small vertical scroll bar as well, which the Product Owner saw beside a
  formula with indices in the desktop client (his report); a formula wider
  than the card still scrolls sideways. The card component of the Claude lane
  (`ai/claude/app/src/memory-card-practice.css`) states the same sideways
  overflow for a displayed formula; no scroll bar was observed there, and a
  change of that component waits for Anthropic's decision like every change
  of the Claude lane.
* Normal in-chat card practice and strict Verified Recall are separate modes.
  Only Verified Recall can supply the hard, no-help evidence used by the
  memory-goal mastery rule. Completing today's due cards must not be described
  as mastering or completing the learning goal. The cockpit remains the
  fallback when the component cannot be used.
* Verified Recall uses one server-sized complete batch, never a model-chosen
  subset. The backend owns the card IDs, exact count and order, completeness
  checks, answer-release boundary, atomic persistence, state/version checks,
  idempotency and the continuation after the batch. The model only presents
  every returned prompt, waits for the complete learner submission, compares
  its meaning with the complete answer set, gives feedback, invites questions
  or closure, waits for the learner's answer, and only after consent submits
  one assessment per returned card in one atomic batch write. It must not choose a `batchSize`,
  fetch or save cards in a technical per-card loop, shorten the returned batch,
  or begin the next batch during the feedback turn. After persistence, begin
  a new batch only when the learner agreed to continue. The V1
  operations are `start_skillpilot_verified_recall(learningSessionId)`,
  `get_skillpilot_verified_recall_answers(learningSessionId,
  batchCapability)` and `record_skillpilot_verified_recall_results(
  learningSessionId, gradingCapability, assessments)`. The start result carries
  `batchCapability` and the complete ordered cards; the answer result carries
  `gradingCapability` and the complete ordered answers. `assessments` contains
  exactly one ordered `{passed}` entry per returned card. Semantic grading and
  its explanation stay in the provider conversation; no feedback prose is sent
  to or persisted by the backend. This
  capability-bound write derives its expected state version and idempotency key
  server-side; the model supplies neither `expectedStateVersion` nor
  `clientRequestId`. When a terminal Recall write activates an ordinary atomic
  successor with an authorized image, its one imperative `continuation` uses
  `action: "renderGoalVisualizationThenTeachActiveGoal"` and contains one
  `toolCall` for `render_skillpilot_goal_visualization` whose image-specific
  fields are fully server-filled. That call supplies `goalId` and
  `expectedStateVersion`; the model copies them unchanged and adds only the
  already current unchanged `learningSessionId` required by the global session
  gate. The receipt never mirrors that session capability. The model invokes
  the renderer exactly once after the learner has agreed to continue beyond
  this batch and then begins the active goal. It must not reconstruct the
  image-specific arguments from the successor context or reload context in
  that turn. If the learner agreed only to close and pause, the renderer is
  deferred until a later explicit continuation with fresh context. If
  rendering fails or the host omits the component, it does not retry and
  continues with complete teaching text. Other Recall continuations contain no
  `toolCall`.
* Give every interactive memory-card view its own explicitly bound, reviewed,
  content-addressed MCP Apps UI resource. Do not attach generic MCP
  `ImageContent` to ordinary memory-card tools, expose private card answers in
  `structuredContent`, or reuse another tool's UI resource implicitly. Render
  card text, line breaks, Markdown and mathematics with bundled safe rendering;
  never inject untrusted card HTML.

### 7.3 Atomic goal visualizations

**Product decision of 28 December 2026: every goal image in German and in English.** Every main image of a learning goal
exists in German and in English. Whoever uses SkillPilot in English sees no German text in an image. From now on every new or
changed German image brings its English edition with it.

* The English file is `<skillpilotId>.en.<ext>` beside the German one, named by `urlEn` with `reviewStatusEn: "pilot"`, `titleEn`,
  `descriptionEn` and `altTextEn`. An image without text to translate is recorded as language-neutral and gets no second file.
* Every English image is reviewed on its own by a run that did not make it. The verdict stands in the register of the subject,
  `curricula/DE/Gymnasium/quality/goal-image-editions/<subject>.json`, bound to both files and to the texts of their link.
  `npm --prefix app run check:goal-image-editions` refuses a record that no longer holds and counts the images still missing. The
  register of a subject refuses gaps once it says `"complete": true`.
* An error of the German original is never copied into the English edition. The edition waits, and the finding goes to the Product Owner.
* No other evidence is renewed for an English edition, except the completion pilot of the dot product. The digest of a school
  block and all evidence that binds a whole goal or catalog read a goal without the edition that its register records
  (`goalsBeforeEnglishImages`), so no block loses M9 through it. Linear Algebra keeps its rule.
* A corrected file or text needs a new review by another run.
* The way of a package and the special cases stand in `docs/qa-ci/goal-image-editions.md`.

Atomic learning goals may optionally carry one or more didactic image references
for cockpit and provider use. The multilingual OpenAI V1 MCP coach may present
the current goal's visualization through its one explicitly bound MCP Apps UI
resource when the active goal is atomic, has a matching canonical
`goal-visualization` link, and the learner's default-on
`showGoalVisualizationsInChat` preference is not disabled.

Rule:

* Store visualization references directly on the goal in canonical `resourceLinks`, not in a separate learner-facing branch or custom top-level image field.
* Use `type: "goal-visualization"`, `resourceType: "image"`, and `skillpilotId` equal to the containing goal's `id`.
* Public URLs should be root-relative under `/assets/goal-visualizations/...`.
  The OpenAI V1 adapter resolves the matching active atomic goal's asset to an
  absolute public URL and exposes it only through the bounded
  `goalVisualization` projection used by the image renderer. Other resources
  and provider adapters continue to use a normal cockpit deep link such as
  `https://skillpilot.com/?l=<curriculumId>&goal=<goalId>`.
* `render_skillpilot_goal_visualization` is a read-only image renderer. It
  returns bounded `goalVisualization` data in `structuredContent` for the
  image-only widget. Its descriptor is the only goal-visualization descriptor that carries
  `ui.resourceUri` and the `openai/outputTemplate` compatibility alias, both
  pointing to the same active content-addressed resource. The widget displays
  only the approved image; goal title, description, ID, and cockpit URL may be
  retained for validation but are not rendered. A naked MCP `ImageContent`
  block is not the V1 display contract and must not be treated as a guaranteed
  inline presentation.
* V1 publishes exactly one active, hash-bound MCP Apps HTML resource for this
  renderer. Its URI contains the SHA-256 of the self-contained HTML bytes, and
  the renderer binds exactly that active resource. `resources/list` and
  `resources/read` also keep every previously advertised content-addressed
  resource byte-identically readable for provider metadata caches. Ordinary
  context, curriculum/mastery mutations, recall, and exam tools carry no UI
  binding and therefore do not create empty UI boxes. The independently bound
  memory-practice launcher is a separate UI contract and does not weaken this
  image-renderer invariant.
  This is the documented OpenAI component contract: a selected tool links a
  registered `text/html;profile=mcp-app` resource through
  `_meta.ui.resourceUri`, with `_meta["openai/outputTemplate"]` only as the
  ChatGPT compatibility alias. See
  `https://developers.openai.com/plugins/build/chatgpt-ui` and the explicit
  "Structured content only, no component" diagnostic at
  `https://developers.openai.com/plugins/deploy/troubleshooting#server-side-issues`.
  Never infer a visible ChatGPT component from generic MCP content alone.
* Offer the renderer only when the preference is enabled and a safe
  `goalVisualization` projection exists. The widget starts collapsed, becomes
  visible only after a valid image has loaded, and collapses and requests
  teardown when input is absent or malformed or the image fails. These failures
  must not affect the complete ordinary coaching response.
* Image authorization is surface-neutral. Do not inspect `openai/userAgent`,
  infer Desktop/Mobile/App/Browser, or apply any client-surface presentation
  gate. A conforming host may render or decline the UI resource; this optional
  presentation result must never change authentication, authorization, state,
  persistence, or the ordinary chat result.
* A full context or state-changing result qualifies only when the learner has
  agreed to begin or continue the associated goal, its full context contains
  `goalVisualization`, and it permits the renderer. During feedback or a
  pending task/goal closure, never render the next task's or successor goal's
  image. Every previously
  unseen pair of that context's `goalVisualization.goalId` and the authorizing
  result's top-level `stateVersion` creates its own one-shot render
  authorization. After the learner has agreed to continue, call the renderer
  once for that pair as the immediate next tool call, even if an earlier pair in the conversation
  was already rendered. A repeated pair creates no automatic call. Only an
  explicit learner request to show the current image again creates one new
  one-shot authorization after a fresh qualifying result. Copy the pair into
  `goalId` and `expectedStateVersion` unchanged. Never insert another tool call,
  reuse stale authorization, or retry otherwise. Commit positive ordinary or
  exam mastery as soon as the assessment is complete, then give feedback and
  invite questions or continuation; render only after agreement
  to continue and before coaching the associated active goal. The receipt does
  not replace the authoritative full result, and omitted
  host presentation does not weaken the text path.
  The terminal Verified-Recall cross-flow is the narrow exception to deriving
  this call from those generic facts: when its authoritative `continuation`
  has `action: "renderGoalVisualizationThenTeachActiveGoal"`, execute the
  continuation's server-filled image-specific `toolCall` fields unchanged. This remains the
  same single imperative channel; never add a sibling `presentationAction` or
  bind the Recall write itself to the image UI.
* A content-addressed UI URI becomes immutable as soon as it has been advertised
  to a real client, including during draft testing. Replacing widget HTML
  produces a new active hash-bound URI; older URIs remain registered with their
  exact bytes as passive retained resources because provider metadata and chat
  snapshots may request them later. Retention is transport continuity, not a
  second active UI contract: only the current URI may be bound by a tool.
* The renderer result and widget create no state, authorization, goal selection,
  or permanent learner identity. Alt text remains accessibility metadata; the
  visible widget contains exactly the image and no caption, description, goal
  title, technical ID, or cockpit link.
* Image filenames should be the same SkillPilot ID plus image extension, using `<skillpilotId>.<ext>`, so copied assets remain self-identifying without creating Windows path-length problems.
* Keep source image and prompt metadata under `curricula/DE/Gymnasium/visualizations/<subject>/<skillpilotId>/`.
* For Gemini API generated images, keep `image-reconstruction-prompt.de.md` beside the canonical source image. It is a standalone alternative prompt derived from the generated image and may be offered or generated on demand in `/goal-visualization-qa` as a correction base; it does not override human review or fachliche correctness.
* **Image-provider policy, Product Owner decision of 13 September 2026:** KEEP good existing Mathematik and Physik images regardless of provider. For necessary new images or corrections of documented weaknesses, prefer ChatGPT/Codex **image generation**, subject to actual subject-matter quality, suitable representation and fit with the existing approachable visual style. For new Mathematik and Physik raster illustrations, the default image language is friendly, abstract, clear and comic-like rather than photorealistic or sterile-technical; the concrete representation still follows the fachliche need. Nano Banana Pro remains an allowed alternative when it better meets those needs; prior failure of either provider is not required. Programmatically drawn diagrams/SVGs remain narrow, documented fachlich justified exceptions, not a default style replacement. This supersedes the former Nano-Banana-first and retroactive provider-conversion requirements; historical receipts and valid reviews stay intact. Follow the detailed [provider and quality policy](docs/concept/skill-graph/atomic-goal-visualizations.md#provider-priority-and-exception-policy).
* For Nano Banana Pro automation, prefer `npm --prefix app run visualization:generate:nano-banana -- <goal>` with `GEMINI_API_KEY` or `GOOGLE_API_KEY` set; this generates the image, writes trace files under `tmp/`, creates the image-reconstruction prompt, imports the asset, and updates the canonical JSON.
* For manual/tool-based image generation, use `npm --prefix app run visualization:prepare -- <goal>` before generation and `npm --prefix app run visualization:import -- <goal> <file>` after generation instead of hand-building paths, filenames, or JSON links. Pass the actual `--provider` explicitly to both commands and the actual generation prompt via `--prompt` on import; legacy helper defaults or filenames do not identify the provider actually used. For Physics, also pass its canonical `--landscape` and `--subject=physik` to both commands.
* Provider prompts must not include SkillPilot IDs; IDs belong in filenames, directories, JSON links, and prompt metadata only. In provider-facing constraints, prefer neutral phrases such as `technical IDs` instead of naming SkillPilot.
* Record reviewed production batches under `curricula/DE/Gymnasium/quality/goal-visualization-review/`, including rejected/regenerated attempts and visible mathematical risks.
* Generated images are never accepted automatically. Separately inspect the actual image against the current goal and suitable existing style references: calculations, notation, labels, geometry, age fit, text readability, visible artifacts and representation/style fit. Record actual provider/model or tool, prompt/reference strategy, asset hash and review decision. Recheck affected goal, page, context and evidence bindings after substantive image changes; a mechanical hash refresh is not a content review. Preserve the existing transparency and human/AI approval distinction.
* Reject or regenerate any visualization with a wrong or misleading value, marked digit, angle, coordinate, side property, unit conversion, sign rule, counterexample, or notation. Text that is correct does not rescue a misleading drawing.
* If targeted image-generation attempts remain fachlich wrong, use an allowed alternative or a justified precise diagram; record the attempted prompts/reference strategy and visible defects without inventing prerequisite failures. If no candidate meets the same correctness, legibility and style bar, keep rejected candidates inactive, archive the evidence, remove any demonstrably unsuitable active link/published copies, and record the appropriate unresolved or `deferred_provider_limitation` decision. Do not weaken the gates or replace a good existing image merely because a new candidate failed.
* When an atomic goal is split, retain a good existing aggregate image on the surviving parent cluster whenever it still correctly summarizes the combined child content. Add more specific child images separately instead of erasing the useful overview.
* A visualization supports orientation only. Whether shown in the cockpit or
  inline in ChatGPT, it is not source evidence, not an assessment task, not a
  solution or performance record, and not a substitute for explanation or
  practice.
* Before broad rollout, review every image for mathematical correctness, age fit, text readability, accessibility alt text, and licensing/copyright risk.
* Goal-visualization QA is tracked per subject under `curricula/DE/Gymnasium/quality/goal-visualization-qa/*.qa.json`. `CQR-303` now represents complete deep curriculum QA, as defined in `docs/concept/curriculum-quality-and-human-trial.md`: M6 plus the central strict D/P/A/M/V intersection for every current `curricularAtomic` goal, successful required validation checks and no relevant blockers. Images are gate V, not a separate highest maturity. Technical `deferred_provider_limitation` is unfinished work and never a completed exception. An explicit `Approved AI` decision remains AI evidence and requires an exact current asset hash; it never becomes human approval. Gate V and M7 are machine-only: neither `humanApproved` nor `humanIssueIdentified` satisfies or vetoes them. Existing human image approvals, findings, historical artifacts and mandatory human release gates remain intact and are evaluated separately. M7 grants no human approval or practical human-trial completion and does not weaken core M5 or memory M6 requirements.

Reference:

* `docs/concept/skill-graph/atomic-goal-visualizations.md`

### 7.4 Learning-goal books and evidence review

The first learning-goal book edition is a deterministic publication and review
surface for ordinary technical atomic goals in reviewed learner-facing
composition views. It is not a second curriculum source.

Rules:

* Build HTML and PDF from one shared, versioned BookModel.
* Commit the curriculum, publication configuration, reviewed source bindings,
  visualization sources and renderer, not the generated publications under
  `app/public/lernzielbuch/`. `npm --prefix app run build:goal-books` generates
  the registered PDFs (six books in
  `app/src/utils/goalBookPublicationRegistry.ts`), BookModels, source indexes, render manifests and
  publication index before application packaging. CI shares one verified
  publication artifact across jobs; neither missing output nor a stale cache
  may bypass the existing publication checks. See
  `docs/deploy/goal-book-build-and-history-cleanup.md`.
* Include each eligible `target` goal exactly once and on exactly one complete
  PDF page. Cluster and structure nodes provide chapter paths; memory,
  orientation, practice/assessment, exam, and runtime-support nodes require
  separate later edition contracts.
* Show the full public **Lernziel-ID** on every goal page. Never confuse this
  curriculum identifier with a learner's permanent SkillPilot ID.
* Use a stable topological order that respects direct in-scope `requires`.
  `contains` supplies chapter context and deterministic ordering preferences,
  but never overrides a prerequisite edge.
* Render direct `requires` and derived reverse-`requires` as checked links to
  stable goal destinations. Broken, ambiguous, or missing destinations fail the
  build.
* Never clip, truncate, silently shrink, or continue a goal onto a second page.
  A layout overflow names the affected goal and fails closed.
* Edition `unit-chapters-v1` (Product Owner, 30 November 2026; model 1.2,
  `contracts/goal-book/v1/goal-book-model-1.2.schema.json`; renderer
  `app/scripts/goalBookUnitRenderer.ts`, render manifest v3) is the book of a
  course whose own data declares every atomic goal in exactly one learning unit
  (the learner map's test, fail-closed; never a list of courses). Its chapters
  are the declared units at any depth in their `order`; a unit's promise and
  opening introduce its chapter, then come the own goals a child unit requires,
  the child units, and the remaining own goals. Understanding goals and
  released assessments get a page each (covered goals, points, pass mark and
  task, never the solution; a draft assessment gets none); decks wait for a
  later edition. In this edition only, a goal or assessment page continues onto
  as many A4 pages as its text needs, the image row on its first page only and
  the title repeated as a running header ("continued"). The Gymnasium books keep
  one page per goal. Linear Algebra is the first, registered in review mode in
  two listed editions since 1 December 2026, the German
  `us-linear-algebra-mit-1806-aligned-de` (the course's own locale) and the
  English `us-linear-algebra-mit-1806-aligned`; the course tab opens the
  edition of the interface language. Its lecture passages print with their
  provider and licence and a derived notice that they are not part of the book.
  A goal with an idea comic links it on its page (Product Owner, 18 December
  2026), in the PDF and in the web view: the comic's title leads to its page
  on skillpilot.com, a second link to its printable sheet, and the PDF prints
  the page address; no comic image. The model carries it as `comic`, read
  from the app's comic index in the book's language or else the comic's first
  language, and the PDF check requires both links.
  A chapter introduction also lists the sectioned practice links of its unit's
  structure node, never a solution link: for the course its final review
  (Lecture 34 and the problems of the 2010 final exam). No printed link leads
  to a URL the course designates as a solution, and a link in a goal text or
  task must be material the book prints with provider and licence; the notice
  counts every printed link. A draft assessment gets no page and no page names
  it; points may be fractional. Every unit keeps its chapter, also one with only
  its introduction, and a goal of another subject links into that subject's
  book in its edition. The publication gate binds the render manifest to the
  model's figures and re-measures the narrowing of formulas and tables in the
  rendering browser (Playwright's full Chromium, not its headless shell),
  allowing one percentage point.
* Keep detailed didactic coverage in separate bilingual, fingerprint-bound goal
  evidence profiles. AI output can create review candidates only; current human
  approval is required before a profile may become authoritative.
* The fast multi-AI loop is the primary early improvement engine. The public
  teacher channel is installed as a slow, moderated signal and challenge path;
  silence is not evidence and one forceful report cannot create a global rule.
* Books, evidence profiles, review bundles, and feedback links contain public
  curriculum data only. They must never contain learner state, learner IDs,
  sessions, transcripts, credentials, or private provider traces.
* Keep temporary execution capsules and dependency caches outside `curricula`.
  Committable review inputs must use exact file copies or repository-relative
  links to committable targets, never absolute local paths or ignored scratch
  targets. Check this with `curriculum_symlink_errors` in
  `scripts/validate_schemas.py` before sealing a new review package; preserve
  original evidence bytes when repairing portability.
* Serialize JSON and JSONL with actual newline characters, then parse the
  complete written files before sealing. Store raw command output as `.txt`.
  Correct historical format errors with exact-byte raw archives and additive
  valid successors; preserve scientific judgments and use normal validation.
* Runtime and Mastery integration are separate later gates. A prompt-level
  profile cannot by itself prove that a learner understood a goal.

Reference:

* `docs/concept/skill-graph/learning-goal-book-and-evidence-review-pipeline.md`

---

### 7.5 Champion trial start and completion

On **12 December 2026** the Product Owner requested a further curriculum quality
milestone for whole learning units, including school curricula. On
**17 December 2026** he divided it into two:
[M8 for the map of a course and M9 for the learning in its blocks](docs/concept/curriculum-quality-and-human-trial.md#sec-qa-unit-quality-m8).
Both build on current M7 for the goals of the course. Linear Algebra pilots
the criteria for a university course; its central award of M8 is described
in the decision at the top, and an award of M9 requires a central gate
covering all blocks of the course. Champion trial
status continues to follow the independent rules below.

Human trial status is independent of machine-only maturity M0–M7. Per the
Product Owner decision of 20 September 2026, an active Champion role with at
least one completed goal in its current assigned scope counts as an ongoing
human trial once M5 is reached, regardless of registration or progress dates.
An explicit start remains available before any progress exists. Respect pauses,
ended roles and explicit scope bindings; do not require re-registration or
manufacture historical start timestamps. This is a start signal only: existing
mastery never substitutes for current content-bound practical evidence or the
explicit final confirmation required by **Human-tested**. See the binding
[quality and human-trial concept](docs/concept/curriculum-quality-and-human-trial.md).

**Quality status filter (Product Owner decision, 17 November 2026).** The
statuses form a ladder: experimental, machine QA, human trial in progress,
human-tested. The filter names a minimum and keeps the chosen step and every
later one, in the learning start, the course organization and the choice of a
new Champion role alike. The overview on the curricula page has had no filter
since 31 December 2026 (Product Owner decision), because its stairs already sort
the subjects by their level. The learning start presets machine QA; a curriculum
without a status appears only under "All" and is never preselected merely
because the filter leaves it as the only option. A category whose curricula
carry no status shows all of them with the filter disabled. The backend reads
the status file only under the rules version the generator writes
(`RepositoryCurriculumQualitySnapshotProvider.CURRENT_RULES_VERSION`, bound to
the checked-in status file by a test): raise both together, otherwise every M7
subject loses its public quality status.

**Curricula outside the maturity ladder (Product Owner decision, 3 December
2026).** The ladder M0–M7 covers the canonical Gymnasium subjects. A
curriculum it does not cover is experimental. The exception is a course built
with units whose landscape states `learningUnitCoverage: "complete"`: that
statement puts it under the unit gates of CI, so it is machine-checked, and a
Champion's progress in it is a running human trial as it is from M5 (a
confirmed completion needs recorded findings, which such a course does not have
yet). These are the Linear Algebra course and, since 28 December 2026, the course
on Planck's radiation law. His words of 3 December 2026: of the university
offers only Linear Algebra is good so far, and the preset must offer only it
there. Compatibility and legacy views get no judgement, and no curriculum does
while no quality status can be read at all (`CurriculaService.qualityStatus`,
`heldByUnitGates`). This amends the sentences above: a curriculum without a
status is now the rare case, and the category rule for it stays as the
fallback. The preset of the learning start is unchanged, so "Sprachen &
Weiterbildung" offers its experimental curricula one step lower and says so.

**Champion page milestone display (12 December 2026; M9 on 25 December
2026).** The page explains M0 to M9, and each subject with blocks says how many
of them have M9. A course built with units can carry a
course-specific evidence profile for M1 through M7; the backend adds M8 and M9
from the two central reports (`RepositoryLearningUnitQualityAwards`,
`RepositoryBuildingBlockProgress`), M9 only on top of a valid M8. Linear
Algebra uses its university sources, published scope, learning paths,
assessments and reviews. Show the highest consecutively verified course level
and each stage’s evidence status. Champion progress remains a separate
human-trial signal.

**The curricula page looks like the start page (31 December 2026).** The
Product Owner asked for a better look of `/curricula`. It begins with the way
to a feedback. Then every subject with a goal book, courses or a Champion has
one card (`SubjectCard`): the course box of the start page with sign, colour
and picture, in the order of the start page, with the level of each course and
its blocks on M9. The whole card opens the goals. The stairs (`LevelStairs`)
are legend and table in one: each level from M0 to M9 names its question, and
every subject stands on its own level. The scope of a trial, the evidence of a
course and descriptions open on a click, and all curricula without a level wait
folded below the stairs. `curriculaOverview` alone turns the answer of the
server into these entries. Signs and colours of subjects without a finished
course stand in `subjectSigns.ts`, by the colour rule under "Public map".

**Champion roles are managed one at a time (3 December 2026).** The curricula
page shows the roles of the signed-in GitHub account in one section ("Meine
Champion-Rollen", `ChampionRoleManager`): each role with its scope, progress
and trial, ended on its own (`POST /api/ui/curricula/champions/{id}/end`), and
a role whose curriculum or scope no longer exists marked outdated. A new role
is taken on in three steps (curriculum, scope, learning record); the learning
record is the SkillPilot ID of the device, of an own role (`learnerFromRoleId`,
resolved by the server, so the ID is never sent back to the browser) or
another one. Every refusal carries a code of `ChampionRoleApi`, because error
bodies have no message text in production. Ended roles stay as records: the
public directory lists an ended role only for a confirmed trial, taking a role
up again with the same learning record continues it, and with another one a
new role begins. A role is only ever registered for the signed-in account;
the route that took the account from the request body is removed.

---

## 8. Ideas for future work (for agents and humans)

These are directions that were **intended** early on. Status in November 2026:
the frontier (1) and per-learner persistence (4) are implemented and
backend-owned (§5, §10.2, §11). Source references (part of 3) are carried by
provenance, mapping and source-rationale artifacts (§10.5) rather than by a
`sourceRef` goal field. Grade mapping (2) is still not implemented.

1. **Frontier view**

   * Visualize all frontier goals for the current learner.
   * Let agents propose exercises or explanations for them.

2. **Grade mapping**

   * Turn aggregated `mastery` over core/extension + weights into familiar grades (1–6).
   * Keep the mapping **simple & explainable**.

3. **Curriculum metadata**

   * Extend `Goal` with:

     * `themenfeld` (e.g. `"E.2"`),
     * `courseLevel` (`"GK" | "LK" | "both"`),
     * `leitideen` (subset of L1–L5),
     * `kompetenzen` (references like `"K1.2"`, `"K3.4"`),
     * `sourceRef` (text reference into the Kerncurriculum PDF).
   * Use these tags for filtering, reporting and to help agents align goals with the official text.

4. **Persistence**

   * Store mastery information per student (e.g. in backend or local storage).
   * Potentially support multiple learner profiles.

5. **Task / example integration**

   * Link `examples` to real tasks (in a separate database or file).
   * Let agents generate new example tasks for given goals and attach them.

---

## 9. How agents should behave

When an LLM/agent works on this repo, it should:

* **Respect the existing structure**:

  * keep the DAG invariant,
  * follow the conventions above.
* **Be explicit about curriculum intent**:

  * when adding goals, think “what bullet in the Kerncurriculum is this covering?”.
* **Avoid restating what code already says**:

  * AGENTS.md is for *concepts & policies*,
  * code files are for implementation details.

* **Know where things are**:
  * The frontend under `app/` uses React, TypeScript and Vite for the Cockpit, the Workbench and the trainer views. Most curriculum, QA and documentation tools are `tsx` scripts under `app/scripts/`, registered in `app/package.json` (on 11 November 2026 more than 500 files and about 270 npm scripts).
  * The backend uses Spring Boot 4.1, Gradle and Java 25 from Amazon Corretto, pinned by `.java-version` and `.corretto-version`. Its main packages under `com.skillpilot.backend` are `openai`, `claude`, `connectors.claude`, `connectors.gemini`, `oauth`, `mcp`, `service`, `landscape`, `composition` and `completion`. It serves the built frontend from `backend/src/main/resources/static/`.
  * The Python and Node tools under `scripts/` include release checks, exam task bank builders, the chat walks and asset deployment.
  * The toolchain (Node from `.nvmrc`, Java 25.0.2 Corretto, Python 3.11), the first start and the conventions for contributions stand in `CONTRIBUTING.md`. For the QA lanes and CI rules that apply to curriculum changes start at `docs/qa-ci/index.md`.

* **Commit and open pull requests as `CONTRIBUTING.md` says**: Conventional Commits where a scope is meaningful, for example `fix(openai): …`. Branch off `main` and open pull requests against `main`.

* **Keep the project root clean**:
  * Write temporary files, verification scripts, logs, or one-off migration scripts to the `tmp/` directory (or `docs/` if permanent).
  * Never write transient files directly to the project root.
  * `tmp/` can hold hundreds of gigabytes, including nested checkouts with their own copies of `CLAUDE.md` and `AGENTS.md`, and `site/` holds the built documentation. Scope every search to a specific directory such as `app/`, `backend/src/`, `curricula/` or `docs/`. Never run a recursive `grep` or `find` from the repository root.

* **Never edit generated artifacts by hand**:
  * Generated Markdown starts with a "Generated artifact" notice naming its script; change the source and regenerate (`docs/dev/documentation-guidelines.md`).
  * The bilingual Graph Definition compendium is single-sourced in `docs/concept/skill-graph/source/` and compiled by `docs/concept/skill-graph/build_spec.py`. Its Markdown pages, PDFs and generated diagrams are build outputs.

* **No line of a committed report that every pull request changes** (rule of the agents since 27 December 2026):
  * Several subjects have an open pull request at the same time. On 26 and 27 December every merge stopped the others with a conflict, although each had changed only its own subject: the reports carried a time stamp, sums over all subjects and a hash that several subjects changed. After each merge the reports were computed again and the complete check started anew.
  * A committed report has one row per subject, view or file. It carries no time stamp, no total over several subjects and no hash that nothing compares. The command prints the totals; a reader that needs one adds the rows up.
  * This holds for the reports in `docs/qa-ci/status/` and for `docs/legal/ai-transparency-inventory.json`. A combined state is still computed and checked before the second of two pull requests is merged: no conflict does not mean that both fit together.

* **Write documentation by its guidelines** (`docs/dev/documentation-guidelines.md`):
  * Write in English by default. Use German only for German-specific audiences, including curriculum law, Bundesland rollout and German learner-facing texts. Keep each document in one language. Bilingual pairs use `.de.md` and `.en.md` and stay aligned.
  * Add every new durable document to its section `index.md` and to `mkdocs.yml`. Dated dossiers and generated reports go into the section index only.
  * One concept has one name. `check:terminology` reports retired wording and names its replacement.
  * For a change of documentation only, the five faster checks in `CONTRIBUTING.md`, "Before you open a pull request", are enough. Build the site with `pip install -r requirements-docs.txt && mkdocs build`.

* **Keep `CLAUDE.md` short and consistent**: it is the orientation for Claude Code (`claude.ai/code`), derived from this file, and every chat loads it at its start.
  * This file wins on any conflict; update both. Nobody needs to read this file whole: `CLAUDE.md` names the section for each kind of work.
  * On 26 December 2026 the Product Owner had it cut from about 1,700 to about 200 lines, after every paragraph had been compared with this file. Keep it at that length. A new decision goes into this file and gets a line there only when nearly every task depends on it.

* **Cut a unit in the canonical catalog, with core and extension** (Product Owner, 13 December 2026):
  * A unit you touch in a sprint is cut in the canonical catalog of its subject, not for one Land: a core with a closing task that requires only core goals and cards bound to core goals only, and optional extensions with their own task and cards.
  * Check the cut against the projection: leave each extension out and the unit must still be complete and assessable; a goal a Land needs but does not name stays as a preparation without its exam; a `requires` holds only what the next action needs, softer order is `after`.
  * A Land then takes the unit by selection, role and place on its timeline. Do not build a second cut of the same content for one Land. See the decision at the top.

* **Look at the optional package workflow before work on the view, package or export contract**:
  * "Optional Package CI" (`.github/workflows/owl-ci.yml`: the full standalone package, FWU-OWL and the MEM/FWU round trip, the subject export gate) runs only weekly and by hand and belongs to no pull request. It was red on `main` in every weekly run from 2 to 23 November 2026 and nobody saw it (issue #219).
  * Read its last runs first (`gh run list --workflow owl-ci.yml`), and run `./run_ci.sh owl` and `./run_ci.sh package` for such a change. The RDF round trip carries source view format 1.2 without loss; a new view format extends writer and reader in the same change.
  * A test that fails on a branch is run on the state of `main` before the failure is attributed to the branch.

* **Keep review evidence in the repository small** (rule of the agents since 26 November 2026):
  * In the repository: the overview, the decision and review records, the reviewer answers, the released task and image records and one compact binding list (path, SHA-256, role), each in one current version. No evidence file above 5 MiB and no evidence folder above 30 MiB without the approval of the agent who takes the package over. The folder `building-blocks/<fach>` of a subject that is on its way to M9 is such an exception (27 December 2026): the report reads the two chat protocols of every block, about 100 KiB per block, so Mathematics passes 30 MiB with 244 blocks.
  * Outside the repository, kept by their author with the SHA-256 named in the overview: full inventory tables, superseded snapshots, logs and whatever a script regenerates from the tree. The verification script stays in the repository and must pass.
  * A branch that is handed over carries no large file in its history either. Whoever takes a branch over measures its added tree and its new blobs first.
  * **Only what a running check reads stays** (Product Owner, 22 December 2026). An input of a running check is immutable; Git history is enough for everything else, so protocols, candidates, copies and superseded states may be deleted from `main`. This replaces the sentence that evidence on `main` is not rewritten. Published contracts and releases under `contracts/` stay untouched, as do the source folders that `scripts/deploy.sh` copies into the app (`docs/whitepaper`, `docs/comic1` to `docs/comic3`, `docs/quickstart`, `curricula/**/visualizations`). A deletion needs its list approved by the Product Owner and a complete CI run without the files. On 22 December 2026 he approved the first list: 143,418 files of `goal-evidence`. The tag `nachweise-vollstaendig-2026-12-22` marks the last state that holds them. A remaining file may still name such a path as its origin; read it with `git show nachweise-vollstaendig-2026-12-22:<path>`.
  * `scripts/check_review_evidence_inflow.py` holds new files in the review folders (`goal-evidence`, `goal-visualization-review`, `goal-description-review`, `qa-artifacts`) to this rule: a register, config or script outside these folders names the file, or a changed file named there does. The review tools still write their complete folders; `goal-description-review/.gitignore` keeps the by-products out of a commit.

* **Leave production and the run's files alone while the coach web test runs** (rule since 28 November 2026):
  * `node scripts/claude_coach_web_e2e.mjs run` judges the coach through claude.ai against production. A run is valid only while one build answers throughout. Deployments spoiled two complete runs: `2026-11-27T16-06-51.819Z`, and `2026-11-28T03-52-18.153Z`, which began four minutes after the merge of #242.
  * The agent that starts a run tells the person, and says "deploy ok" when the run has ended. Until then no agent deploys, asks for a deployment or switches the branch of the checkout the run uses. No agent changes the files the run binds either: `scripts/claude_coach_web_e2e.mjs`, `scripts/claude_plugin_e2e.mjs`, `scripts/claude_plugin_e2e_assertions.mjs`, `scripts/config/claude-coach-web-e2e.json`, `ai/claude/plugin-e2e/` and the plugin package. A run in progress shows in the process list: `ps -eo args | grep '[c]laude_coach_web_e2e.mjs run'`.
  * A new plugin candidate needs no new complete run (Product Owner, 28 November 2026). The record `automated-coach-web-ui-e2e-final-candidate` names run `2026-11-28T04-13-07.053Z` and the candidate it ran with, and it carries over to later candidates by itself; do not rebind it. Further runs are regression checks and block no candidate. Exception (Product Owner, 4 December 2026): the cutover candidate 1.2.0 changed endpoint and plugin name, so the gate was open again in both dossiers until a complete run passed after the cutover. That run is `2026-12-04T19-22-53.418Z`, approved the same day; the record names it and the cutover candidate and carries over in the same way. Since 7 December 2026 the record names run `2026-12-07T05-48-09.310Z` and the candidate 1.2.2. It was the first complete run over all tools and both MCP Apps, as the Product Owner decided on 5 December 2026, and he approved it that day. Since that evening the record names run `2026-12-07T22-24-44.457Z` on the build with the shortened tool descriptions, which he approved on 8 December 2026.

* **Hand a server step over as commands that refuse a wrong input themselves** (rule since 7 December 2026):
  * On 7 December 2026 a step wrote an nginx template with `git show … > file` and named the checkout only in the text around it. Run from another folder, `git show` failed and the redirect left an empty file. The empty file was installed, `nginx -t` passed, and the reload removed the Claude host: for about a quarter of an hour `mcp-claude.skillpilot.com` presented the certificate of the OpenAI host. The person's own check right after the reload still looked right.
  * Every path in a server step is a full path, and no command depends on the folder it is run in. A file is installed from the checkout only behind a SHA-256 check chained with `&&`, never from the output of a command that can fail.
  * `nginx -t` proves syntax only: an empty file passes. After installing and before the reload, `nginx -T` must show the host and the changed line, chained with `&&`, so that a wrong file is never loaded. The step prints one word for its outcome and names the command that puts the kept copy back.
  * The agent checks the result itself from outside (status, certificate, headers) and does not rely on the pasted output. In an incident the kept copy goes back first; the cause is looked for afterwards. The commands are in `docs/deploy/claude-connector-v1-release.md`, section 4.

* **Spare the local machine** (Product Owner, 15 December 2026):
  * Several agent sessions share one development machine, and it already runs close to its limit. On 4 December 2026 it overheated and switched itself off while several sessions loaded all cores.
  * Do not run heavy local jobs side by side, and do not spread them over subagents: `run_ci.sh`, Gradle test suites, browser batches and validations of the whole catalog. Look at the load first (`uptime`). When it is already high, push and let the CI of the pull request do the run, and say so.
  * A clean backend check runs with `cd backend && ./gradlew clean check`.

* **Use the two CI tiers** (Product Owner decision of 11 November 2026):
  * Remote CI is the final quality control, not a step after every intermediate change.
    A draft pull request receives only the quick tier. Marking it ready for review starts
    the complete check, which also runs on every push to `main`.
  * The complete check contains every check on its own and runs as parallel jobs.
    Splitting a job must not drop or weaken a check. See `docs/qa-ci/ci.md`.

* **Give a long group of backend tests a class of its own** (rule since 9 December 2026):
  * Gradle hands the test classes of a CI job to its test JVMs in turn. It never spreads the cases of one class. From 3 to 9 December 2026 `ClaudeV1CompletionRouteIntegrationTest` grew from 185 to 1,225 cases, because every cut added its plan replays to it. The assessment tests of the complete check went from 27 to 106 minutes, 92 of them in that one class, and every draft failed the job "Completion core, HTTP browser, sessions and PostgreSQL snapshots" at its limit of 40 minutes.
  * The plan replays of a cut go into the replay class of their subject and stage: `HessianPhysicsPlanReplayIntegrationTest`, `HessianMathUpperStagePlanReplayIntegrationTest` or `HessianMathLowerStagePlanReplayIntegrationTest`, all on `HessianPlanReplaySupport`. A further subject, Land or stage gets a class of its own beside them. `ClaudeV1CompletionRouteIntegrationTest` takes no replay matrix.
  * A new class whose tests belong to the assessment tests gets its row in `backend/backend-assessment-tests.tsv`, with a floor for its number of cases. Without the row it runs in the other backend job.
  * The fully qualified name of a test class has at most 96 characters. Gradle writes the report of a long name into a file with a hashed name, and `scripts/verify_backend_test_partition.py` refuses that report although every test passed (seen on 9 December 2026 with two names of 101 characters; the longest name that works has 96).
  * A class that takes more than about 20 minutes in CI is split before more is added to it. The times stand in the JUnit reports that the job "Backend assessment tests" keeps as an artifact.
  * A draft against `main` runs only the specialized partition in the workflow "Assessment completion" (PostgreSQL contracts, restart, backend browser). All assessment tests run in the complete check.

If you extend the project in a conceptually new way (new types of nodes, new semantics),
update this document so future agents don’t have to reverse-engineer intentions from code.

---

## 10. Layered architecture: A (Lernziellandschaft), B (Lernverläufe), C (LLM/MCP)

This project is intended as the *lower layer* of a larger architecture.  
We distinguish three levels that should stay conceptually separated:

- **Layer A – Lernziellandschaft (competence landscape)**  
- **Layer B – Individuelle Lernpfade & Mastery**  
- **Layer C – LLM-gestützte Navigation via MCP**

### 10.1 Layer A – Lernziellandschaft

Layer A contains the **static, curriculum-level description** of a domain:

- A directed acyclic skill graph with:
  - nodes = learning goals (atomic + cluster),
  - edges:
    - `contains` for structural hierarchy (Themenfelder, Halbjahres-Cluster, etc.),
    - `requires` for didactic prerequisites.
- All domain metadata lives here:
  - `phase`, `area`, `themenfeld`,
  - `level` (Anforderungsbereich I–III),
  - `leitideen` (L1–L5),
  - `kompetenzen` (K1–K6, ggf. mit Subcodes),
  - `courseLevel`, `sourceRef`, `examples`, …

**Representation strategy:**

- Conceptually, Layer A is **pure data**, ideally representable as JSON (or a similarly simple format) so that:
  - it can be reused by different frontends and tools,
  - other curricula or Themenwelten (z. B. Physik, Informatik, Brückenkurse) can be added as additional landscapes.
- In this repo, the JSON files under `curricula/` are the **concrete encodings** of each landscape:
  - canonical German Gymnasium subjects under `curricula/DE/Gymnasium/canonical/`,
  - other curricula under their own `curricula/**/json/` directories.

Agents working on Layer A should think in terms of:

- “Which bullet / table row in the curriculum does this goal correspond to?”
- “How does this new goal fit into `contains` and `requires` without breaking the DAG?”

Layer A is **shared across all learners**; it does not contain any individual performance data.

#### Curriculum release packages

The long-term publication target for Layer A is one fachlicher release in two equivalent package variants:

* a self-contained JSON runtime package that is the normative fachlicher input for SkillPilot;
* a Lehrplan-Ontologie package derived Core-first from that exact JSON artifact, with explicit application extensions only where the Core cannot express the required semantics.

The two variants are build artifacts of one normalized content state, not independently authored sources. A release is valid only if the ontology package can be transformed back, without a hidden copy of the original JSON, into the same normalized runtime content and byte-identical binary assets. An external release index binds both artifact hashes and the shared semantic content digest.

SkillPilot runtime code should consume versioned package manifests and artifact roles, not infer curriculum semantics from repository paths. The JSON package must include the transitive runtime closure, composition views, cards, resources, and visualizations needed for standalone operation. Embedded cross-package goals retain ownership metadata; jointly installed packages may provide the same stable goal ID only when their canonical definitions are identical. Authoring repositories, build tooling, and the SkillPilot runtime may be separated after this package contract and a package-only runtime path are stable.

The first public contract profile is `full-standalone-v1`. Compiled release goals carry an explicit `semanticKind`; ontology tooling must not derive Core semantics from titles or subject-specific ID patterns. Public stable releases are authenticated by a trusted signature over an external release index that binds both package variants and their equivalence evidence.

Package validity and publication permission stay separate. `review-required` records use `licenseExpression: null`, remain usable for technical staging tests, and must fail the redistribution-readiness gate. Never infer a license from provider, provenance, AI-generation, or curation labels. Human decisions for image quality, redistribution, or source verification are hash-bound; content drift makes them stale. Machine source-text matches reduce the manual queue but never count as human or legal approvals, and complete extracted official-PDF text must not be committed merely as verification evidence.

Reference:

* `docs/concept/skill-graph/dual-curriculum-package-releases.md`
* `docs/dev/dual-curriculum-package-implementation-status.md`

### 10.2 Layer B – Individuelle Lernpfade & Mastery

Course-plan sections have an optional `active` flag; omission means active for
legacy documents. Inactive sections remain persisted and editable but are
excluded before goal allocation/deduplication, scheduling, backlog and plan-led
continuation. This never excludes goals from free learning or changes mastery.
Learning sections may use `goalIds` for a union of canonical visible `contains`
subtrees; an explicit list supersedes the legacy single `goalId`. A milestone
with `goalIds` is a **learning focus** (Product Owner, 3 December 2026; see the
decision at the top): a freely chosen set of goals, recorded without scheduling
additional work, and a plan on its own. Its backend scope keeps the internal
kind `exam`, and "exam scope" below names that scope. The tasks offered for a
focus are those whose explicit `examData.coveredGoalIds` all lie in the
selection, never a prerequisite closure; a selection never silently widens the
Personal Curriculum or writes mastery. External prerequisites remain advisory;
invalid selected roots, actual scheduling errors and the normal backend
prerequisite/frontier checks remain enforced. Canonical cluster references may
resolve to already-visible target atoms, never add hidden atoms.
The explicitly selected visible atomic goals of an active learning focus form
a learnable scope without any learning section. Keep this scope separate from
scheduled work: no invented quota, due date or balance. A shared backend
resolver supplies the exact scope to Cockpit, plan transitions and coach;
activation preserves its full goal set as Level-3 focus rather than narrowing
it to the active goal cursor. Multiple exam scopes are not unioned; the next
active focus is the initial selection. Automatic handoff and date changes must
not silently replace a running exam scope or add prerequisite goals.
Only a plan that can be evaluated today defines an exam scope (Product Owner,
26 November 2026, issue #205). An outdated plan, and a plan whose exam topic no
longer resolves, narrows nothing: ordinary learning in the subject stays open
while plans are followed, resume and continuation remain published, and the
plan status keeps reporting the plan as not evaluable. The same holds for a
plan whose learning is all paused: a pause narrows learning to nothing, so
only a plan that can be evaluated defines it (found with issue #216). The frontier
(`LearnerService.followedLearningScopeIds`, `followedPlanScope`) and the plan service
(`LearnerLearningPlanService.definesExamScope`, `canBeEvaluatedToday`) apply
the same test, the compatibility of the stored plan; a change to one needs
the other. Such a plan defines no inactivity choice for the personal
continuation either: what the status publishes as resume must start a goal.
An explicit request for a subject is bound by that subject's own plan only.
The learning path of a subject holds prerequisites of other subjects, and
they must not draw the exam of another subject into it
(`getPersonalCurriculumSubjectFrontier`). Such a prerequisite is itself bound
by the plan of its own subject, exactly as the write that starts it: the
subject offers it only if it can be started. The same holds under a focus on
a section that holds the learning place of another subject's goal (issue
#216, §2.4). An exam that can be evaluated
binds what "continue" starts, with and without AutoPilot. A subject the
learner names is published and can be started in both cases (Product Owner,
26 November 2026): AutoPilot decides who chooses the next goal, not whether
another subject may be chosen. A subject whose next step is the goal
already in progress is not published as a choice (for example a foundation of
another subject that the first request for this subject started): a switch
that changes nothing is refused, and the status must not offer it. Open: the focus that a former exam activation
stored still bounds the ordinary frontier of a plan that became outdated,
until the learner continues; resume and subject choice work. Telling such a
focus from a chosen one needs stored provenance of the focus. The check costs
about four times as many compatibility evaluations per coach context for a
learner who follows a plan with an exam day; reuse within one call needs the
complete list of its inputs first.
The selected exam roots use the ordinary Level 3 focus rules above. In normal
mode an outside prerequisite must not turn this induced graph into an empty
frontier; internal prerequisites still determine the next eligible goal.
See `docs/concept/runtime-workflows/exam-preparation-planning.md`.

Optional external learning materials belong to a separate content layer:
packages reference canonical goal IDs; canonical goals must not acquire provider
or package dependencies. Learner package selection is persisted separately from
curriculum scope, plans, focus and mastery. No selection, unavailable material or
provider outage may block learning. Source evidence and existing QS-bound goal
visualizations remain distinct and unchanged. See
`docs/concept/skill-graph/content-integration.md` for the architecture and the
controlled Physik Libre link-only pilot. Material links are untrusted references,
not coach instructions, proof of reading, mastery or an AI-use license. Never send
learner identifiers, progress or chat content to a material provider. Material
selection is a normal Cockpit setting under the existing SkillPilot-ID access
model: the system intentionally does not distinguish the learner from another
holder of that ID. Do not add a separate content credential, per-profile grant,
operator approval or teacher identity system. Keep the ordinary active-profile
and writable-session checks, revision conflict protection and separate selection
state. Content support is available by default; the global operational switch
`SKILLPILOT_CONTENT_ENABLED=false` may disable it without blocking learning.
Package selection remains explicit and empty for a new profile. This Product
Owner clarification of 21 September 2026 supersedes the original PoC's additional
configuration-capability requirement; it does not publish or deploy an update.

Layer B describes, for a fixed Layer‑A graph, the **state of a concrete learner** (or group):

- For each learner ℓ and atomic goal g:
  - `mastery_ℓ[g] ∈ {0,1}` as in Section 4: mastered or not mastered.
- **SRS/memorization goals** use the same binary outcome, computed from
  card-level review data under the memory workflow and **not** manually set
  by a learning coach or LLM. The implementation boundary in Section 4 applies.
- Optional:
  - history of visited goals, tasks, timestamps,
  - teacher comments / annotations,
  - learner preferences (z. B. „mehr Stochastik“, „erst Analysis abschließen“).

Navigation support on Layer B should:

- Use the **Frontier** definition (Section 5) to propose “nächste sinnvolle Lernziele”:
  - only suggest unmastered atomic goals with satisfied effective prerequisites
    under the selected normal or strict scope mode,
  - use weight or learner preferences to prioritize those available goals.
- Allow both:
  - *guided* navigation (Lehrer:in wählt Ziele aus, Frontier dient als Check),
  - *self-directed* navigation (Lernende sehen Frontier + Kontext, wählen selbst).

Implementation-wise:

- Layer B is **per-learner data** and should be persisted separately (database, files, …).
- The backend persists learner goal results; a frontend `mastery` map is a
  projection of those results, not a separate source of truth.

**Persisted learner goal results are the sole source of achieved-goal progress
throughout the application**, including Cockpit, goal tree and teacher planning.
The former manual teaching-coverage/attestation model is retired: do not collect
or present a separate `Unterrichts-IST` as progress, require a teacher to confirm
already stored results, or use legacy coverage records as an achievement source.
Existing local records may remain for compatibility; this decision does not
authorize their deletion or any mastery, learner-plan or backend mutation.
Read-only learner/subject progress uses current authoritative personalized
target IDs and stored results. A plan baseline fixes scheduled work, not current
achievement. Plan-goal set **G** and the complete Personal Curriculum target set
may differ (for example through prior knowledge or selected scope); name the
scope and use the same result/atomicity rules, rather than forcing unequal
scopes to have equal counts. An orientation completion is counted consistently
where that goal is in scope, without calling it subject-matter mastery. Missing
or stale result data must be shown as unavailable, never as zero achievements.

Learning-plan status is backend-owned on the learner's persisted **DAY or WEEK**
basis (default WEEK; Europe/Berlin, Monday through Sunday). Each stable subject is
balanced independently over the same fixed, deduplicated plan-goal set; prior
knowledge is excluded and later mastery remains in that set. Current-period
completion events cover the period quota first, and advance work can cover it
as well. No cross-subject balance or overall direction is permitted. Cockpit
renders the backend's exact localized per-subject status parts; chat and learner
planning use the exact localized `status.text`; the active-goal announcement is
separate and appears once when teaching begins.
In Cockpit Plan mode, two subject-specific dials additionally use backend-owned
period completion, net balance, scale and needle positions; the client does not
recalculate them or replace the authoritative status text. The typical scale
amount is derived from positive quotas of the merged subject plan as specified
in the concept below. In the learner-facing dials, completed period work is
blue and open work gray; the cumulative scale is clearly red for strong
backlog, neutral gray near the plan and green for advance work. The needle and
status text also carry the meaning. This later product-owner design decision
supersedes the interim all-blue palette.
The learner-facing Today panel shows the active goal as information but has no
duplicate settings or "continue learning" button; settings remain in the goal
sidebar and the learning content is rendered separately below the panel.
Automatic plan reconciliation and handoff stop when the applicable period quota
is met; further work requires an explicit learner request. A valid active goal
remains available. **A plan guides and prioritizes learning; it must never prevent
learning.** An explicit continuation request prioritizes reachable due work, then
other reachable targets in the Personal Curriculum, even without a quota,
backlog or usable schedule. Preserve requested pauses, prerequisites and actual
mastery. Never infer completion dates from `mastery.updated_at`, imports or current
mastery snapshots. Unreliable plan or completion data must remain explicitly
unevaluable. The binding calculation, data and presentation contract is
`docs/concept/didactic/unified-learning-plan-status.md`; the former daily-quota
contract is superseded.

The **4 November 2026** completion correction also governs plan accounting:
first reconstruct global effective mastery M_eff from explicit results and
fixed valid recognition contracts, independent of today's plan/focus selection.
Then intersect with the fixed, subject-specific plan baseline G:
`I = |G ∩ M_eff|`. Each goal counts once. A later open exam does not remove an
already recognized prerequisite. Local learning-unit recognition and global effect are
separate from the plan's date mask; never calculate recognition just inside G.

The Cockpit preference “Nur explizit erreichte Lernziele zählen” defaults to off
and limits plan IST to `|G ∩ M|` when selected. It changes counting only, not
competence, prerequisite satisfaction or exam access. Daily/weekly fulfillment
H remains based exclusively on genuine dated explicit completion events in
both modes. Implicit recognition creates neither fake events nor mastery rows.
An explicit result later acquired for an already recognized goal cannot add a
second goal to total IST; any period event still follows its ordinary contract.
Missing recognition data must be reported, not interpreted as zero or restored
from the retired preparation-discharge rules. Existing implementation evidence
is historical and does not establish conformance to the new contract.

### 10.3 Layer C – LLM-/MCP-Integration

Layer C connects the skill graph and learner states to **LLM-based agents**.
The intended architecture:

- An MCP server (or a set of servers) exposes:
  - **read access** to Layer A:
    - list of goals, neighborhood of a goal, themenfeld/phase filters, frontier computation primitives,
  - **read/write access** to Layer B:
    - get/set mastery for learner ℓ and goal g,
    - log that a task was attempted / solved,
    - derive learner-specific frontiers or summaries.
- MCP clients (e.g. ChatGPT with MCP support) connect to this server.  
  The LLM (e.g. GPT‑5.1) acts as:
  - navigator on the skill graph (“Welche Ziele passen als nächstes?”),
  - didactic assistant (Erklärungen, Aufgaben, Reflexionsfragen),
  - broker between learners/teachers and the underlying data.

Key principles for Layer C:

- The LLM **does not own the ground truth** about goals or mastery:
  - it always reads/writes via MCP tools/resources,
  - it respects `requires`/`contains` constraints coming from Layer A.
- The same provider-neutral application behavior should be reusable by
  conversational UIs and other services. External MCP/Action contracts remain
  provider-specific because authentication, context recovery, tool schemas,
  widgets, and retry semantics differ. Do not force them into one universal
  `submit_turn` or one-size-fits-all schema.
- The strategic public OpenAI coach channel is one durable provider-hosted
  plugin (`skillpilot-coach`; 19 October 2026 decision in §0), not one plugin
  per language or package major. It combines one language-neutral English control-plane skill
  with the corresponding language-neutral MCP server submitted directly for
  review. A local or
  workspace pilot may map an already registered MCP connection through
  `.app.json`; that compatibility wiring is not the public MCP submission.
  Learners can use the model under the provider's free access or fixed-price
  consumer subscription without SkillPilot paying metered inference costs. The
  plugin packages and distributes the capability; the skill controls repeatable
  dialogue and tool orchestration; the MCP server exposes live data,
  authentication and controlled actions; SkillPilot owns all fachliche state,
  authorizes every domain mutation, and exposes only passgenaue
  provider adapters. The backend-selected learning session language controls
  every learner-facing payload and response. A first-party SkillPilot model orchestrator is not
  the target while this direct-provider-billing requirement remains hard.
- The multilingual OpenAI MCP App separates two server-owned bindings:
  - OAuth 2.1 authenticates the registered confidential App connection.
  - An independent, absolute 24-hour learning session addresses one learner for
    fachliche tool use. It is created anew only by `Lernen starten` in the
    first-party SkillPilot UI after permanent-ID, provider-notice, curriculum,
    stage, subject, course-profile and personalization configuration there. It
    is never extended by OAuth refreshes or MCP calls, enters the provider flow
    only in the short prepared start message, and is passed unchanged as
    `learningSessionId` to every fachlicher MCP call. OAuth alone never chooses
    the learner, and the permanent SkillPilot ID never becomes an MCP argument.
  OpenAI attaches the OAuth bearer token to MCP requests automatically. The
  backend requires both proofs and resolves the learner only through the
  learning-session mapping. Because ChatGPT exposes no stable conversation
  identifier for this contract, `learningSessionId` is explicit application
  state, not a provider-conversation or MCP-transport session.
- Guided curriculum personalization is an explicitly authored entry protocol,
  not a projection of the skill graph:
  - a curriculum root may declare a versioned top-level `personalizationFlow`;
  - stages, groups, order, cardinalities, landscapes, and filter sources come
    only from that flow and the referenced landscape metadata;
  - `contains`, `requires`, frontier, applicability, composition views, tags,
    labels, subject names, jurisdictions, and hard-coded IDs must never invent
    a personalization decision;
  - an absent flow means no mandatory guided personalization; a malformed
    authored flow fails closed;
  - first-party authored-flow hosts submit the currently published opaque
    `optionId` unchanged. Labels are presentation only and are never mutation
    keys; the OpenAI V1 coach does not mutate this Level 2 configuration;
  - if a group has met its minimum but not its maximum, the plan publishes an
    opaque `COMPLETE_GROUP` action; only this action, or reaching the maximum,
    closes that concrete group instance. Optional groups use the same action
    to close with zero selected values;
  - provider projections expose the current decision label plus
    `minSelections`, `maxSelections`, and `selectedCount`; adapters must not
    infer cardinality or completion from labels or transcript wording;
  - mutations re-resolve the active flow under the learner row lock and persist
    only the selected landscape plus its exact authored filter;
  - a selected landscape outside the old graph closure is usable only when a
    valid active flow explicitly offered it. Arbitrary persisted configuration
    must never expand the runtime landscape set.
  Neutral, synthetic multi-stage contract tests are required so a concrete
  Hessen, Mathematik, or course-profile example cannot become runtime logic.
- Every normal model-facing learner state must pass through the shared safe
  projection: no permanent SkillPilot ID or copy-source IDs, and no exam solution,
  passing threshold, source-artifact path, or scoring rubric.
- Released exam evaluation material is a separate, explicitly authorized backend
  use case. Legacy provider-hosted chats enforce answer-before-evaluation only by
  instruction. Target MCP Apps must use a widget-backed
  `start -> submit -> receipt -> evaluate -> record` attempt so the backend can
  prove submission before releasing protected evaluation material.
- For new or revised SkillPilot assessments with multiple points or scoring steps, use a
  passing score below full marks. It must suffice on its own. In subject review,
  grade a submission that demonstrates the core despite a minor slip and a
  submission missing a capability claimed as demonstrated. The former must
  be able to pass and the latter must fall below the threshold. Adjust the
  task, rubric weights or coverage if these checks disagree. Count clear
  evidence wherever it occurs in the submission. Charge a mistake only to
  criteria whose evidence it actually affects.
- Exam grading is criterion-based, not an exact match against the released
  solution. The solution is a non-exclusive reference; subject-correct equivalent
  results, representations, permitted rounding, explanations, and alternative
  methods receive equal credit unless the task or rubric explicitly requires a
  particular answer form; explicit requirements remain binding. Exam submissions
  are graded conclusively without follow-up questions. Providers identify
  illegible work as such and score only reliably visible evidence; they must never
  invent a specific subject error from unreadable handwriting or image content.

In the long run, multiple landscapes (different Fächer, Curricula, Sprachräume) can live in Layer A,  
while Layer B maintains separate mastery maps per learner and landscape,  
and Layer C provides a **unified, sprachbasiertes Interface** auf diese Strukturen.

### 10.4 File formats & persistence (PoC conventions)

To keep the architecture transparent and repo-friendly, we use simple JSON files during the PoC:

- **Layer A (landscapes)**
  - Stored under `curricula/` (e.g. `curricula/<...>/json/<file>.json`; canonical German Gymnasium subjects under `curricula/DE/Gymnasium/canonical/`).
  - Root curricula are explicitly listed in `curricula/curriculum_manifest.json` and validated in CI.
  - In the current repo they are maintained directly as committed JSON files; there is no `export:landscape` pipeline at the moment.
  - Fields follow `SkillLandscape` / `LearningGoal` in `app/src/landscapeTypes.ts`; the backend mirrors these structures in its landscape loader types.
  - `shortKey` is an optional ASCII identifier for cross-layer references. Current committed landscapes may still omit it, so runtime code must tolerate deterministic fallback derivation from `id`.

- **Layer B (learner state)**
  - Conceptually this can be represented as `learners/<learnerId>.json` in a file-based PoC.
  - Current implementation in this repo persists learner state in the backend and also uses browser-local prototype state for some UI flows; there is no committed `learners/` directory in the repository today.
  - Schema draft (if file-based snapshots are used):
    ```json
    {
      "learnerId": "alice",
      "landscapeId": "hessen-math-upper-secondary",
      "mastery": {
        "math_go": 0.0,
        "e_rate_avg": 1.0
      },
      "meta": {
        "lastUpdated": "2025-03-01T12:00:00Z"
      }
    }
    ```
  - Runtime/API calls currently use goal IDs / goal keys as returned by the backend.
  - If `shortKey` is available in a landscape, it is a good human-readable external reference, but consumers must handle missing `shortKey`.
  - During the PoC we can load/save these JSON files directly. Later they can move into a database or service, but the schema should remain stable so MCP tools/users can rely on it.

- **Layer C (MCP resources/tools)**
  - MCP resources should point to specific landscape or learner files (e.g. `resource:skillpilot/landscape?hessen-math-upper-secondary`).
  - MCP tools (`get_frontier`, `set_mastery`, etc.) should internally operate on the JSON schemas above. They should never assume a particular curriculum language; all metadata fields use US-English so other landscapes can be added with different locales (German, English, …).

These JSON conventions let us run the full SkillPilot proof-of-concept without additional infrastructure, and they keep the project open to future landscapes, languages and persistence layers.

### 10.5 Canonical Gymnasium convergence (transition strategy)

For German Gymnasium curricula, the long-term target is a **canonical competence layer per subject** that spans Sekundarstufe I and Sekundarstufe II and can be viewed through state-specific curriculum filters.

Practical rollout rules:

- Do **not** duplicate canonical goals per Bundesland.
- Keep existing state-specific landscapes alive during transition as **legacy views**.
- The convergence started from the Hessen upper-secondary source tree. That tree is retired and must stay absent from the active repo; its retained evidence lives under `curricula/DE/Gymnasium/input/HE/`, and the canonical layer under `curricula/DE/Gymnasium/canonical/`.
- For Sekundarstufe I, use **G9 year levels 5-10 as the first canonical reference grid**. If source materials come from tracks with different total duration such as G8 vs G9, normalize them initially onto the matching year-level buckets instead of creating separate canonical G8 and G9 goal sets.
- When legacy source material must survive the migration outside the canonical graph, keep it **bundeslandspezifisch** in DE-level retained-asset lanes. This applies not only to `abi/`, but also to source snapshots, curriculum-owned input bundles, exam blueprints, release notes, and similar state-owned materials.
- Treat retained state-owned source JSON under paths such as `curricula/DE/Gymnasium/input/HE/upper-secondary/source-json/` as frozen source evidence; do not rewrite those snapshots just to host canonical convergence.
- Use a **small mapping layer** from legacy goal IDs to canonical goal IDs instead of introducing a large new abstraction stack too early.
- When a Bundesland must be represented explicitly in metadata, filters, overlays, or APIs, use ISO 3166-2 codes such as `DE-HE` and `DE-BY`.
- Place canonical Gymnasium subject landscapes on a Germany-level path, not under a single Bundesland subtree; source ownership and canonical ownership should stay visibly separate in the repository layout.
- When different Bundeslaender or duration models (`G8`/`G9`) need different learner-facing upper tree shapes for the same canonical subject graph, prefer separate scope-specific composition-view files over runtime reparenting or duplicated atomic goals. Use `scope.durationModel` only as a projection discriminator; do not create separate canonical G8/G9 goal sets.
- Use a didactically closed **subtree** as the primary migration unit; operational states are `legacy_frozen`, `subtree_adopted`, `cutover_ready`, and `legacy_view_retained`.
- The existing repository directory layout such as `curricula/DE/HE/...` may remain unchanged during transition; path segments are not the canonical public identifier contract.
- Keep Custom GPT / MCP / API contracts as stable as possible; translation between legacy and canonical layers should happen in backend/runtime logic, not in prompt logic.
- Preserve **multi-subject navigation** and allow selected cross-subject `requires` edges where didactically justified, e.g. Mathematik -> Physik.
- Prefer one DE-level school root such as `Gymnasium (DE)` in learner-facing curriculum selection, with subject landscapes as child modules.
- Keep course-level filters such as `GK` / `LK` on the child subject landscapes.
- Put Bundesland filters such as `DE-HE`, `DE-BY`, and `ALL` on the shared DE-level root and propagate them runtime-side into the selected canonical child landscapes.
- Target runtime filtering for canonical Gymnasium should converge toward compiled node-level `applicability` metadata derived from mappings, provenance, and validated filtered-graph rules, rather than depending permanently on recursive runtime inference.
- For a resolved Gymnasium learner-facing scope, the preferred steady-state artifact is a compiled single-occurrence tree projection derived from a reviewed composition view plus canonical subtree expansion.

Operational consequence for Sek I:

- Preserve the original source labels such as `G8`, `G9`, or state-specific year naming in provenance, mapping files, and archived input material.
- But keep the first canonical authoring and migration target aligned to year levels `5`, `6`, `7`, `8`, `9`, `10`.
- Where G8/G9 matters for a learner-facing Bundesland view, carry it as `durationModel`/`durationModels` in source-extraction metadata and source registries, and as `durationModel` in goal placement contexts and composition-view scopes.

Operational consequence for retained assets:

- If a file or directory is kept because it remains relevant after canonical cutover, archive it under a DE-level state lane such as `curricula/DE/Gymnasium/input/HE/...` or `curricula/DE/Gymnasium/input/BY/...`.
- Treat the retained Hessen `abi/` assets under `curricula/DE/Gymnasium/input/HE/abi` as the model example for this rule, not as a special one-off exception.
- For official curriculum sources, commit the structured reference and extraction state, not necessarily the original PDF/HTML working copy. `sourceDocument`/`sourceDocuments` entries with official HTTP(S) URLs, titles, and roles are the durable source-of-truth in Git; local PDFs/HTML files are cache/work artifacts for extraction and may remain ignored by `.gitignore`.
- A green source-readiness state means the source situation is explicitly decided for every claimed scope dimension (Bundesland, subject, Sek I/Sek II, and G8/G9 where relevant), the official reference is usable, and any local working copy needed by the current pipeline can be reproduced or is present locally. It must not mean "the PDF is committed to Git."

Operational consequence for human-readable source rationales:

- A generated source rationale is a view over existing provenance evidence, not a new source of truth.
- Long-term explainability covers every learning goal and every direct `requires` / `contains` relation in a knowledge landscape.
- Relation rationales may explain a direct source statement, a reviewed mapping decision, a derived graph-modeling rule, or a didactic sequencing decision; do not pretend every edge is a direct curriculum quote.
- Prefer the classic reviewed source route first: canonical goal -> mapping review decision -> source extraction -> official source document.
- MEM/FWU SPARQL evidence may be added as a secondary or future primary route only with explicit route status such as consistent, review-needed, unavailable, or source-version-gap.
- Public source-rationale text should explain how to reach the original source and why the mapping supports the SkillPilot goal, while avoiding long copied source passages.
- GPT/MCP integrations must retrieve and summarize structured rationale evidence instead of inventing provenance.
- Reference: `docs/concept/skill-graph/human-readable-source-rationales.md`.

Detailed rollout plan:

- `docs/concept/skill-graph/canonical-gymnasium-rollout.md`

---

## 11. SkillPilot ID and privacy model

SkillPilot is designed to work in school contexts but should also scale to **any subject, level and region**.  
To keep the architecture simple and privacy-friendly, we separate:

- **Curriculum data (Layer A)** – public, static landscapes,
- **Learner state (Layer B)** – per‑learner mastery and history,
- **Language models / tools (Layer C)** – stateless compute that only see what they need.

### 11.1 SkillPilot ID – pseudonymous learner key

The SkillPilot server should treat every learner as a **pseudonymous profile** identified only by a server-generated key:

- `skillpilotId` – random, opaque token (e.g. 128‑bit, URL‑safe string).
- The server stores for each `skillpilotId`:
  - the learner’s mastery map per landscape,
  - optional history and technical metadata (`createdAt`, `lastUpdated`),
  - but **no personally identifying information** (no real name, no e‑mail, no school IDs).

Guiding principle:

- The skill graph knows only **“learner X with skillpilotId …”**, not who that person is in the real world.

### 11.2 What lives where?

**Server-side (SkillPilot backend)**

- Stores:
  - landscapes (JSON files under `curricula/`) – public curriculum-level descriptions,
  - learner state per `skillpilotId` – pseudonymous mastery and history.
- Does **not** store:
  - names, nicknames, e‑mails, or other PII.

**Language model / SkillPilot Learning Coach**

- May ask for a *nickname* to address the learner in the conversation, but must
  never ask for, display, or receive the permanent `skillpilotId` through an
  external AI adapter.
- The current OpenAI MCP App never receives the permanent
  `skillpilotId`. `Lernen starten` inserts a newly created
  `learningSessionId` automatically into the prepared start message, and
  ChatGPT passes it unchanged as a required argument to every fachlicher tool
  call. OAuth authorizes the registered App connection; the backend resolves
  the learner only through the independent learning-session mapping, never
  through an OAuth subject alone. The coach must not ask the learner to copy,
  re-enter, or repeat the session value.
- The Claude Connector v1 follows the same separation with its own
  provider-isolated sessions: connector OAuth is transport-only, and the
  learner is resolved solely through the current first-party `spc_` learning
  session passed unchanged as `learningSessionId`. The Gemini controlled
  integration likewise addresses the learner only through its own `spg_`
  learning sessions (§12.2). A session of one provider lane is never accepted
  by another.
- The dormant legacy Claude beta adapter (`/api/claude/mcp`, disabled by
  default) resolved an authenticated opaque OAuth subject internally and had
  neither `skillpilotId` nor OAuth credentials as model tool parameters. It is
  not the active Claude lane.
- German, English and later supported interaction languages use the same App
  registration; there is no per-language registration. Widget-only selection references may be returned
  in tool-result `_meta`, but must never appear in user-visible content or
  model-visible `structuredContent`.
- Provider-neutral backend services may use the SkillPilot ID internally after
  the provider-specific trusted temporary context has been resolved. For the
  current OpenAI MCP App, this resolution happens only through the
  explicit learning-session mapping under a valid OAuth-authorized App request,
  not through the OAuth subject. That internal implementation detail must not
  leak into the external model context.

**User-local (browser / ChatGPT UI)**

- The learner is responsible for:
  - keeping their `skillpilotId` somewhere safe (e.g. in the browser, a notes file),
  - deciding which nickname they share with the learning coach or teacher.
- The current MCP-App transcript may contain the automatically inserted
  `learningSessionId` in the prepared start message. It must not contain the
  permanent `skillpilotId` or any additional access or technical selection
  credential, and the coach must not repeat the learning-session value.
  Human-readable learning-goal IDs may still be shown when they are
  intentionally part of the learning product rather than access credentials.
- The interim Custom GPT keeps its temporary token inside Action context after
  start-code redemption. Only its explicitly started emergency fallback places
  the token in response footers; neither convention may be copied into MCP-App
  workflows.
- Local frontends (web GUI, notebooks, etc.) may:
  - store the `skillpilotId` in local storage or cookies,
  - remember additional preferences or display names **locally only**.

**24 November 2026.** The Product Owner decided that the learner chooses
whether the browser remembers the `skillpilotId`. The learning start asks this
at the ID field. "Secure" keeps the active access with the open tab only
(session storage; a Cockpit tab opened from that tab receives a copy).
"Convenient" stores it durably (local storage), and a later "Lernen starten"
continues with that ID without entering it. A newly entered, loaded or created
ID starts as "secure". Every ID that was created or opened is kept with the
open tab at once, so a reload cannot lose it, and "Lernen starten" in this tab
goes on with it. An ID that an earlier version already stored stays
remembered, so no learner loses a working access. A remembered ID is removed
only by the learner's own switch to "secure", by sign-out or by deletion. The
choice governs the access entry only. Cockpit caches whose keys contain the ID
(flashcard state, tree expansion) remain in local storage; cleaning them up is
an open topic.

On the same day the Product Owner clarified the learning start: the coach is
the way to learn, and the Cockpit beside it is overview and settings (skill
landscape, own results, plan status), not a second way to learn. The last
screen before the coach names every chosen value. Since 1 January 2027 each
question has a screen of its own, so no completed step stays on the page.

**25 November 2026.** The Product Owner decided that the ChatGPT Desktop start
is one click, shaped like the Claude start. "Lernen mit ChatGPT starten"
creates the learning session and opens the local chat through the app link
`codex://threads/new?prompt=…`. The `prompt` argument carries the plugin
mention and the prepared start message with its `learningSessionId`, never the
permanent ID. The link is handed to the desktop app on the learner's machine.
Copying the start message remains a collapsed fallback, because an app link
can fail without any signal to the page. This replaces the earlier form of the
same day, whose app link carried only an example text. The Product Owner
reported from a Windows test against a local backend that the chat opened with
the start message filled in; this is an observation without a trace. The start
offers the path that works best by evidence: the hint names the local Codex
chat, where the morning test loaded the goal, while Work returned `401` in
that test. A recorded successful Work run would change the hint.

### 11.3 API / Tools conventions

Distinguish trusted browser/domain APIs from provider-facing AI contracts.

Trusted browser and internal domain endpoints may use `skillpilotId`, provided it
is always treated as an opaque pseudonymous access key and never as a name or
email address. Typical browser/domain endpoints include:

  - `POST /learners` → returns a new `skillpilotId` plus initial state,
  - `GET /learners/{skillpilotId}/state` → returns unified state (Curriculum + Frontier + Goals + `stateMachine`),
  - `POST /learners/{skillpilotId}/mastery` → updates mastery and returns **new frontier** immediately,
  - `POST /learners/{skillpilotId}/scope` → sets focus (e.g. "Stochastik") and updates planned goals,
  - `POST /learners/{skillpilotId}/active-goal` → locks the current atomic goal for the learning-coach loop.

Provider-facing contracts must use derived temporary context instead:

- Interim Custom GPT: the proposed separate launcher calls
  `POST /api/ui/learners/{skillpilotId}/chat-start`; the GPT redeems the one-time
  code and then uses nine locale-specific
  `/api/ai/{lang}/sessions/{chatSessionToken}/visible/...` Actions. Values needed
  after a user turn remain in Action context, with a real retention canary as a
  release gate. The separate `visible-chat-start` route remains an explicitly
  chosen emergency relay in which the footer, current selection, full canonical
  goal ID, and Recall card IDs are visible.
- Dormant legacy Claude beta adapter (`/api/claude/mcp`;
  `skillpilot.claude.enabled=false` is its master state): the transport
  authenticated an OAuth connection subject and resolved it inside the backend.
  It is neither the active Claude lane nor a release path; leave the dormant
  code untouched unless its cleanup is explicitly decided.
- Claude Connector v1 (`https://mcp-claude.skillpilot.com/mcp`): connector
  OAuth, including optional `offline_access`, is transport-only. The shared
  first-party start creates a fresh opaque `spc_` learning session valid for
  exactly 24 hours only after the learner explicitly chooses Claude; every
  tool, including the app-only card-review tool, requires that unchanged
  `learningSessionId`. OAuth refresh never mints, renews or extends it, and the
  model never supplies a learner ID.
- Gemini controlled integration: the separate `gemini-v1` adapter uses its own
  `spg_` learning sessions with an absolute 24-hour lifetime and a one-hour
  action guard; see §12.2 for its limited acceptance status.
- Current multilingual OpenAI MCP App line `SkillPilot Coach v1`: OAuth authorizes the fixed registered App
  connection but does not select or identify the learner. `Lernen starten`
  atomically creates a new independent learning session with an
  absolute lifetime of at most 24 hours and inserts its
  `learningSessionId` into the prepared start message. Every fachlicher tool
  requires both a valid OAuth-authorized App request and exactly that current
  `learningSessionId`; the backend selects the learner only through the
  learning-session mapping. OAuth refresh, tool calls, retries, and ChatGPT
  reconnects must not extend the learning session. Before every new
  session-bound read or write, the backend requires at least `PT1H` of remaining
  absolute validity. Exactly one hour remaining is valid; less than one hour
  returns `SESSION_RENEWAL_REQUIRED` before the fachliche operation executes.
  A retry of an already committed write with the same tool name, canonically
  identical arguments, and the same `clientRequestId` may replay its stored
  result only while the session still has at least `PT1H` remaining, its pinned
  workflow and curriculum versions remain available, and its completed
  `stateVersion` is still the learner's current canonical revision. That replay
  performs no operation and no second mutation. Missing, invalid, or expired sessions
  return `SESSION_REQUIRED`, and unavailable pinned workflow or curriculum
  revisions return `SESSION_VERSION_UNAVAILABLE`. None is an OAuth failure.
- At the start of every learner turn, `get_skillpilot_context` must succeed in
  that assistant turn. Call it only once in that learner turn: after a
  successful context read, do not poll it again between steps of one
  server-owned workflow; after one successful state-changing call, its complete
  successor result is authoritative for the remainder of the same assistant
  turn and must not be redundantly reloaded.
- The OpenAI V1 model contract has no sessionless start tool, provider-side
  SkillPilot-ID input, or in-chat renewal. Without a current
  prepared start message, the coach gives only a short localized instruction
  to configure SkillPilot at `https://skillpilot.com/` and use **Lernen
  starten**, then stops. This is the sole locale exception: with no prepared
  session or context, it uses German for a German conversation and English for
  an English conversation only for that fixed instruction; this does not set a
  session locale. On `SESSION_REQUIRED`, `SESSION_RENEWAL_REQUIRED`, or
  `SESSION_VERSION_UNAVAILABLE`, it outputs `instruction` unchanged. If only
  `instructions` is available, it selects the exact entry using the last
  authoritative `communicationLocale`, otherwise the current conversation
  language. It includes the exact `startUrl` only if the selected instruction
  does not already contain it, gives no fachliche response, and neither retries
  the old session nor reconnects OAuth. The first-party UI creates a fresh
  session and opens a new chat.
- The first-party endpoint
  `POST /api/ui/learners/{skillpilotId}/openai/v1/launch` accepts the optional
  live-test-only JSON field `diagnosticSessionTtlSeconds` only while
  `SKILLPILOT_OPENAI_COACH_V1_DIAGNOSTIC_SESSION_TTL_ENABLED=true`. Its integer
  value must be between `3601` and `86400` seconds inclusive and must not exceed
  the normal `PT24H` learning-session lifetime. It affects only the independent
  session created by that one request; the next request without the field uses
  `PT24H` automatically. Prefer `3660` seconds for an approximately
  one-minute transition across the `PT1H` action guard or `5400` seconds for a
  90-minute soak. Never lower the global learning-session TTL for this test, and
  disable the diagnostic gate again after the live check.
- Under the 19 October 2026 decision (§0), the durable public OpenAI MCP
  endpoint and its exact OAuth Resource/Audience are both
  `https://mcp-openai.skillpilot.com/mcp`; current source binds this origin.
  Protected-resource metadata is published at the RFC 9728 path-insertion URL
  `https://mcp-openai.skillpilot.com/.well-known/oauth-protected-resource/mcp`,
  and the OpenAI domain challenge is scoped to the same dedicated host. The
  OAuth issuer `https://skillpilot.com/api/openai/v1` and the internal V1
  adapter are unchanged. Exactly one Resource/Audience is active; no public
  compatibility alias, redirect or dual audience exists. After the coordinated
  cutover the former host `mcp-coach-v1.skillpilot.com` fails closed with `404`
  like `mcp-coach-v2.skillpilot.com` through `mcp-coach-v9.skillpilot.com`,
  including discovery and domain challenge. Published Git beta packages that
  name the former host stay immutable history. Whether production has performed
  the cutover is an operational fact that source does not prove; see
  `docs/deploy/openai-stable-origin.md`. Earlier
  `mcp-coach-de-v*` and
  `mcp-coach-en-v*` names were unpublished local infrastructure and are not
  compatibility routes. The current V1 tool contract binds exactly two
  active, hash-bound MCP Apps resources: the image-only goal renderer and the
  interactive memory-practice launcher. Previously advertised image hash URIs
  remain byte-identically readable as passive resources. The unpublished
  provider-side start tools, resources, widgets, and runtime services are
  removed. Ordinary
  coaching, selection, mastery, Verified Recall, and exam flows remain normal
  MCP/chat flows without UI bindings; the memory-card review write is app-only
  and has no output template of its own.
- OAuth activation is independent per client profile, as authorized by the
  Product Owner on 11 September 2026. `chatgpt-cimd-jwt` requires the exactly
  pinned ChatGPT CIMD and `private_key_jwt`; the existing confidential Basic
  connection may remain as the explicit `chatgpt-basic-transition` profile.
  `chatgpt-native-cimd-public` additionally supports the uploaded desktop plugin
  with a pinned OpenAI native CIMD document, S256 PKCE, exact loopback callback
  host/path and a variable listener port. It uses the same V1 resource and
  issuer, with separate profile provenance and refresh-token rotation. `none`
  is the public client's token-endpoint method, not anonymous MCP access.
  `claude-cimd-public` is an authorized production beta using public CIMD,
  Authorization Code and S256 PKCE, not confidential client authentication.
  `claude-custom-confidential` and `claude-anthropic-held` use dedicated secret
  clients with an explicitly selected Basic or POST method. Only the latter
  requires Anthropic provisioning. Real host and intended installation-path
  acceptance are required separately for every production profile; manufacturer
  inquiries never block unrelated accepted profiles. No failed confidential
  authentication may fall back to a public profile, and there is no open DCR.
  The former global `SKILLPILOT_OAUTH_AUTHENTICATED_CLIENTS_REQUIRED=true`
  override is rejected with migration guidance. The historical database floor
  is retained as an old-binary barrier, not as an all-provider secret requirement.
  Drain pre-policy binaries during migration. Authorization provenance remains
  bound to its profile through MCP access, including public grants. Only exact
  existing Basic-transition grants may remain unmarked without being upgraded.
  Public refresh rotation includes durable reuse detection and token-family
  revocation. Retired revisions cannot be reactivated: a rollback to accepted
  configuration uses a new policy revision and new grants, never weaker checks.
  Assertion replay protection is atomic and durable across instances.
  This authenticates the OAuth host client, not plugin bytes, a particular
  plugin execution, or the learner. Learning-session authorization remains
  independent. Secrets never belong in public plugin packages. Activation,
  rotation, external provisioning and real-host evidence are documented in
  `docs/deploy/oauth-client-authentication.md`.
- The dedicated V1 edge requests ChatGPT's OpenAI-managed client certificate
  only for transport authentication; OAuth and the learning session remain
  mandatory and independent. Trust only the published OpenAI Root and
  Connectors intermediate CAs, client-authentication EKU, and exact SAN
  `mtls.prod.connectors.openai.com`; never pin a rotating leaf. The root-owned
  edge has only `observe` and `enforce`: `observe` accepts an absent certificate
  temporarily through to OAuth while recording only `OBSERVE_NO_CERT`, but
  always rejects an invalid presented certificate; `enforce` accepts external
  `/mcp` traffic only as `VERIFIED`. A certificate-less `LOCAL_OPERATOR` lane
  may exist only for an actual loopback socket peer. Never derive it from
  `X-Forwarded-For`, a request header, URL, query, or shared secret. Public
  protected-resource metadata and domain challenge remain certificate-free.
  The backend mode and root-owned nginx mode must match fail-closed. The
  hosted release's certificate acceptance remains a separate transport check;
  the authorized native desktop integration uses `observe` because that client
  does not supply the hosted OpenAI certificate. No certificate result replaces
  OAuth or a learning session.
- OpenAI MCP uses one App, public tool catalog, endpoint and
  registration for all languages; since the 19 October 2026 decision that
  identity also stays stable across package majors (§0). Plugin metadata, skill
  instructions, tool names, descriptions, schemas and stable machine values use
  neutral English. The backend pins the interaction language in the learning
  session and returns learner-facing payloads in that language; the model must
  communicate exclusively in that session language and must not infer it from
  the English control plane or host locale. Direct widget choices
  and answer submissions use app-only tools; later model turns reload current
  state through fachliche tools that also require the unchanged
  `learningSessionId`. Learner identity comes from the backend-owned
  learning-session mapping, not OAuth or conversation memory.
- Any new provider adapter must define its own minimum data projection and
  authentication/context boundary. Do not expose the permanent SkillPilot ID just
  because an internal facade accepts it.
- The SkillPilot Claude Connector v1 is a provider-isolated remote-MCP lane at
  `https://mcp-claude.skillpilot.com/mcp`. Its OAuth connection, including
  optional `offline_access`, is transport-only and never selects a learner:
  every tool requires the lane's own current `spc_` learning session as
  `learningSessionId`, and it never accepts or exposes an OpenAI
  `learningSessionId`. Its base surface contains exactly fourteen tools
  (`ClaudeV1Contract.ALL_TOOL_NAMES`) and two content-addressed MCP Apps
  resources: the approved active-goal visualization and private normal memory
  practice. `choose_skillpilot_completion_route` and
  `confirm_skillpilot_completion_contract` are published additionally only
  while the backend completion workflow is available; the connector runbooks
  describe the fourteen-tool base surface. Normal-practice card
  fronts, backs and review capabilities stay in component-only metadata; the
  review tool is app-only, updates only the exact displayed card's repetition
  schedule and never changes mastery. Normal practice remains separate from
  strict Verified Recall. Learner-facing Claude responses translate tool
  results into the learning goal, feedback and next step and do not expose
  revisions, graph fields, capabilities or QA terminology unless the user asks
  an explicit developer or diagnostic question. The Claude plugin bundles the
  same remote MCP server with a provider-specific Skill; it is a separate
  distribution lane, not a second service or identity. Plugin, skill and
  connector together are the offering for Claude (7 December 2026, §0.1).

LLM/learning-coach prompts should reinforce that:

- Nicknames are for **conversation only**.
- The permanent SkillPilot ID is never requested or exposed by an external AI.
- Persistence uses a valid OAuth-authorized App request plus the backend-owned
  mapping of the current `learningSessionId`. The prepared start message
  transports that temporary reference automatically; the learner never copies
  or re-enters it, and the permanent SkillPilot ID never enters the
  conversation.
- Since 24 November 2026 every Claude-lane coach tool carries
  `destructiveHint: false`. Claude checks a tool that its connector marks as
  destructive before every call, even when the learner set it to "Always
  allow". That check refused `set_skillpilot_mastery` after a passed exam
  until the learner asked for the save in the chat. No coach tool deletes
  learner data; mark a tool destructive only if it does. A standing request to
  save in the prepared start message was tested in the real host and did not
  help. The ChatGPT lane differs since plugin 1.2.3, because its host asks
  the learner where Claude's refused (see "ChatGPT Coach 1.2.3" in the
  product decision of 1 December 2026 near the top). Details:
  `docs/deploy/claude-connector-v1-concept.md`, section 8.3.

---

## 12. AI Agent Integration (OpenAI MCP Apps, ChatGPT fallback, Claude & Gemini)

SkillPilot keeps its learning-state decisions provider-neutral in the backend and
uses separate provider-specific adapters. The ordinary learning start offers
three lanes with isolated provider sessions over the same saved learning
record: Claude (Connector v1), ChatGPT Desktop (Beta) and Gemini (Beta). The current multilingual OpenAI
channel is the provider-hosted MCP App with a chat-first tool contract,
one bounded read-only image-only MCP Apps UI result, and one independently
bound memory-practice UI result; its target packaging
combines that registered connection with a language-neutral English control-plane skill as
documented in
`docs/concept/runtime-workflows/skillpilot-owned-coach-architecture.md`. The
interim Custom GPT remains a separately tested compatibility channel and must
stay isolated from the MCP-App implementation; its visible session mode is only
an emergency fallback.

The billing boundary is a hard product requirement: the learner uses the model
under the provider's available free access or fixed-price consumer subscription.
SkillPilot must not make or relay a metered model-API call for this coach path.
The provider owns model inference and the free conversational turn; SkillPilot
owns only the authenticated domain state and deterministic application tools.
Under the current OpenAI App guidelines, the published OpenAI channel must not
explicitly target children under 13. Do not infer age from grade or curriculum;
exclude that age group from this provider channel unless a later authoritative
provider policy and product review explicitly permit it.

### 12.1 Key Features for AI

- **Hard privacy and responsibility boundary — no chat prose into Core:**
  the coach evaluates visible learner work and independently formulates its
  feedback and success response in the provider conversation. Neither raw
  answers, reasoning, chat excerpts, summaries, assessment explanations nor
  pieces of that response may be sent through SkillPilot merely to be echoed,
  hashed, logged, or stored. In particular, `workFeedback`, `outcomeFeedback`,
  Recall `feedback`, and equivalent renamed free-text fields are forbidden in
  active coach mutation inputs. Normal mastery carries only its structured
  completion request; Recall carries only the bound per-card `passed` values;
  an exam may carry its authorized numeric score. The backend validates the
  applicable rules and confirms persistence and canonical successor facts, not
  the coach's wording. Approved server-owned labels/option payloads and opaque
  credentials are copied unchanged and are not a free-text escape hatch.
  Reject unsupported top-level and nested input fields before domain calls,
  replay hashing, or persistence. Protect the rule with schema, adversarial
  input, and persistence regression tests for every active provider. A new
  chat-content collection use case requires an explicit Product Owner
  architecture decision; a generic string, an optional field, a character
  limit, or a logging justification does not authorize it. Existing published
  artifacts remain immutable history, not authority to restore the old fields.
  Historical stored data is not deleted or exported without a separate,
  explicitly scoped decision. The canonical contract is
  `docs/concept/runtime-workflows/provider-neutral-coach-boundary.md`.
- **Canonical ChatClient/backend contract:**
  `docs/concept/runtime-workflows/provider-neutral-coach-boundary.md` is the
  single durable source for communication and new tool-design decisions. The
  ChatClient understands and formulates; the backend knows, decides,
  validates, persists, and returns the next technical action. Other
  architecture, behavior, skill, policy, and runbook documents may specialize
  this boundary but must not redefine it.
- **Backend authority:** curriculum, personalization, scope, frontier, active goal,
  allowed transitions, Mastery, Verified Recall, and exam evaluation remain
  backend decisions.
- **Deterministic orchestration boundary:** the backend owns technical workflow
  orchestration: opaque IDs, counts, order, completeness, state transitions,
  concurrency, idempotency and the exact next action. The model owns natural
  language, didactic dialogue and semantic comparison of visible learner work
  with backend-released criteria. Never encode a deterministic technical loop
  in a prompt when one server operation can validate and execute it atomically.
  For Verified Recall this means one server-sized full batch, one full answer
  release after the learner submission, a feedback and closure turn, and one
  atomic result write after learner consent. The server-provided continuation
  is followed only when the learner agreed to continue. If the terminal successor
  authorizes an image, that continuation itself owns the renderer call with
  fully server-filled image-specific arguments and then teaching; the model
  derives no cross-flow arguments.
  The plugin checker must
  reject singular per-card Recall tools, model-facing Recall goal/count inputs,
  model-supplied state or retry fields on the capability-bound write, and a
  server Recall instruction longer than the concise cross-tool invariant.
- **Target OpenAI plugin:** maintain one durable public plugin
  (`skillpilot-coach`), not one per language or package major (§0). It
  combines one neutral English coach-control skill with one
  directly submitted MCP server, versioned tool contract, stable endpoint,
  and generated submission test suite. The backend-owned
  learning session pins the interaction language; all learner-facing payloads
  arrive in that language and the model must use it exclusively. Local pilot
  packages may reference the registered connection through `.app.json`.
- **Coach-skill boundary:** coaching role, dialogue, didactic scaffolding,
  semantic evaluation, response format and bounded error behavior belong in the
  skill. Deterministic multi-step tool sequencing belongs in the backend, not
  in model instructions.
  MCP server instructions contain only short cross-tool invariants; per-tool
  conditions stay in tool descriptions; current-step instructions stay in fresh
  tool results. Authorization, state-transition and already implemented safety
  guarantees stay in backend guards. Chat-only evidence is not a hard guarantee
  until a server-side evidence or submission receipt exists. The skill is never
  a source of learner state or authorization.
- **Coach-content maintenance:** current backend/MCP contract,
  ChatClient/backend communication contract, behavioral integration,
  `SKILL.md`, and its provider-specific workflow references are the active sources.
  Keep each coach rule in one instruction location: shared rules belong in the
  entrypoint, specialized rules in a clearly routed workflow. Use a reference
  read before that workflow only when the host can reliably load it. The Claude
  exam workflow is owned directly by its SKILL.md section after a real-host
  failure to load the former reference; do not restore a mandatory `Skill` tool
  or file lookup for exams. Do not duplicate those rules in a second policy.
  Preserve assessment, privacy and state invariants when shortening instructions;
  verify realistic coach decisions as well as package integrity. The frozen
  Custom-GPT and Visible-Session packages are historical baseline or isolated
  rollback artifacts, not active parity targets; do not edit them to mirror a
  current V1 feature. Obsolete `startCode`, `chatSessionToken`, Action,
  visible-relay, and model-built deep-link mechanics never return to V1.
  After a change of the ChatGPT skill, coaching policy, server instructions or
  coach context, run the learner journeys against a local backend as CI does:
  `scripts/test_openai_learner_journeys.sh tmp/openai-submission/skillpilot-coach-<version>-submission.zip`.
  A plain Gradle run of `OpenAiDeCoachEndToEndIntegrationTest` skips the learner
  turn without `SKILLPILOT_OPENAI_TEST_ZIP` and can pass where CI fails. The
  turn's request has a limit of 200,000 bytes (181,692 on 9 December 2026).
- **MCP-App state rule:** user-facing labels and released learning content belong
  in `content` / `structuredContent`. Permanent-ID handling and Level 2
  curriculum or personalization configuration stay in the first-party WebGUI;
  V1 exposes neither their choices nor their mutation tools to the model.
  Widget-only click references remain in result `_meta` and app-only tools apply
  them directly. The
  `goalVisualization` projection is present only when the learner's default-on
  chat-visualization preference is enabled and an active atomic goal has a
  matching canonical image link. The dedicated read-only
  `render_skillpilot_goal_visualization` tool carries its dedicated
  `ui.resourceUri` and `openai/outputTemplate`; both bind the one active,
  hash-addressed image-only MCP Apps resource for that renderer. It passes bounded
  `goalVisualization` data in `structuredContent`, and the widget renders only
  the image after it loads successfully. The separate memory-practice launcher
  binds its own active resource, while its rating write is app-only. Ordinary
  context reads and other state mutations carry no UI metadata and never create
  a UI box. No user-agent or
  client-surface gate changes this contract. When the newest full result
  contains `goalVisualization` and permits the renderer, each previously unseen
  pair of the full context's `goalVisualization.goalId` and the authorizing
  result's top-level `stateVersion` creates a separate one-shot authorization
  only when the learner agreed to begin or continue that goal. The model never
  renders a next-task or successor image during feedback or pending closure.
  It renders that pair even if an
  earlier pair was already rendered. A repeated pair is rendered again only
  after an explicit learner request and a fresh qualifying result; it is never
  retried automatically. The pair is copied unchanged into `goalId` and
  `expectedStateVersion`. Every terminal Verified-Recall receipt that
  authorizes a successor image instead carries that complete renderer
  invocation inside its sole `continuation` as
  `renderGoalVisualizationThenTeachActiveGoal`; it is neither a sibling
  `presentationAction` nor a UI binding on the Recall write. Execute that
  renderer only after agreement to continue; after closure with a pause,
  wait for a later fresh context. Every
  fachlicher model-facing tool, including state reads, receives the unchanged
  `learningSessionId` to rehydrate state after a new turn, reload, or context
  compaction.
- **OpenAI identity/session rule:** OAuth authorizes the registered App
  transport but does not select the learner. An independent, absolute 24-hour
  server-side learning session addresses the learner for fachliche tools. Only
  an explicitly confirmed first-party `Lernen starten` action creates a new
  independent session and opens a new chat; neither bearer-token refresh nor
  MCP activity slides its expiry. New session-bound operations require at least
  one hour of remaining validity, including the exact `PT1H` boundary. Below
  that boundary, the coach stops and returns only the server-owned WebGUI start
  instruction. A replay with the same tool name, canonically identical
  arguments, and the same `clientRequestId` for an already committed write is
  also rejected below the one-hour action guard. It is returned only while the
  pinned versions remain available and its completed `stateVersion` is still
  the current canonical learner revision; it executes no fachliche operation.
  Session recovery means “start a fresh
  learning session in SkillPilot and open a new chat”, never “reconnect OAuth”.
- **Prototype boundary:** `ai/openai app/` contains an executable neutral
  Streamable-HTTP MCP Apps mechanism prototype and local host simulation with
  localized demo payload catalogs. It exposes one control-plane contract rather
  than one contract per language. Its no-auth, single-demo-state store is never
  production auth. The production Spring Boot adapter requires OAuth App
  authorization plus an explicit database-backed learning-session mapping and
  uses `CoachToolFacade`; do not route real learner data through the demo store.
- **Interim Custom GPT projection:** ten locale-specific Actions combine one-time
  start-code redemption with the compact nine-operation coach adapter, reload
  state on normal user turns, and protect Recall answers and exam solutions behind
  later Actions.
- **Private cross-turn default:** the temporary session token, selection
  reference, canonical active-goal ID, and Recall card IDs remain in Action
  context. A real cross-turn retention canary is a release gate because provider
  retention is empirical, not an official stability guarantee.
- **Visible emergency relay:** only an explicitly generated fallback start carries
  the temporary token and later required technical values in conversation text.
  A private chat never switches to this mode automatically.
- **Visible same-turn intake:** a natural multi-part request remains active only
  within the current assistant turn. Fresh uniquely matched selections may chain
  without displaying intermediate codes; a numbers-only reply is consumed by
  exactly one visible choice. This is a fallback optimization, not a replacement
  for the MCP-App target.
- **Provider-specific contracts:** German and English Custom GPTs have independent
  Instructions, seven Knowledge files each, and independent locale-fixed OpenAPI
  schemas. A one-size-fits-all schema is not allowed.
- **Claude lanes:** the active Claude channel is the provider-isolated
  Connector v1 with its optional plugin (§11.3, §12.2). The earlier OAuth/MCP
  beta adapter under `/api/claude/mcp` stays dormant and disabled by default
  (`skillpilot.claude.enabled=false`); it is not production-ready and not a
  release path. Do not extend, re-enable or clean it up without an explicit
  decision.
- **Shared coach boundary:** `CoachToolFacade` owns provider-neutral workflow
  guards and `CoachStateProjection` owns the normal model-facing allowlist.
  Provider adapters resolve their own temporary session or OAuth identity and
  render passgenaue tool responses. See
  `docs/concept/runtime-workflows/provider-neutral-coach-boundary.md`.

### 12.2 Setup Guides
- **Current Custom GPT Action Session:** See
  `ai/openai custom gpt/de/gpt_setup_guide.md` and
  `ai/openai custom gpt/en/gpt_setup_guide.md`. These guides create two
  independent new GPTs named `SkillPilot GPT Coach (de)` and
  `SkillPilot GPT Coach (en)` from empty Builder configurations.
- **OpenAI MCP Apps:** See `ai/openai app/README.md` and
  `ai/openai plugin/README.md`. The current canonical multilingual source
  plugin lives under `ai/openai plugin/skillpilot-coach`
  (`ai/openai plugin/skillpilot-coach-v1` is inactive historical source whose
  drafts, review records and published Git release bytes stay intact) and directly declares
  the production MCP server plus its language-neutral English control-plane
  skill. The current public submission package is MCP-only: it must not carry
  an old pilot `.app.json` mapping or a manifest `apps` reference. The rejected
  snapshot retains that historical wiring only as evidence. Host acceptance
  must verify the current direct MCP contract and both declared widget flows.
  Authored review cases and portal metadata live in `submission/`; these
  non-secret review worksheets are not included in the installable archive.
  Package SemVer, Contract Major, release drafts, published snapshots,
  lifecycle states and major-line retirement follow
  `docs/concept/runtime-workflows/openai-plugin-versioning-and-lifecycle.md`;
  release operations follow `docs/deploy/openai-plugin-v1-release.md`.
  A not-yet-published package version may be refreshed repeatedly under
  `contracts/drafts/` without a SemVer increment. Only a confirmed publication
  may create `contracts/published/` and advance `release-index.json`; published
  snapshots are immutable.
- **Claude Connector v1:** See `ai/claude/connector-v1/README.md`. The remote
  connector owns OAuth, MCP, all tools and both MCP Apps UIs; the
  plugin under `ai/claude/plugin/skillpilot-coach-v1/` adds only the coaching
  Skill and the declaration of that same connector. Release and publication
  follow `docs/deploy/claude-connector-v1-release.md` and
  `docs/deploy/claude-personal-marketplace-release.md`; published packages and
  their evidence are immutable.
- **Gemini controlled integration candidate:** `ai/gemini/coach/SKILL.md` and
  `ai/gemini/gateway` use the separate `gemini-v1` Spring adapter and `spg_`
  learning sessions. The ordinary **Lernen starten → Gemini (Beta)** entry
  prepares the private start message; the learner selects both the imported
  Skill and the connected Custom App. The 6 October 2026 controlled real-host
  test confirmed canonical context, a host-approved mastery save and the saved
  successor in a distinct new Gemini chat. This is one operator account and a
  separate development database, not public multi-user or production acceptance.
  The operator gateway loses grants on restart and requires reconnecting after
  at most one hour. Learning sessions expire absolutely after 24 hours and tools require
  one hour remaining. Backend-only deployment leaves Gemini disabled unless
  configured and does not install its loopback gateway or HTTPS edge. Follow
  `docs/deploy/gemini-integration.md` and `deploy/gemini-v1/README.md` for the
  prepared stable-origin installer and owner-operated activation. The installer
  preserves private keys and does not activate production services. The normal
  rollout requires the unchanged 0.1.0 skill ZIP in both artifacts and its public
  download; SPA HTML is an error. Preparation validates and copies the retained
  `ai/gemini/coach/artifacts/` ZIP without host-dependent recompression.
  Direct goal-image display in Gemini remains
  unresolved, and a direct link does not satisfy its acceptance. Preserve the
  independent synthetic PoC
  evidence and all published provider artifacts.
- **ChatGPT clean source:** `ai/openai custom gpt/` retains no prior GPT IDs,
  URLs, screenshots, Instructions, Knowledge, or rollback Builder bundle.
  `action-regression/` is test infrastructure only and is never uploaded.
- **OpenAPI specs are package-local:** The new locale packages own separate
  schemas under `ai/openai custom gpt/de/` and
  `ai/openai custom gpt/en/`. Do not place or treat a
  `skillpilot-api-4ai.*` file directly below `ai/` as a shared schema.

## 13. Curriculum Assets & Flashcard Decks
- **Source of Truth:** Canonical German Gymnasium decks live under `curricula/DE/Gymnasium/memory-decks/` (see §7.2), not beside the canonical landscape JSON. Decks of other curricula (`*_deck.json`) and their curriculum-related assets stay in the same directory as that curriculum's JSON files (e.g., `curricula/EU/CEFR/English_From_German/json/`).
- **Deployment:** `npm --prefix app run deploy:assets` (part of `prepare:runtime-assets` and therefore of `npm --prefix app run build`) copies the registered canonical decks to `app/public/data/` and `backend/src/main/resources/static/data/`. A new canonical deck must be registered in `scripts/deploy_curriculum_decks.ts`; that script covers only the canonical Gymnasium deck directory.
- **Development:** Edit the source deck and rerun the deployment step; never edit the deployed copies.
- **Source format 2 (23 November 2026):** A canonical Gymnasium source deck carries `schemaVersion: 2`, and every card names its understanding goals in `originGoalIds`. The contract is `contracts/memory-deck/v2/`; `python3 scripts/validate_schemas.py` validates every deck against it. `npm --prefix app run sync:memory-deck-origins` writes the field from the kept records of the active card-review ledgers, and `check:memory-deck-origins` verifies it. The memory-card review check fails when a card's field differs from its kept record. Never write an understanding goal into a deck by hand that the ledger does not hold.
- **Card tags `goal:<id>`** remain on Physics and Chemistry cards and mirror the eight Mathematics cards on complex numbers in both languages. The field `originGoalIds` is authoritative. A tag that does not mirror it fails the review check. Changing the tags changes review fingerprints. Removing the tags is an open point of issue #192.
- **Standalone packages.** The closed card-deck schema 1.0 lacks `originGoalIds`. For [#192](https://github.com/enpasos/skillpilot/issues/192) the release-model compiler now carries the reviewed origins in the runtime deck of every language using the existing `goal:<id>` fallback. The [deck contract](contracts/memory-deck/v2/README.md#packages) distinguishes generated tags from authored selectors. Only authored tags affect selection and prior practice evidence. Check each language against the primary deck and its reviewed origins. Historical packages missing origins need rebuilding. The separate subject export keeps the source field.

---

## 14. LaTeX Rendering Context (Cockpit vs. Exam Mode)

For math formulas in task content, always distinguish between:

- **Stored/escaped LaTeX text** (e.g. `\\( ... \\)` in JSON or raw payloads),
- **Rendered math output** (when a math renderer is active in UI).

Important behavior rule:

- In **exam mode / assessment mode**, task blocks may need to be shown **verbatim**.  
  In that case, do not silently rewrite or "repair" escaped LaTeX formatting.
- In **Cockpit/normal learning views**, formulas can appear properly rendered because a math renderer is active.

Practical note for explanations to users:

- Raw `\\( ... \\)` means LaTeX is present as escaped text but currently not rendered.
- Proper inline rendering form is `\\( Q = 900\\,\\mathrm{kJ} \\)`; block form is:

```latex
$$
\eta = \frac{W}{Q}
$$
```

When users report "formulas are broken", first clarify whether the issue is:

1. content encoding (wrong LaTeX in data), or
2. rendering context (correct LaTeX, but no active math renderer in that view).
