# Planck's Radiation Law

A SkillPilot course for learners who have finished upper secondary school physics and want to go one step further. At its end a learner derives Planck's radiation law without help, explains every factor in it and reads from sunlight how hot the Sun is.

The course is in German and English, „Das Plancksche Strahlungsgesetz“ and "Planck's Radiation Law". It has 13 building blocks with 38 learning goals, 13 closing tasks and two decks with 30 flashcards. The idea and the line of the argument come from unpublished lecture notes of the Product Owner; the [source map](source-map.md) names the source of each block and of every number.

The [course quality card](course-quality.md) records the evidence for each quality level. The [central report](../../../../docs/qa-ci/status/building-block-quality-status.json) computes the levels from it.

## Structure

The law is the goal of the course. The Boltzmann factor is its prerequisite and therefore has a part of its own, which a learner completes first. A building block teaches one idea and ends with a closing task on exactly its goals. Only the course and its two parts have an opening. The pass mark of each closing task is given after its block.

- **Start the course.** What the course is about, what it assumes from school, and how it is learned with the coach.
- **Part I · The Boltzmann factor.** How often does a small system at temperature $T$ occupy a state of higher energy?
  - *Comparing two states*, 10 of 12. The factor is used first, so that a learner knows what it says before deriving it.
  - *Why exponential?*, 10 of 12. The factor follows from counting how many ways a large reservoir has left.
  - *Where temperature comes from*, 10 of 12. The balance of forces in a column of gas, and independently the entropy of the reservoir, give $\beta = 1/(k_BT)$.
  - *What heat sets in motion*, 8 of 10. The width of a velocity distribution measures the temperature.
  - *Connecting Part I*: number of states times Boltzmann factor gives the speed distribution of a gas. The same product later gives the radiation law. The *Exam for Part I* requires 17 of 20 points.
  - *Flashcards · Part I*, 11 cards.
- **Part II · Planck's radiation law.** How much energy is there in each frequency band of thermal radiation, and why exactly that much?
  - *What a spectrum shows*, 10 of 12. The energy in a band is a product of three factors. The next blocks supply them one by one.
  - *Counting modes*, 10 of 12. The first factor is the number of standing light waves.
  - *Where classical physics fails*, 8 of 10. Equal energy for every wave would require an infinite amount of energy.
  - *How a mode is occupied*, 8 of 10. The Boltzmann factor gives the mean number of photons in a wave.
  - *The law from three factors*, 11 of 13. The factors are put together and the law is checked at both ends.
  - *From the oven to the Sun*, 10 of 12. One curve gives all others by scaling, and the light of a body gives its temperature.
  - *Einstein's route to the same law*, 10 of 12. The balance of absorption and emission gives the law a second time and explains the laser.
  - *The whole law*: transfer the derivation to other waves and spaces and find the error in a faulty derivation. The *Exam for Part II* requires 17 of 20 points.
  - *Flashcards · Part II*, 19 cards.

*From the oven to the Sun* and *Einstein's route to the same law* do not depend on each other. A learner can take them in either order.

## Decisions on the content

- **No integrals.** The growth with $T^4$ and the displacement of the peak follow from scaling. The course names the numerical factors that an integral would supply and says so.
- **Derivatives only where school teaches them.** The mean number of photons follows from a recursion and needs no derivative of a series.
- **The general statistics of quantum particles is left out.** The course needs photons only. Their number is not fixed, so no chemical potential appears.
- **Every constant is given.** A learner is asked to derive, estimate and judge, and never to recall a numerical value.

## Tasks and scoring

SkillPilot wrote all closing tasks. Each one names the performances without which it cannot be passed, in [`indispensable-performances.json`](indispensable-performances.json). Each performance has one core step without partial credit. This step is worth so many points that a paper without it stays below the pass mark, even when everything else is right. Follow-on steps still count when a learner continues correctly with a wrong intermediate result.

The level was compared with published exams of MIT 8.044 Statistical Physics I. Where a problem of these exams fits a block, the closing task links it as practice.

## Pictures

[`render_figures.py`](render_figures.py) computes all 76 pictures, one per goal and language, from the formulas and constants of the course. Curves, levels and proportions are therefore to scale, and a changed number changes the picture. Run it from the repository root:

```sh
python3 curricula/DE/SkillPilot/Strahlungsgesetz/render_figures.py
```

A changed picture needs a new visual review, because the [picture ledger](goal-visualization-qa.json) is bound to the exact bytes.

## Files

| File | Content |
|---|---|
| [`json/`](json/) | the catalog with goals, blocks, tasks and scoring, and the four deck files |
| [`source-map.md`](source-map.md) | sources, and practice that is only linked |
| [`course-quality.md`](course-quality.md) | evidence per quality level |
| [`indispensable-performances.json`](indispensable-performances.json) | what each closing task requires |
| [`goal-visualization-qa.json`](goal-visualization-qa.json) | review of every picture |
| [`reviews/`](reviews/) | readings, recall decisions, course map, chat runs and block evidence |

## License

The texts, tasks, pictures and cards of the course are available under CC BY 4.0, the scripts under Apache-2.0. See the [licensing rules](../../../../LICENSING.md) of the repository.
