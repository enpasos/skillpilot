// SPDX-License-Identifier: Apache-2.0
/**
 * „Lernkarte erkunden“ of a school course on the real application: an address opens the map of one course for a visitor, an
 * unfinished one says so, and the choice of courses holds exactly the ones with M8. A course that teaches blocks of another
 * subject shows them. The measurement of the map finds what a reader could not see.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { courseView, schoolCourses } from './generateSchoolBuildingBlockStatus'
import { openSchoolCourseMaps } from './lib/schoolCourseMapPage'
import { wholeCourseKeys } from './lib/schoolCourseQuality'
import { findingsOf, measureLevel, smallestTitle } from './measureSchoolCourseMap'

const status = JSON.parse(readFileSync(new URL('../../docs/qa-ci/status/curriculum-quality-status.json', import.meta.url), 'utf8')) as {
  curricula: { landscapeId: string; courses?: { course: string; level: string }[] }[] }
const finished = status.curricula.flatMap(({ landscapeId, courses }) => (courses ?? [])
  .filter(({ level }) => level === 'M8' || level === 'M9').map(({ course }) => `${landscapeId} ${course}`))
const maps = await openSchoolCourseMaps()
try {
  const laptop = { width: 1366, height: 860 }
  const isFinished = ({ subject, course }: { subject: string; course: string }) => finished.includes(`${maps.landscapeId(subject)} ${course}`)
  // A finished course on the laptop and an unfinished one on the phone, as long as the published state has both.
  // A subject that is only cut has no map yet, so there is nothing to open.
  const all = schoolCourses.flatMap(({ subject }) => wholeCourseKeys.map(course => ({ subject, course })))
    .filter(({ subject, course }) => courseView(subject, course).rootNodes.length > 0)
  const onLaptop = { subject: 'chemie', course: 'gk' } as const
  const onPhone = all.find(entry => isFinished(entry) !== isFinished(onLaptop)) ?? all[0]
  const [german, english] = await Promise.all([
    maps.open({ ...onLaptop, language: 'de', size: laptop }),
    maps.open({ ...onPhone, language: 'en', size: { width: 390, height: 844 } }),
  ])
  // The list of finished school courses is the published state, neither more nor less.
  const listed = await german.page.evaluate(async path => (await import(path)).FINISHED_SCHOOL_COURSES, '/src/utils/publicLearningMap.ts') as { landscapeId: string; course: string }[]
  const name = (entry: { landscapeId: string; course: string }) => `${entry.landscapeId} ${entry.course}`
  assert.deepEqual(listed.map(name).sort(), [...finished].sort(), 'FINISHED_SCHOOL_COURSES in publicLearningMap.ts names the courses with M8')

  for (const [{ page, errors, requests }, here, algebra, up, done, work] of [
    [german, onLaptop, 'Lineare Algebra', 'Zurück zu: Kurse', 'Hier stehen die Kurse, deren Lernkarte schon fertig ist.', 'An der Lernkarte „'],
    [english, onPhone, 'Linear Algebra', 'Back to: Courses', 'These are the courses whose learning map is finished.', 'The learning map “'],
  ] as const) {
    const choice = page.getByTestId('learning-map-courses')
    // A finished course opens at once, with the choice one level above. An unfinished one begins there and says so.
    if (isFinished(here)) await page.getByRole('button', { name: up, exact: true }).click()
    await choice.waitFor()
    assert.ok((await page.getByTestId('learning-map-root-note').innerText()).startsWith(isFinished(here) ? done : work), 'the map says whether it is finished')
    const links = await choice.locator('a.lum-course').evaluateAll(boxes => boxes.map(entry => entry.getAttribute('href')!))
    const schools = links.map(link => new URLSearchParams(link.split('?')[1])).filter(link => link.has('course')).map(link => `${link.get('l')} ${link.get('course')}`)
    const own = `${maps.landscapeId(here.subject)} ${here.course}`
    assert.deepEqual(schools.sort(), [...new Set([...finished, own])].sort(), 'it leads to every finished map and to its own')
    assert.match(await choice.getByRole('link', { name: algebra }).getAttribute('href') ?? '', /^\/explorer\?l=.*&map=1$/u, 'the course in linear algebra is one click away')
    assert.deepEqual(errors, [])
    assert.deepEqual(requests.filter(request => !request.startsWith('GET ') || /learners|updates/u.test(request)), [], 'nothing about a learner is read or written')
    assert.deepEqual(requests.filter(request => request.includes('/closure')).map(request => /landscapes\/([^/]+)\/closure/u.exec(request)![1]).filter(id => id !== maps.landscapeId(here.subject)), [],
      'a visitor loads the course, not every subject of the school')
    assert.deepEqual(requests.filter(request => request.includes('goal-source-rationales')), [], 'the reasons of all goals wait until a goal card can be seen')
  }

  const { page } = german
  // Politics and Economics teaches whole blocks of Economics: its half-year Q2 holds nothing else.
  const politics = await maps.open({ subject: 'politik-und-wirtschaft', course: 'gk', language: 'de', size: laptop })
  if (isFinished({ subject: 'politik-und-wirtschaft', course: 'gk' })) await politics.page.getByRole('button', { name: 'Zurück zu: Kurse', exact: true }).click()
  for (const [current, subject, title] of [[politics.page, 'politik-und-wirtschaft', 'Politik und Wirtschaft'], [page, 'chemie', 'Chemie']] as const) {
    const stage = courseView(subject, 'gk').rootNodes[0] as { children: { kind: string; label?: string; children?: { kind: string; label?: string }[] }[] }
    await current.locator('.lum-canvas[aria-busy="false"]').waitFor()
    await current.getByRole('link', { name: new RegExp(`${title} Grundkurs`, 'u') }).click()
    await current.getByRole('heading', { name: `${title} · Grundkurs`, exact: true }).waitFor()
    await current.locator('.lum-canvas[aria-busy="false"] .react-flow__node').first().waitFor()
    const boxes = await current.locator('.lum-node button.lum-node-main').evaluateAll(buttons => buttons.map(button => (button as HTMLElement).title))
    // A section with one task only, as Q4 can be, stands on the map as this task.
    const halfYears = stage.children[0].children!.filter(({ kind, label }) => kind === 'structure' && !label!.startsWith('Q4'))
    assert(halfYears.length >= 5)
    for (const { label } of halfYears) assert(boxes.includes(label!), `${title}: ${label} of the course's view stands on the map`)
  }
  assert.deepEqual(politics.errors, [])

  // The measurement reads the level as it is, and it sees each defect when there is one.
  assert.deepEqual(findingsOf(await page.evaluate(measureLevel, smallestTitle)), [], 'this level is readable')
  const defect = async (style: string, expected: RegExp) => {
    const tag = await page.addStyleTag({ content: style })
    await page.waitForTimeout(50)
    const findings = findingsOf(await page.evaluate(measureLevel, smallestTitle))
    assert(findings.some(finding => expected.test(finding)), `${expected} is found: ${findings.join(' | ')}`)
    await tag.evaluate(element => (element as HTMLElement).remove())
  }
  await defect('.lum-node-copy > strong { max-height: 6px !important; }', /^Titel abgeschnitten: /u)
  await defect('.react-flow__node { width: 420px !important; } .lum-node { width: 420px !important; }', /^Pfeil verdeckt: /u)
  await defect('.lum-node { width: 700px !important; }', /^Kästen übereinander: /u)
  await page.getByRole('button', { name: 'Karte verkleinern' }).click({ clickCount: 5 })
  await page.waitForTimeout(100)
  assert(findingsOf(await page.evaluate(measureLevel, smallestTitle)).some(finding => /^Titel nur /u.test(finding)), 'titles below 9 px are found')
  console.log('Public map of a school course passed: address, note, list of finished courses, levels of the view, no learner; the measurement finds cut titles, hidden arrows, overlapping boxes and small titles.')
} finally {
  await maps.close()
}
