#!/usr/bin/env node
// Prints the printable sheets of the idea comics with the Chromium of the goal-book build
// (scripts/generate_comic_oer_pdfs.py drives it). SPDX-License-Identifier: Apache-2.0
//
// Reads a JSON object on stdin: {"root": "<repository>", "sheets": [{"name", "html", "pdf"}]}. Each
// sheet is opened at an address of its own that nothing outside this script answers: the sheet's
// HTML comes from the job, a path below /repo/ from the repository (images, KaTeX's stylesheet and
// fonts), and every other request is refused, so a sheet never reaches the network. One browser
// prints all sheets. Before printing, each line marked data-fit-min shrinks until it fits, and a
// sheet whose fonts or images did not load or whose teacher notes run into the footer fails.
// COMIC_SHEET_PRINT_JOBS sets how many sheets print at once (default: up to four).

import { createRequire } from 'node:module'
import { realpathSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { isAbsolute, relative, resolve } from 'node:path'

const require = createRequire(new URL('../app/package.json', import.meta.url))
const { chromium } = require('playwright')

const ORIGIN = 'https://comic-sheet.invalid'

let input = ''
for await (const chunk of process.stdin) input += chunk
const { root, sheets } = JSON.parse(input)
const repository = realpathSync(root)

const insideRepository = (pathname) => {
  const file = resolve(repository, decodeURIComponent(pathname.slice('/repo/'.length)))
  const below = relative(repository, file)
  return below && !below.startsWith('..') && !isAbsolute(below) ? file : null
}

// Runs in the sheet before it is printed.
const prepareSheet = () => {
  const problems = []
  for (const line of document.querySelectorAll('[data-fit-min]')) {
    const minimum = Number(line.dataset.fitMin)
    let size = parseFloat(getComputedStyle(line).fontSize) * 0.75
    while (size > minimum && line.scrollWidth > line.clientWidth + 0.5) {
      size = Math.max(minimum, size - 0.2)
      line.style.fontSize = `${size}pt`
    }
  }
  for (const font of document.fonts) {
    if (font.status === 'error') problems.push(`font ${font.family} did not load`)
  }
  for (const image of document.images) {
    if (!image.complete || image.naturalWidth === 0) problems.push(`image ${image.getAttribute('src')} did not load`)
  }
  for (const notes of document.querySelectorAll('[data-sheet-notes]')) {
    const footer = notes.parentElement.querySelector('[data-sheet-footer]')
    if (footer && notes.getBoundingClientRect().bottom > footer.getBoundingClientRect().top - 4) {
      problems.push('the teacher notes do not fit on one page')
    }
  }
  return problems
}

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.GOAL_BOOK_CHROMIUM_EXECUTABLE_PATH || chromium.executablePath(),
  args: ['--disable-background-networking', '--disable-dev-shm-usage', '--disable-gpu', '--no-first-run'],
})
try {
  const context = await browser.newContext()
  const pages = new Map(sheets.map((sheet, index) => [`/sheet/${index}`, sheet.html]))
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== ORIGIN) return route.abort('blockedbyclient')
    if (pages.has(url.pathname)) {
      return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: pages.get(url.pathname) })
    }
    const file = url.pathname.startsWith('/repo/') ? insideRepository(url.pathname) : null
    return file ? route.fulfill({ path: file }) : route.abort('blockedbyclient')
  })
  const print = async (index) => {
    const sheet = sheets[index]
    const page = await context.newPage()
    try {
      const failed = []
      page.on('requestfailed', (request) => failed.push(request.url()))
      await page.goto(`${ORIGIN}/sheet/${index}`, { waitUntil: 'load' })
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      const problems = [...failed.map((url) => `${url} did not load`), ...await page.evaluate(prepareSheet)]
      if (problems.length > 0) throw new Error(`${sheet.name}: ${problems.join('; ')}`)
      await page.pdf({ path: sheet.pdf, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true, outline: false })
    } finally {
      await page.close()
    }
  }
  const parallel = Math.max(1, Number(process.env.COMIC_SHEET_PRINT_JOBS) || Math.min(4, availableParallelism()))
  let next = 0
  await Promise.all(Array.from({ length: Math.min(parallel, sheets.length) }, async () => {
    while (next < sheets.length) await print(next++)
  }))
} finally {
  await browser.close()
}
