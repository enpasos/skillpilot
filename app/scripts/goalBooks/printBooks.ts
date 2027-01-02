// SPDX-License-Identifier: Apache-2.0
/**
 * Prints the books: one PDF for every part, from the files that the page reads and with the components that the page shows.
 * The first print tells on which page a building block begins and which ones need a page more for their last lines. The last
 * print has the pages in its contents. A PDF is printed again only when its content, its pictures or the code behind it
 * changed. Every print at the same time takes one processor.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import type { Page } from 'playwright'
import { contentsUrl, pageUrl, type BookContents, type BookPage, type Language } from '../../src/utils/goalBook'
import { GOAL_BOOKS } from '../../src/utils/goalBookPublicationRegistry'
import { startViteTestServer } from '../viteTestServer'
import { openBrowser } from './browser'

const APP = resolve(fileURLToPath(new URL('../../', import.meta.url))), PUBLIC = join(APP, 'public'), OUT = join(PUBLIC, 'lernzielbuch/pdf')
const contentsFile = (bookId: string, language: Language) => join(PUBLIC, contentsUrl(bookId, language))
const readContents = (bookId: string, language: Language) => JSON.parse(readFileSync(contentsFile(bookId, language), 'utf8')) as BookContents

const read = (command: string, ...options: string[]) => execFileSync(command, options, { encoding: 'utf8', maxBuffer: 1 << 28 })
/** The page on which every building block begins. */
const pagesOf = (file: string): Record<string, number> => Object.fromEntries(read('pdfinfo', '-dests', file).split('\n').flatMap(line => {
  const found = /^\s*(\d+)\s.*"(baustein-[^"]+)"/u.exec(line)
  return found ? [[found[2], Number(found[1])]] : []
}))
const pageCount = (file: string) => Number(/^Pages:\s+(\d+)/mu.exec(read('pdfinfo', file))![1])

/** The lower edge of the text on every page in millimetres, without the line at its foot. */
const POINTS = 72 / 25.4, FOOT = 297 - 16
const textEnds = (file: string) => read('pdftotext', '-bbox-layout', file, '-').split('<page ').slice(1).map(page =>
  Math.max(0, ...[...page.matchAll(/<line [^>]*yMax="([\d.]+)"/gu)].map(([, y]) => Number(y) / POINTS).filter(y => y < FOOT)))
/** How many pages every building block takes, in the order of the book. The last page is the one about the book. */
const lengths = (starts: Record<string, number>, pages: number) => Object.fromEntries(Object.entries(starts).sort(([, a], [, b]) => a - b)
  .map(([id, start], index, all) => [id, (all[index + 1]?.[1] ?? pages) - start]))
/** A page that holds no more than these millimetres of text is not worth a page. */
const LAST_LINES = 50

async function printPart(page: Page, work: string, bookId: string, partId: string, language: Language) {
  const file = join(OUT, `${bookId}-${partId}.${language}.pdf`), draft = join(work, `${bookId}-${partId}.${language}.pdf`)
  const print = async (path: string, numbers?: Record<string, number>, close?: string[]) => {
    await page.evaluate(([book, part, tongue, known, near]) => window.drawBook(book, part, tongue, known, near), [bookId, partId, language, numbers, close] as const)
    await page.pdf({ path, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true })
    return pagesOf(path)
  }
  let starts = await print(draft)
  const ends = textEnds(draft), before = lengths(starts, ends.length)
  let close = Object.keys(before).filter(id => before[id] > 1 && ends[starts[id] + before[id] - 2] < LAST_LINES)
  if (close.length) {
    starts = await print(draft, undefined, close)
    const after = lengths(starts, pageCount(draft)), spared = close.filter(id => after[id] < before[id])
    if (spared.length < close.length) starts = await print(draft, undefined, close = spared)
  }
  if (JSON.stringify(await print(file, starts, close)) !== JSON.stringify(starts)) throw new Error(`${bookId} ${partId}: the contents moved a building block`)
  const pages = pageCount(file), bytes = statSync(file).size
  console.log(`${bookId} ${partId} ${language}: ${pages} pages, ${(bytes / 1e6).toFixed(1)} MB${close.length ? `, ${close.length} closer` : ''}`)
  return { url: `/lernzielbuch/pdf/${bookId}-${partId}.${language}.pdf`, pages, bytes }
}

/** What a printed book is made from. */
const CODE = ['package-lock.json', 'src/index.css', 'src/components/GoalBookMarkdown.tsx', 'src/components/InlineMathText.tsx', 'src/utils/goalBook.ts', 'scripts/goalBooks/printBooks.ts',
  ...['src/components/goalBook', 'src/components/courseBox', 'scripts/goalBooks/paper'].flatMap(folder => readdirSync(join(APP, folder)).sort().map(name => `${folder}/${name}`))]
function fingerprint(code: string, bookId: string, partId: string, language: Language): string {
  const contents = readContents(bookId, language), page = readFileSync(join(PUBLIC, pageUrl(bookId, partId, language)), 'utf8'), hash = createHash('sha256').update(code)
  hash.update(JSON.stringify([contents.title, contents.linked, { ...contents.parts.find(({ id }) => id === partId), pdf: undefined }])).update(page)
  for (const { goals } of (JSON.parse(page) as BookPage).blocks) for (const { picture } of goals) if (picture) hash.update(readFileSync(join(PUBLIC, picture)))
  return hash.digest('hex')
}
type Printed = { fingerprint: string; url: string; pages: number; bytes: number }

/** Prints what changed and enters every PDF into the contents of its book. `only` names a book or a single part, as `<book>/<part>`. */
export async function printBooks({ atOnce, only, again }: { atOnce: number; only?: string; again?: boolean }) {
  // The PDFs that are there already, with the fingerprint of what they were made from.
  const ledgerFile = join(OUT, 'druck.json'), ledger: Record<string, Printed> = existsSync(ledgerFile) ? JSON.parse(readFileSync(ledgerFile, 'utf8')) : {}
  const code = CODE.reduce((hash, file) => hash.update(readFileSync(join(APP, file))), createHash('sha256')).digest('hex')
  const bookOf = (landscapeId: string) => GOAL_BOOKS.find(book => book.landscapeId === landscapeId)!.bookId
  const all = GOAL_BOOKS.map(({ landscapeId, language }) => ({ bookId: bookOf(landscapeId), language })).flatMap(({ bookId, language }) => readContents(bookId, language).parts.map(({ id: partId }) =>
    ({ bookId, partId, language, name: `${bookId}-${partId}.${language}.pdf`, fingerprint: fingerprint(code, bookId, partId, language) })))
  const jobs = all.filter(({ name, fingerprint: now, bookId, partId }) => (!only || only === bookId || only === `${bookId}/${partId}`) && (again || ledger[name]?.fingerprint !== now || !existsSync(join(OUT, name))))
  console.log(`${all.length} PDFs, ${jobs.length} to print`)
  mkdirSync(OUT, { recursive: true })
  const names = new Set(all.map(({ name }) => name))
  const keepLedger = () => writeFileSync(ledgerFile, `${JSON.stringify(Object.fromEntries(Object.entries(ledger).filter(([name]) => names.has(name)).sort()), null, 1)}\n`)
  if (jobs.length) {
    const sheet = 'scripts/goalBooks/paper/index.html', work = mkdtempSync(join(tmpdir(), 'skillpilot-books-'))
    const server = await startViteTestServer(APP, sheet, { plugins: tailwindcss() }), browser = await openBrowser()
    // As wide as the text on A4 (paper.css), so that the sheet can tell what does not fit.
    const openSheet = async () => {
      const page = await browser.newPage({ viewport: { width: Math.round(180 / 25.4 * 96), height: 1000 } })
      await page.emulateMedia({ media: 'print' })
      await page.goto(`${server.baseUrl}/${sheet}`)
      await page.waitForFunction(() => typeof window.drawBook === 'function')
      return page
    }
    try {
      await Promise.all(Array.from({ length: Math.min(atOnce, jobs.length) }, async () => {
        for (let job = jobs.shift(); job; job = jobs.shift()) {
          const { bookId, partId, language, name, fingerprint: now } = job
          const print = async () => {
            // The browser gives the memory of a part back only together with its page.
            const page = await openSheet()
            try { ledger[name] = { fingerprint: now, ...await printPart(page, work, bookId, partId, language) } } finally { await page.close().catch(() => undefined) }
          }
          await print().catch(error => {
            // A browser page may break off under load. A second failure is one of the book.
            console.log(`${name}: once more after ${String(error).slice(0, 300)}`)
            return print()
          })
          keepLedger()
        }
      }))
    } finally {
      await browser.close()
      await server.close()
      rmSync(work, { recursive: true, force: true })
    }
  }
  for (const name of readdirSync(OUT)) if (name.endsWith('.pdf') && !names.has(name)) rmSync(join(OUT, name))
  keepLedger()
  for (const { bookId, partId, language, name } of all) if (ledger[name]) {
    const contents = readContents(bookId, language), { url, pages, bytes } = ledger[name]
    writeFileSync(contentsFile(bookId, language), JSON.stringify({ ...contents, parts: contents.parts.map(part => part.id === partId ? { ...part, pdf: { url, pages, bytes } } : part) }))
  }
}
