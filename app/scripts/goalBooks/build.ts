// SPDX-License-Identifier: Apache-2.0
/**
 * Builds the learning goal books into app/public/lernzielbuch: the pages of every course, their pictures in the sizes that a
 * reader needs, the editions that feedback names, and one PDF for every grade, half-year or part. All of it is generated
 * and stays out of git. Pictures and PDFs are made again only when something behind them changed.
 *
 *   npm run build:goal-books [-- --without-pdf] [--at-once 4] [--only <book>[/<part>]] [--again] [--sources <repository>]
 *
 * `--sources` names another checkout with the official curricula and the pictures, for a working copy without them. The
 * server builds while it serves the website. So half of the processors stay free, and every print has 1.5 GB of memory.
 */
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { availableParallelism, freemem } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readPassages } from './curriculumPassages'
import { writeFeedbackCatalog } from './feedbackCatalog'
import { writePages } from './pages'
import { makePictures } from './pictures'
import { printBooks } from './printBooks'
import { germanOnly, readBooks, readGoals } from './readCourse'

const ROOT = resolve(fileURLToPath(new URL('../../../', import.meta.url))), OUT = join(ROOT, 'app/public/lernzielbuch')
const option = (name: string) => { const at = process.argv.indexOf(`--${name}`); return at > 0 ? process.argv[at + 1] : undefined }
const sources = resolve(option('sources') ?? ROOT), atOnce = Number(option('at-once') ?? Math.max(1, Math.min(4, Math.floor(availableParallelism() / 2), Math.floor(freemem() / 2.2e9))))
const started = performance.now(), step = (name: string) => console.log(`${name} (${((performance.now() - started) / 1000).toFixed(0)} s)`)

const goals = readGoals(ROOT), books = readBooks(ROOT, goals), pages = join(OUT, 'seiten'), pictures = join(OUT, 'bilder')
step(`${books.length} courses read`)
mkdirSync(pictures, { recursive: true })
const digests = await makePictures(books, sources, pictures, atOnce)
step('pictures ready')
rmSync(pages, { recursive: true, force: true })
const published = writePages(books, readPassages(sources, goals), pages)
const catalog = writeFeedbackCatalog(books, goals, published, digests, OUT)
// The folder holds generated files only, so what an earlier build left behind goes.
for (const name of readdirSync(OUT)) if (!['seiten', 'bilder', 'pdf', ...catalog].includes(name)) rmSync(join(OUT, name), { recursive: true })
step('pages written')
if (!process.argv.includes('--without-pdf')) await printBooks({ atOnce, only: option('only'), again: process.argv.includes('--again') })
else if (existsSync(join(OUT, 'pdf'))) console.log('The PDFs stay as they are, and the pages do not name them.')
step('books ready')
if (germanOnly.size) console.log(`Only in German: ${[...germanOnly].join(', ')}`)
