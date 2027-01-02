import 'katex/dist/katex.min.css'
import { createElement } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import '../../../src/index.css'
import '../../../src/components/courseBox/courseBox.css'
import '../../../src/components/goalBook/book.css'
import '../../../src/components/goalBook/paper.css'
import { BookPaper } from '../../../src/components/goalBook/BookPaper'
import { measureFormulas } from '../../../src/components/goalBook/formulaWidths'
import { contentsUrl, loadBookFile, pageUrl, type BookContents, type BookPage, type Language } from '../../../src/utils/goalBook'

declare global { interface Window { drawBook: (bookId: string, partId: string, language: Language, numbers?: Record<string, number>, close?: string[]) => Promise<string> } }

const root = createRoot(document.getElementById('root')!), jpegs = new Map<string, Promise<string>>()
/** As wide as a column of 87 mm with 245 dots per inch. */
const PRINT_WIDTH = 840
/** A PDF keeps a JPEG as it is and stores every other picture without loss, which makes it ten times as large. */
async function asJpeg(url: string): Promise<string> {
  const picture = await createImageBitmap(await (await fetch(url)).blob()), width = Math.min(PRINT_WIDTH, picture.width), height = Math.round(picture.height * width / picture.width)
  const canvas = new OffscreenCanvas(width, height), brush = canvas.getContext('2d')!
  brush.fillStyle = '#fff'
  brush.fillRect(0, 0, width, height)
  brush.imageSmoothingQuality = 'high'
  brush.drawImage(picture, 0, 0, width, height)
  return URL.createObjectURL(await canvas.convertToBlob({ type: 'image/jpeg', quality: .78 }))
}

/** The picture is there. Printing unpacks it itself; to have a hundred pictures unpacked at once is too much for a page. */
const loaded = (image: HTMLImageElement) => new Promise<void>((resolve, reject) => {
  const check = () => { if (image.naturalWidth) resolve(); else reject(new Error(`No picture at ${image.src}`)) }
  if (image.complete) check()
  else { image.onload = check; image.onerror = check }
})

/** In a PDF a link leads to its place in the same PDF, and to the website for everything that stands elsewhere. */
function leadOut(link: HTMLAnchorElement) {
  const address = link.getAttribute('href')!, goal = /#(goal-[0-9a-f-]+)$/u.exec(address)?.[1]
  link.setAttribute('href', goal && document.getElementById(goal) ? `#${goal}` : `https://skillpilot.com${address}`)
}

/** Draws a grade for paper and answers with its title when every picture and font is there. */
window.drawBook = async (bookId, partId, language, numbers, close) => {
  const [book, page] = await Promise.all([loadBookFile<BookContents>(contentsUrl(bookId, language)), loadBookFile<BookPage>(pageUrl(bookId, partId, language))])
  const part = book.parts.find(({ id }) => id === partId)!, title = `${book.title}, ${part.title}`
  document.documentElement.lang = language
  document.title = `${title} · SkillPilot`
  document.documentElement.style.setProperty('--paper-title', JSON.stringify(`SkillPilot · ${title}`))
  const pictures = [...new Set(page.blocks.flatMap(block => block.goals.flatMap(({ picture }) => picture?.endsWith('.webp') ? [picture] : [])))]
  const urls = new Map(await Promise.all(pictures.map(async url => {
    if (!jpegs.has(url)) jpegs.set(url, asJpeg(url))
    return [url, await jpegs.get(url)!] as const
  })))
  const drawn = { blocks: page.blocks.map(block => ({ ...block, goals: block.goals.map(goal => goal.picture ? { ...goal, picture: urls.get(goal.picture) ?? goal.picture } : goal) })) }
  // Every part is drawn from scratch, because its links have been changed behind the back of React.
  flushSync(() => root.render(createElement(MemoryRouter, { key: `${bookId}/${partId}.${language}` }, createElement(BookPaper, { book, part, page: drawn, language, numbers, close }))))
  document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]').forEach(leadOut)
  await Promise.all([...document.images].map(loaded))
  await document.fonts.ready
  measureFormulas(document)
  // Anything that is wider than the page makes the browser shrink the whole book.
  if (document.documentElement.scrollWidth > innerWidth + 1) {
    const wide = [...document.querySelectorAll('.paper-block :is(.base, table, pre, a, h2, h4, p)')].find(one => one.getBoundingClientRect().right > innerWidth + 1)
    throw new Error(`${title}: wider than the page is "${wide?.textContent?.slice(0, 80)}" in ${wide?.closest('.paper-block')?.id}`)
  }
  return title
}
