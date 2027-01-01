# Planck's Radiation Law

A SkillPilot course for learners who have finished upper secondary school physics and want to go one step further. At its end a learner derives Planck's radiation law without help, explains every factor in it, works out from sunlight how hot the Sun is and explains which part of sunlight we see.

The course is in German and English, „Das Plancksche Strahlungsgesetz“ and "Planck's Radiation Law". It has 14 building blocks with 41 learning goals, 14 closing tasks and two decks with 33 flashcards. The idea, the order of the argument and the three factors that name its middle blocks come from the [lecture](lecture/README.md) of the same name by enpasos, which lies beside the course in both languages; the [source map](source-map.md) names the source of each block and of every number.

The [course quality card](course-quality.md) records the evidence for each quality level. The [central report](../../../../docs/qa-ci/status/building-block-quality-status.json) computes the levels from it.

## Structure

The law is the goal of the course. The Boltzmann factor is its prerequisite and therefore has a part of its own, which a learner completes first. A building block teaches one idea and ends with a closing task on exactly its goals. Only the course and its two parts have an opening. The pass mark of each closing task is given after its block.

- **Start the course.** What the course is about, what it assumes from school, and how it is learned with the coach.
- **Part I · The Boltzmann factor.** How often does a small system at temperature $T$ occupy a state of higher energy?
  - *Comparing two states*, 10 of 12. The factor is used first, so that a learner knows what it says before deriving it.
  - *Why exponential?*, 11 of 13. The factor follows from counting how many ways a large reservoir has left.
  - *Where temperature comes from*, 10 of 12. The balance of forces in a column of gas, and independently the entropy of the reservoir, give $\beta = 1/(k_BT)$.
  - *What heat sets in motion*, 8 of 10. The width of a velocity distribution measures the temperature.
  - *Connecting Part I*: number of states times Boltzmann factor gives the speed distribution of a gas. The same product later gives the radiation law. The *Exam for Part I* requires 17 of 20 points.
  - *Flashcards · Part I*, 11 cards.
- **Part II · Planck's radiation law.** How much energy is there in each frequency band of thermal radiation, and why exactly that much?
  - *What a spectrum shows*, 10 of 12. The energy in a band is a product of three factors. Each of the next three blocks supplies one of them.
  - *Factor 1 · Counting modes*, 10 of 12. How many standing light waves of one band fit into a box?
  - *Factor 2 · Energy in portions*, 10 of 12. Equal energy for every wave would require an infinite amount of energy. Light takes and gives energy only in portions $hf$.
  - *Factor 3 · How a mode is occupied*, 8 of 10. The Boltzmann factor gives the mean number of photons in a wave.
  - *The law from three factors*, 11 of 13. The factors are put together and the law is checked at both ends.
  - *From the oven to the Sun*, 10 of 12. One curve gives all others by scaling, and the light of a body gives its temperature.
  - *Einstein's route to the same law*, 10 of 12. The balance of absorption and emission gives the law a second time and explains the laser.
  - *From sunlight to sight*, 10 of 12. Cooler gas darkens lines in sunlight, the air filters it, and the eye uses only the photons with enough energy.
  - *The whole law*: transfer the derivation to other waves, spaces and occupation rules, and find the error in a faulty derivation. The *Exam for Part II* requires 17 of 20 points.
  - *Flashcards · Part II*, 22 cards.

*From the oven to the Sun* and *Einstein's route to the same law* do not depend on each other. A learner can take them in either order. *From sunlight to sight* uses both.

## The lecture

The lecture tells the whole derivation in one piece. It is published with the course in German and English, as [a page to read and print](https://skillpilot.com/lectures/planck). On the course map, a block that has a chapter in the lecture links it. Reading it is an offer: the course is complete without it, and no goal or task asks for it. The [description of the lecture](lecture/README.md) names its files and how the page is built.

## Decisions on the content

- **No integrals.** The growth with $T^4$ and the displacement of the peak follow from scaling. The course names the numerical factors that an integral would supply and says so. A learner who knows integrals may use them, and the scoring accepts that route.
- **Derivatives only where school teaches them.** The mean number of photons follows from a recursion and needs no derivative of a series.
- **The general statistics of quantum particles is left out.** The course needs photons only. Their number is not fixed, so no chemical potential appears.
- **The eye is not explained by a purpose.** The lesson on the visible range explains the fit between eye and light by variation, inheritance and selection. No task asks about the learner's own eyes.
- **Every constant is given.** A learner is asked to derive, estimate and judge, and never to recall a numerical value.

## Tasks and scoring

SkillPilot wrote all closing tasks. Each one names the performances without which it cannot be passed, in [`indispensable-performances.json`](indispensable-performances.json). Each performance has one core step. It earns nothing when its decisive idea is missing, and its criterion says what a smaller gap costs. The step is worth so many points that a paper without it stays below the pass mark, even when everything else is right. The decisive idea is one that no lesson works out in this form, because the coach practises what the lessons show, and practised work alone must not be enough. Follow-on steps still count when a learner continues correctly with a wrong intermediate result.

The level was compared with published exams of MIT 8.044 Statistical Physics I. Where a problem of these exams fits a block, the closing task links it as practice.

## Pictures

[`render_figures.py`](render_figures.py) computes all 82 pictures, one per goal and language, from the formulas and constants of the course. Curves, levels and proportions are therefore to scale, and a changed number changes the picture. Run it from the repository root:

```sh
python3 curricula/DE/SkillPilot/Strahlungsgesetz/render_figures.py
```

A changed picture needs a new visual review, because the [picture ledger](goal-visualization-qa.json) is bound to the exact bytes.

## Files

| File | Content |
|---|---|
| [`json/`](json/) | the catalog with goals, blocks, tasks and scoring, and the four deck files |
| [`lecture/`](lecture/README.md) | the lecture in both languages with its pictures |
| [`source-map.md`](source-map.md) | sources, and practice that is only linked |
| [`course-quality.md`](course-quality.md) | evidence per quality level |
| [`indispensable-performances.json`](indispensable-performances.json) | what each closing task requires |
| [`goal-visualization-qa.json`](goal-visualization-qa.json) | review of every picture |
| [`reviews/`](reviews/) | readings, recall decisions, course map, chat runs and block evidence |

## License

The texts, tasks, pictures and cards of the course and the lecture are available under CC BY 4.0, the scripts under Apache-2.0. See the [licensing rules](../../../../LICENSING.md) of the repository.
