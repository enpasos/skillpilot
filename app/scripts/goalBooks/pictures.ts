// SPDX-License-Identifier: Apache-2.0
/**
 * Makes the pictures of the books in the sizes that a reader needs: one for reading and for paper, a small one for the boxes
 * of the contents. The originals are five to ten times as large. A picture is made again only when it changed.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { BOOK_PICTURES, PICTURE_SOURCE, readingPicture } from '../../src/utils/goalBook'
import { digestOf, pictureIn } from './pages'
import { unitCourses } from '../lib/unitCourses'
import { bookBlocks, type Book } from './readCourse'
import { openBrowser } from './browser'

/** Where the originals lie: those of the school subjects together, those of another course beside its landscape. */
const FOLDERS = ['curricula/DE/Gymnasium/visualizations', ...unitCourses.map(({ directory }) => `${directory}/static/assets/goal-visualizations`)]
const SIZES = { seite: { width: 960, quality: .72 }, karte: { width: 400, quality: .66 } }
type Size = keyof typeof SIZES
type Wish = { original: string; size: Size }

/** Runs in the browser, which can read and write every kind of picture. Answers with the picture in every size. */
async function shrink([url, sizes]: readonly [string, readonly { width: number; quality: number }[]]): Promise<string[]> {
  const picture = await createImageBitmap(await (await fetch(url)).blob())
  return Promise.all(sizes.map(async ({ width, quality }) => {
    const scale = Math.min(1, width / picture.width), canvas = new OffscreenCanvas(Math.round(picture.width * scale), Math.round(picture.height * scale)), brush = canvas.getContext('2d')!
    brush.imageSmoothingQuality = 'high'
    brush.drawImage(picture, 0, 0, canvas.width, canvas.height)
    const blob = await canvas.convertToBlob({ type: 'image/webp', quality })
    return new Promise<string>(resolve => { const reader = new FileReader(); reader.onload = () => resolve((reader.result as string).split(',')[1]); reader.readAsDataURL(blob) })
  }))
}

/** Answers with the digest of every original. `root` is the repository with the originals. */
export async function makePictures(books: readonly Book[], root: string, folder: string, atOnce: number): Promise<ReadonlyMap<string, string>> {
  const wishes = new Map<string, Wish>(), originals = new Map<string, string>(), digests = new Map<string, string>()
  const wish = (original: string, size: Size) => {
    if (!originals.has(original)) {
      const path = FOLDERS.map(one => join(root, one, original.slice(PICTURE_SOURCE.length))).find(existsSync)
      if (!path || !original.startsWith(PICTURE_SOURCE)) throw new Error(`There is no picture ${original}`)
      originals.set(original, path)
      digests.set(original, digestOf(readFileSync(path)))
    }
    wishes.set(readingPicture(original, size), { original, size })
  }
  for (const language of ['de', 'en'] as const) for (const { block } of books.flatMap(bookBlocks)) {
    const pictures = block.goals.flatMap(goal => pictureIn(goal, language) ?? [])
    pictures.forEach(picture => wish(picture, 'seite'))
    if (pictures[0]) wish(pictures[0], 'karte')
  }

  const ledgerFile = join(folder, 'bilder.json'), ledger: Record<string, string> = existsSync(ledgerFile) ? JSON.parse(readFileSync(ledgerFile, 'utf8')) : {}
  const fileOf = (made: string) => join(folder, made.slice(BOOK_PICTURES.length)), markOf = ({ original, size }: Wish) => digestOf([digests.get(original), SIZES[size]])
  // A picture is unpacked once for all its sizes.
  const byOriginal = new Map<string, [string, Wish][]>()
  for (const [made, one] of wishes) if (ledger[made] !== markOf(one) || !existsSync(fileOf(made))) {
    mkdirSync(dirname(fileOf(made)), { recursive: true })
    if (!made.endsWith('.svg')) byOriginal.set(one.original, [...byOriginal.get(one.original) ?? [], [made, one]])
    else { copyFileSync(originals.get(one.original)!, fileOf(made)); ledger[made] = markOf(one) }
  }
  // What is made stays made, also when the build ends early.
  const keepLedger = () => writeFileSync(ledgerFile, `${JSON.stringify(Object.fromEntries(Object.entries(ledger).filter(([made]) => wishes.has(made)).sort()), null, 1)}\n`)
  const jobs = [...byOriginal]
  console.log(`${originals.size} pictures, ${jobs.length} to make`)
  if (jobs.length) {
    const browser = await openBrowser()
    try {
      await Promise.all(Array.from({ length: Math.min(atOnce, jobs.length) }, async () => {
        const page = await browser.newPage()
        await page.route('https://pictures.invalid/**', route => {
          const path = originals.get(new URL(route.request().url()).pathname)
          return path ? route.fulfill({ path }) : route.fulfill({ contentType: 'text/html', body: '<!doctype html>' })
        })
        await page.goto('https://pictures.invalid/')
        for (let job = jobs.shift(); job; job = jobs.shift()) {
          const [original, sizes] = job, done = await page.evaluate(shrink, [original, sizes.map(([, { size }]) => SIZES[size])] as const)
          sizes.forEach(([made, one], index) => {
            writeFileSync(fileOf(made), Buffer.from(done[index], 'base64'))
            ledger[made] = markOf(one)
          })
        }
      }))
    } finally {
      await browser.close()
      keepLedger()
    }
  }
  // What no book shows any more leaves the folder.
  for (const name of readdirSync(folder, { recursive: true, encoding: 'utf8' })) if (/\.(?:webp|svg)$/u.test(name) && !wishes.has(BOOK_PICTURES + name)) rmSync(join(folder, name))
  keepLedger()
  return digests
}
