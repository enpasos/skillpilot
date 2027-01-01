// SPDX-License-Identifier: Apache-2.0
/**
 * Opens every level of the learning map of a school course in both languages, on a laptop and on a phone, and reports what
 * a reader could not see: a cut title or heading, an arrow behind a box or under a button, two arrows on one line, overlapping
 * boxes and titles below 9 px. It is the first half of the reading "readable" (M8, condition 5); the second half is a reader who
 * looks at the pictures. The report names the digest of the map it measured (lib/schoolCourseQuality.ts).
 *
 * Usage, in app/: npx tsx scripts/measureSchoolCourseMap.ts --subject <mathematik|physik|chemie|biologie|wirtschaft>
 *     --course <seki|gk|lk> [--out <directory>] [--pictures] [--pages <n>]
 * `--out` receives measurement.json and with --pictures one picture per level. The exit code is 1 when anything was found.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import type { Page } from 'playwright'
import { evaluateSchoolCourses, schoolCourses } from './generateSchoolBuildingBlockStatus'
import { wholeCourseKeys, type WholeCourseKey } from './lib/schoolCourseQuality'
import { openSchoolCourseMaps, type MapLanguage } from './lib/schoolCourseMapPage'

export const mapVariants = (['de', 'en'] as const).flatMap(language =>
  [{ screen: 'laptop', size: { width: 1366, height: 860 } }, { screen: 'phone', size: { width: 390, height: 844 } }].map(entry => ({ language: language as MapLanguage, ...entry })))
export const smallestTitle = 9

/** What one level shows. Every list names boxes by their titles. */
export interface LevelMeasure {
  boxes: number; arrows: number; titlePx: number; outside: number
  cutTitles: string[]; hiddenArrows: string[]; joinedArrows: string[]; overlappingBoxes: string[]; smallTitles: boolean
}

/** Runs in the page: reads the drawn boxes and arrows of the level on screen, in the units of the board, so that the zoom does not count. */
export function measureLevel(smallest: number): LevelMeasure {
  const flow = document.querySelector('.lum-flow')!.getBoundingClientRect()
  const camera = new DOMMatrix(getComputedStyle(document.querySelector('.react-flow__viewport')!).transform), zoom = camera.a
  const onBoard = ({ left, top, right, bottom }: DOMRect) => {
    const x = (value: number) => (value - flow.left - camera.e) / zoom, y = (value: number) => (value - flow.top - camera.f) / zoom
    return new DOMRect(x(left), y(top), x(right) - x(left), y(bottom) - y(top))
  }
  const inset = (box: DOMRect, by: number) => ({ left: box.left + by, right: box.right - by, top: box.top + by, bottom: box.bottom - by })
  const contains = (box: ReturnType<typeof inset>, x: number, y: number) => x > box.left && x < box.right && y > box.top && y < box.bottom
  const boxes = [...document.querySelectorAll<HTMLElement>('.lum-node')].map(node => {
    const strong = node.querySelector<HTMLElement>('.lum-node-copy > strong')!
    return { id: node.dataset.entryId!, title: strong.textContent ?? '', screen: node.getBoundingClientRect(), rect: onBoard(node.getBoundingClientRect()), strong }
  })
  const titleOf = (id: string) => boxes.find(box => box.id === id)?.strong.closest('button')?.title ?? id
  // A line counts as cut when a third of it lies outside its title. The invisible copy of a formula for screen readers does not count.
  const cut = ({ strong }: typeof boxes[number]) => {
    const clip = strong.getBoundingClientRect()
    const texts = document.createTreeWalker(strong, NodeFilter.SHOW_TEXT)
    for (let text = texts.nextNode(); text; text = texts.nextNode()) {
      if (!text.textContent?.trim() || text.parentElement?.closest('.katex-mathml')) continue
      const range = document.createRange()
      range.selectNodeContents(text)
      for (const line of range.getClientRects()) {
        if (line.bottom > clip.bottom + line.height / 3 || line.right > clip.right + 3 * zoom) return true
      }
    }
    return false
  }
  const up = document.querySelector('.lum-up')?.getBoundingClientRect(), button = up && onBoard(up)
  const arrows = [...document.querySelectorAll<SVGGElement>('.react-flow__edge')].flatMap(edge => {
    const path = edge.querySelector<SVGPathElement>('.react-flow__edge-path')
    if (!path) return []
    const [source, target] = (edge.dataset.id ?? '').replace(/^[a-z]+:/u, '').split('->')
    const length = path.getTotalLength(), steps = Math.max(2, Math.ceil(length))
    const points = Array.from({ length: steps + 1 }, (_, index) => path.getPointAtLength(length * index / steps))
    return [{ source, name: `${titleOf(source)} → ${titleOf(target)}`, points }]
  })
  const hiddenArrows = arrows.flatMap(({ name, points }) => {
    const over = boxes.find(box => { const inner = inset(box.rect, 3); return points.some(point => contains(inner, point.x, point.y)) })
    return over ? [`${name} (${titleOf(over.id)})`] : button && points.some(point => contains(inset(button, 0), point.x, point.y)) ? [`${name} (Zurück)`] : []
  })
  // Two arrows may cross, and on a phone the arrows of one box share a lane until they branch off. More than 12 px on the
  // line of another box would show a connection that does not exist.
  const drawn = new Map<string, Set<number>>()
  arrows.forEach(({ points }, index) => points.forEach(({ x, y }) => {
    const key = `${Math.round(x)} ${Math.round(y)}`
    drawn.set(key, (drawn.get(key) ?? new Set()).add(index))
  }))
  const shared = new Map<string, number>()
  for (const users of drawn.values()) for (const a of users) for (const b of users) if (a < b && arrows[a].source !== arrows[b].source) shared.set(`${a} ${b}`, (shared.get(`${a} ${b}`) ?? 0) + 1)
  const joinedArrows = [...shared].filter(([, points]) => points > 12).map(([pair]) => pair.split(' ').map(index => arrows[Number(index)].name).join(' = '))
  const overlappingBoxes = boxes.flatMap((a, index) => boxes.slice(index + 1).filter(b => Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left) > 1
    && Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top) > 1).map(b => `${titleOf(a.id)} = ${titleOf(b.id)}`))
  const titlePx = Math.round(120 * zoom) / 10
  // The name of the level and the name on the button that leads out of it are titles as well.
  const cutNames = [...document.querySelectorAll<HTMLElement>('.lum-breadcrumb h1, .lum-up > span')]
    .filter(name => name.scrollWidth > name.clientWidth + 1 || name.scrollHeight > name.clientHeight + 1).map(name => name.textContent ?? '')
  return { boxes: boxes.length, arrows: arrows.length, titlePx, cutTitles: [...boxes.filter(cut).map(box => titleOf(box.id)), ...cutNames], hiddenArrows, joinedArrows, overlappingBoxes,
    outside: boxes.filter(({ screen }) => screen.left < flow.left - 1 || screen.right > flow.right + 1 || screen.top < flow.top - 1 || screen.bottom > flow.bottom + 1).length,
    smallTitles: titlePx < smallest }
}

export const findingsOf = (level: LevelMeasure) => [...level.cutTitles.map(title => `Titel abgeschnitten: ${title}`), ...level.hiddenArrows.map(arrow => `Pfeil verdeckt: ${arrow}`),
  ...level.joinedArrows.map(arrows => `Pfeile auf einer Linie: ${arrows}`), ...level.overlappingBoxes.map(pair => `Kästen übereinander: ${pair}`),
  ...(level.smallTitles ? [`Titel nur ${level.titlePx} px groß`] : [])]

/** The map draws only the boxes in sight. The button of the map brings a larger level onto the screen whole. */
async function wholeLevel(page: Page, scope: string) {
  await page.getByRole('button', { name: /^(?:Diese Ebene einpassen|Fit this level)$/u }).click()
  await settled(page, scope, true)
}

/** A small picture loads after its box. A screenshot shows the level as a learner sees it, so it waits until every picture is drawn. */
async function screenshot(page: Page, path: string) {
  await page.waitForFunction(() => Promise.all([...document.querySelectorAll<HTMLImageElement>('.lum-node-picture')]
    .map(picture => picture.decode().catch(() => undefined))).then(() => true))
  await page.screenshot({ path })
}

/** The number of boxes the level announces to a screen reader, drawn or not. */
const boxesOf = (page: Page) => page.evaluate(() => Number(document.querySelector('.lum-sr-only[role="status"]')?.textContent?.match(/(\d+)\D*$/u)?.[1]))

/** Waits until the level stands still, with every announced box where it has to be complete. A level can come back with its boxes out of sight. */
async function settled(page: Page, scope: string, complete = false) {
  await page.waitForFunction(({ id, all }) => {
    const canvas = document.querySelector('.lum-canvas'), boxes = [...document.querySelectorAll('.react-flow__node')]
    const announced = Number(document.querySelector('.lum-sr-only[role="status"]')?.textContent?.match(/(\d+)\D*$/u)?.[1])
    if (canvas?.getAttribute('data-scope-id') !== id || canvas.getAttribute('aria-busy') !== 'false' || (all && boxes.length !== announced)) return false
    const now = boxes.map(box => { const { x, y, width } = box.getBoundingClientRect(); return [x, y, width].map(Math.round).join() }).join(' ')
    const state = window as unknown as { mapWas?: string }
    const still = state.mapWas === now
    state.mapWas = now
    return still
  }, { id: scope, all: complete }, { polling: 60 }).catch(async () => {
    throw new Error(`The level ${scope} does not stand still: ${await page.evaluate(() => JSON.stringify({ scope: document.querySelector('.lum-canvas')?.getAttribute('data-scope-id'),
      busy: document.querySelector('.lum-canvas')?.getAttribute('aria-busy'), boxes: document.querySelectorAll('.react-flow__node').length,
      status: document.querySelector('.lum-sr-only[role="status"]')?.textContent, error: document.querySelector('.lum-layout-error')?.textContent }))}`)
  })
}

async function main() {
  const argument = (name: string) => { const at = process.argv.indexOf(name); return at < 0 ? undefined : process.argv[at + 1] }
  const subject = schoolCourses.find(source => source.subject === argument('--subject'))?.subject
  const course = wholeCourseKeys.find(key => key === argument('--course')) as WholeCourseKey | undefined
  if (!subject || !course) throw new Error('usage: measureSchoolCourseMap.ts --subject <mathematik|physik|chemie|biologie|wirtschaft> --course <seki|gk|lk> [--out <directory>] [--pictures] [--pages <n>]')
  const out = argument('--out') && resolve(argument('--out')!), pictures = process.argv.includes('--pictures')
  if (pictures && !out) throw new Error('--pictures needs --out')
  if (out) mkdirSync(out, { recursive: true })
  const mapSha256 = evaluateSchoolCourses().find(row => row.subject === subject)!.wholeCourses.find(row => row.course === course)!.digests.map
  const maps = await openSchoolCourseMaps(), started = Date.now(), errors: string[] = []
  type Level = LevelMeasure & { language: MapLanguage; screen: string; path: string[]; picture?: string; findings: string[] }
  const levels: Level[] = []
  try {
    await Promise.all(mapVariants.map(async ({ language, screen, size }) => {
      // The pages of one variant share its open levels and take the newest first, so that each stays near where it is.
      const root = { ids: [] as string[], titles: [] as string[] }, queue = [root]
      let working = 0
      await Promise.all(Array.from({ length: Number(argument('--pages') ?? 3) }, async () => {
        const map = await maps.open({ subject, course, language, size }), { page } = map
        page.setDefaultTimeout(15_000)
        // The address of a course without M8 begins at the choice of courses. The map lies one level below.
        const own = page.getByTestId('learning-map-courses').locator(`a.lum-course[href="/explorer?l=${maps.landscapeId(subject)}&course=${course}&map=1"]`)
        if (await own.count()) {
          await own.click()
          await page.locator('.lum-canvas[aria-busy="false"] .react-flow__node').first().waitFor()
        }
        const rootScope = (await page.locator('.lum-canvas').getAttribute('data-scope-id'))!
        let here: string[] = []
        for (;;) {
          const level = queue.pop()
          if (!level) { if (!working) break; await page.waitForTimeout(40); continue }
          working++
          while (here.some((id, index) => level.ids[index] !== id)) {
            here = here.slice(0, -1)
            await page.getByTestId('learning-map-up').click()
            await settled(page, here.at(-1) ?? rootScope)
          }
          for (const id of level.ids.slice(here.length)) {
            // The box of the next level can lie outside the screen, where the map does not draw it.
            const enter = () => page.evaluate(entry => {
              const box = document.querySelector<HTMLElement>(`.lum-node[data-entry-id="${entry}"] .lum-node-open`)
              box?.click()
              return Boolean(box)
            }, id)
            if (!await enter()) {
              await wholeLevel(page, here.at(-1) ?? rootScope)
              if (!await enter()) throw new Error(`The box ${id} is not on its level.`)
            }
            here = [...here, id]
            await settled(page, id)
          }
          await page.mouse.move(size.width / 2, 4)
          const picture = join(out ?? '', `${screen}-${language}-${level.ids.length ? level.ids.map(id => id.slice(-8)).join('-') : 'start'}`)
          const sight = await page.evaluate(measureLevel, smallestTitle), announced = await boxesOf(page)
          if (pictures) await screenshot(page, `${picture}.png`)
          let measure = { ...sight, outside: announced - sight.boxes + sight.outside }
          if (measure.outside) {
            await wholeLevel(page, here.at(-1) ?? rootScope)
            const whole = await page.evaluate(measureLevel, smallestTitle)
            measure = { ...whole, titlePx: sight.titlePx, smallTitles: sight.smallTitles, outside: measure.outside, hiddenArrows: [...new Set([...sight.hiddenArrows, ...whole.hiddenArrows])] }
            if (pictures) await screenshot(page, `${picture}-whole.png`)
          }
          levels.push({ language, screen, path: level.titles, ...(pictures && { picture: `${basename(picture)}.png` }), ...measure, findings: findingsOf(measure) })
          const below = await page.locator('.lum-node').evaluateAll(nodes => nodes.flatMap(node => ['unit', 'cluster'].includes((node as HTMLElement).dataset.entryKind!)
            && node.querySelector('.lum-node-open') ? [{ id: (node as HTMLElement).dataset.entryId!, title: node.querySelector('button')!.title }] : []))
          queue.push(...below.reverse().map(({ id, title }) => ({ ids: [...level.ids, id], titles: [...level.titles, title] })))
          working--
        }
        errors.push(...map.errors)
        await page.context().close()
      }))
    }))
  } finally {
    await maps.close()
  }
  levels.sort((a, b) => a.screen.localeCompare(b.screen) || a.language.localeCompare(b.language) || a.path.join('\0').localeCompare(b.path.join('\0'), 'de'))
  for (const { language, screen } of mapVariants) {
    const own = levels.filter(level => level.language === language && level.screen === screen)
    console.log(`${screen} ${language}: ${own.length} Ebenen, ${own.reduce((sum, level) => sum + level.boxes, 0)} Kästen, ${own.reduce((sum, level) => sum + level.arrows, 0)} Pfeile, `
      + `kleinster Titel ${Math.min(...own.map(level => level.titlePx))} px, ${own.filter(level => level.outside).length} Ebenen zum Schieben, ${own.reduce((sum, level) => sum + level.findings.length, 0)} Befunde`)
  }
  for (const level of levels) for (const finding of level.findings) console.log(`  ${level.screen} ${level.language} · ${level.path.join(' › ') || 'Start'} · ${finding}`)
  for (const error of errors) console.log(`  Fehler der Seite: ${error}`)
  if (out) writeFileSync(join(out, 'measurement.json'), JSON.stringify({ subject, course, mapSha256, errors, levels }, null, 1) + '\n')
  console.log(`Karte ${subject} ${course}, Prüfwert ${mapSha256}, gemessen in ${Math.round((Date.now() - started) / 1000)} s.`)
  if (errors.length || levels.some(level => level.findings.length)) process.exitCode = 1
}

if (process.argv[1] && import.meta.url === new URL(`file://${resolve(process.argv[1])}`).href) await main()
