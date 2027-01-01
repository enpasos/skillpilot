# Course quality card · Planck's Radiation Law

The course has two parts with 14 building blocks; the [README](README.md#structure) lists them. This card names the evidence of each milestone and what is open. The [award report for the map](../../../../docs/qa-ci/status/learning-unit-quality-status.json) and the [report on the building blocks](../../../../docs/qa-ci/status/building-block-quality-status.json) compute M8 and M9 for the current content.

| Milestone | Evidence |
|---|---|
| M1 and M2 · sources and coverage | The [source map](source-map.md) names the origin of each block, the publications behind the physics and the source of every number. |
| M3 · learning paths | Every prerequisite of a goal lies in its building block or in one before it. The Boltzmann factor has its own part, which comes first. Each part ends with its connecting block. |
| M4 and M5 · assessments | Each building block ends with one closing task that examines exactly its goals. The [list of indispensable performances](indispensable-performances.json) names what a learner cannot leave out and still pass. |
| M6 · recall | All 41 understanding goals have a recall decision: 33 get cards, eight are practised in a closing task. The two decks hold 33 cards, and a card enters the learner's box only when the goals it recalls are passed. [Decisions and checks](reviews/recall/README.md) |
| M7 · understanding goals | All 41 understanding goals pass the five checks: two transfer cases in both languages, two independent readings with a synthesis, an atomicity decision, a recall decision and a visual review of both pictures. [Readings](reviews/understanding/README.md) |
| M8 · The map stands | The central award checks M7, the four computed map conditions, the [readability](reviews/course-map/readable.md) and [whole-course](reviews/course-map/whole.md) readings, and [two automated walkthroughs](reviews/units/runs.json) of the backend tools with AutoPilot off and on. |
| M9 · The learning holds | The report on the building blocks checks path, closing task, level, chat and approval of all 14 blocks and both continuous coach conversations from an empty learner record. [Evidence](reviews/building-blocks/README.md) |

## Who built and who read

Claude Opus 5.6 wrote the lessons, tasks, cards and pictures. Codex (GPT-6.2 Astra) built the tools and wrote the first version of the understanding profiles. Claude revised the profiles when the lessons changed and wrote those of the three goals on sunlight and the eye. Claude Sonnet 5.6 read the blocks. It took no part in the building, received only the printed material, and worked without tools. The [reading notes](reviews/building-blocks/README.md) describe every call.

The Product Owner ordered the course and gave the [lecture](lecture/README.md) behind it. He approves samples and no single task. A fresh AI reader [compared the course with the lecture](reviews/lecture-fit.md) and found no contradiction.

## What is open

- **Trial with learners.** No learner has worked through the course yet. The coach conversations used prepared and simulated learner turns.
- **Didactic approval by a teacher or lecturer.** No person outside the project has read the course.
- **Numbers.** The course rounds the constants to three digits, so the last digit of a result can differ from a calculation with the full values.
