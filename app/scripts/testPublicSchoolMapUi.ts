// SPDX-License-Identifier: Apache-2.0
/**
 * „Lernkarte erkunden“ of a school course on the real application: an address opens the map of one course for a visitor, an
 * unfinished one says so, and only courses with M8 are listed. The measurement of the map finds what a reader could not see.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { courseView } from './generateSchoolBuildingBlockStatus'
import { openSchoolCourseMaps } from './lib/schoolCourseMapPage'
import { findingsOf, measureLevel, smallestTitle } from './measureSchoolCourseMap'

const status = JSON.parse(readFileSync(new URL('../../docs/qa-ci/status/curriculum-quality-status.json', import.meta.url), 'utf8')) as {
  curricula: { landscapeId: string; courses?: { course: string; level: string }[] }[] }
const maps = await openSchoolCourseMaps()
try {
  const laptop = { width: 1366, height: 860 }
  const [german, english] = await Promise.all([
    maps.open({ subject: 'chemie', course: 'gk', language: 'de', size: laptop }),
    maps.open({ subject: 'biologie', course: 'seki', language: 'en', size: { width: 390, height: 844 } }),
  ])
  // The list of finished school courses is the published state, neither more nor less.
  const listed = await german.page.evaluate(async path => (await import(path)).FINISHED_SCHOOL_COURSES, '/src/utils/publicLearningMap.ts') as { landscapeId: string; course: string }[]
  const name = (entry: { landscapeId: string; course: string }) => `${entry.landscapeId} ${entry.course}`
  assert.deepEqual(listed.map(name).sort(), status.curricula.flatMap(({ landscapeId, courses }) => (courses ?? [])
    .filter(({ level }) => level === 'M8' || level === 'M9').map(({ course }) => name({ landscapeId, course }))).sort(),
  'FINISHED_SCHOOL_COURSES in publicLearningMap.ts names the courses with M8')

  for (const [{ page, errors, requests }, work, algebra] of [
    [german, 'An dieser Lernkarte wird noch gearbeitet.', 'Lineare Algebra'],
    [english, 'This learning map is still being worked on.', 'Linear Algebra'],
  ] as const) {
    const note = page.getByTestId('learning-map-root-note')
    assert.match(await note.innerText(), new RegExp(`^${work.replaceAll('.', '\\.')}`), 'an unfinished map says so')
    assert.match(await note.getByRole('link', { name: algebra, exact: true }).getAttribute('href') ?? '', /^\/explorer\?l=.*&map=1$/u, 'the finished map is one click away')
    assert.deepEqual(errors, [])
    assert.deepEqual(requests.filter(request => !request.startsWith('GET ') || /learners|updates/u.test(request)), [], 'nothing about a learner is read or written')
  }

  const { page } = german
  const open = async (title: string) => {
    await page.locator('.lum-node', { has: page.locator(`button[title="${title}"]`) }).locator('.lum-node-open').click()
    await page.locator('h2, .lum-breadcrumb, .lum-scope-title').filter({ hasText: title }).first().waitFor()
    await page.locator('.lum-canvas[aria-busy="false"] .react-flow__node').first().waitFor()
  }
  const stage = courseView('chemie', 'gk').rootNodes[0] as { children: { kind: string; label?: string; children?: { kind: string; label?: string }[] }[] }
  await open('Sekundarstufe II')
  const boxes = await page.locator('.lum-node button.lum-node-main').evaluateAll(buttons => buttons.map(button => (button as HTMLElement).title))
  // A section with one task only, as Q4 can be, stands on the map as this task.
  const halfYears = stage.children[0].children!.filter(({ kind, label }) => kind === 'structure' && !label!.startsWith('Q4'))
  assert(halfYears.length >= 5)
  for (const { label } of halfYears) assert(boxes.includes(label!), `${label} of the course's view stands on the map`)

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
