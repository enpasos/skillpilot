# Lecture · Planck's Radiation Law

This is the lecture that the [course beside it](../README.md) was made from. enpasos wrote it and released it on 31 December 2026 in German and English under CC BY 4.0. On the website it is a page to read and print: [skillpilot.com/lectures/planck](https://skillpilot.com/lectures/planck).

The lecture derives the law from three factors. Nine chapters lead from the question how hot the Sun is to the temperature of its surface. The supplements A to E go further, and a part of its own explains the Boltzmann factor.

## How course and lecture belong together

The course map links a chapter at each block that has one, so that a learner can read the idea once in one piece, before or after the block. The lecture is an offer. The course teaches everything it asks for in its own lessons, the coach works from these lessons, and no goal or task asks a learner to open the lecture.

When the lecture changes, compare the course with it: the order of the argument, names, symbols and sample numbers should stay the same. The [source map](../source-map.md) shows which block takes up which chapter. The [comparison of 31 December 2026](../reviews/lecture-fit.md) found no contradiction between the two.

## Files

| File | Content |
|---|---|
| [`lecture.de.md`](lecture.de.md), [`lecture.en.md`](lecture.en.md) | the text, with the same chapters, formulas and pictures in both languages |
| [`figures/`](figures/) | 18 pictures in each language |
| [`render_lecture_figures.py`](render_lecture_figures.py) | draws the pictures from the formulas of the lecture |
| [`solar-10THz.csv`](solar-10THz.csv) | power of sunlight in bands of $10\,\mathrm{THz}$, added up from the reference spectrum ASTM G173-03 |

The published text differs from the version of the author in three places. Chapter 4 now says that the middle of the wavelength band lies at $5.5\,\mu\mathrm m$. In chapter 8 a photon at $55\,\mathrm{THz}$ carries $3.64\cdot10^{-20}\,\mathrm J$ instead of $3.65\cdot10^{-20}\,\mathrm J$. The two other factors of this example got one more digit, so that the product is still $79\,\mu\mathrm J$. Supplement C says “spectral energy density”, the name the other chapters use.

The English edition is a translation, and its first lines say that AI made it. Claude Opus 5.6 translated the text on 31 December 2026, and a second AI reader compared it with the German text sentence by sentence. No human has proofread it yet.

## Building the page and the pictures

[`app/scripts/deployLectures.ts`](../../../../../app/scripts/deployLectures.ts) turns the two texts into finished pages; `npm --prefix app run deploy:assets` runs it before every build. `npm --prefix app run test:lectures` checks that both languages agree in chapters, formulas and pictures, that every formula is set, and that every chapter linked in the course exists.

After a change in the drawing script, run it from the repository root. It needs `matplotlib` and the font Lato.

```sh
python3 curricula/DE/SkillPilot/Strahlungsgesetz/lecture/render_lecture_figures.py
```

## License

Text and pictures: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), “enpasos - Enterprise Patterns & Solutions GmbH”. The drawing script is available under Apache-2.0. The solar reference spectrum is a published standard; the file holds only sums that were computed from it.
