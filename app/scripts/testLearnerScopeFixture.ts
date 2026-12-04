// SPDX-License-Identifier: Apache-2.0
// What a learner's Cockpit asks the view lookup for and which subjects it admits to their catalog units, for one stored
// Personal Curriculum (decision of 4 December 2026, by Claude under the Product Owner's standing approval after the
// independent review: the backend's delivery is unchanged, the learner's Cockpit reads the stored Personal Curriculum as
// the backend does, the display filter is no input). Asserts the shared fixture
// (contracts/composition-view/v1.4/examples/learner-scope/expected-learner-scopes.json, which the backend asserts too,
// LearnerScopeFixtureTest) through the functions useAppCore runs: the request plan of every landscape of the learner's
// tree, the dispatch of each request (the query sent, 204 and a settled "no view" without a lookup) and the admission to
// catalog units. Then the same plan for every Gymnasium subject, Land, stage and stored course (960 combinations times
// four course states), that the trainer's scope keeps its behaviour (class filter where nothing is stored), and that a
// settled "no view" stays apart from a failed lookup.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { prepareLandscapeEntries } from '../src/hooks/useLandscapes'
import type { SkillLandscape } from '../src/landscapeTypes'
import { selectCatalogUnitLandscapeIds } from '../src/utils/catalogUnitsByRule'
import {
  deriveRuntimeCompositionScope, isLearnerViewCandidate, learnerCompositionMatchQuery, planLearnerCompositionRequest,
  resolveLearnerCompositionRequest,
} from '../src/utils/compositionViewRuntime'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../src/utils/curriculumDisplay'
import { KNOWN_JURISDICTIONS } from '../src/utils/jurisdictionMetadata'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const FIXTURE = 'contracts/composition-view/v1.4/examples/learner-scope/expected-learner-scopes.json'
type Query = Record<string, string>
type Expected = { request: Query | null; match: string | null; backendViews: string[]; catalogUnits: boolean }
type Case = { id: string; curriculumId: string; displayFilter?: string; personalCurriculum: unknown; landscapes: Record<string, Expected> }
const fixture = JSON.parse(readFileSync(resolve(root, FIXTURE), 'utf8')) as {
  landscapes: Record<string, string>; cases: Case[]
  matrix: { jurisdictions: string[]; stages: string[]; courses: Array<string | null>; personalCurriculum: unknown; request: Query }
}
assert.equal(fixture.landscapes.$ROOT, CANONICAL_GYMNASIUM_ROOT_ID)
assert.deepEqual([...fixture.matrix.jurisdictions].sort(), [...KNOWN_JURISDICTIONS].sort(), 'the matrix runs every Land')

const substitute = <T>(value: T, values: Record<string, string>): T => {
  let text = JSON.stringify(value)
  for (const [key, replacement] of Object.entries(values).sort(([left], [right]) => right.length - left.length)) {
    text = text.replaceAll(key, replacement)
  }
  return JSON.parse(text) as T
}
const canonicalDir = resolve(root, 'curricula/DE/Gymnasium/canonical')
const catalogs = new Map(readdirSync(canonicalDir).filter(file => file.endsWith('.json')).sort()
  .map(file => JSON.parse(readFileSync(resolve(canonicalDir, file), 'utf8')) as SkillLandscape)
  .map(catalog => [catalog.landscapeId, catalog] as const))

// 1. The fixture, case by case: the plan of useAppCore for every landscape the backend delivers, the dispatch, the
// admission to catalog units. A request is asserted as the exact query the Cockpit sends.
let requests = 0, settled = 0
for (const raw of fixture.cases) {
  const item = substitute(raw, fixture.landscapes)
  const learnerPersonalCurriculum = JSON.stringify(item.personalCurriculum)
  const entries = prepareLandscapeEntries(Object.keys(item.landscapes).map(id => structuredClone(catalogs.get(id)!)))
  const matched: Record<string, unknown> = {}
  const noView: string[] = []
  for (const entry of entries) {
    const landscapeId = entry.meta.landscapeId
    const expected = item.landscapes[landscapeId]
    // The plan takes no display filter: a case opened with ?f=GK or ?f=LK plans what the stored data say.
    const request = planLearnerCompositionRequest({ landscapeId, frameworkId: entry.meta.frameworkId, curriculumId: item.curriculumId,
      learnerPersonalCurriculum })
    assert(request, `${item.id} ${landscapeId}: a Gymnasium landscape of the learner's tree is planned`)
    assert.deepEqual(request.scope ? learnerCompositionMatchQuery(request.scope) : null, expected.request,
      `${item.id} ${landscapeId}: the query the Cockpit sends`)
    const answer = await resolveLearnerCompositionRequest(request, async (query) => {
      assert.deepEqual(query, expected.request, `${item.id} ${landscapeId}: dispatched as planned`)
      return expected.match === null ? { status: 204 } : { status: 200, view: { viewId: expected.match } }
    })
    if (answer === 'noView') noView.push(landscapeId)
    else matched[landscapeId] = answer.view
    if (request.scope) requests++
    else settled++
  }
  const admitted = selectCatalogUnitLandscapeIds(entries, noView, matched, entries.map(entry => entry.meta.landscapeId)
    .filter(landscapeId => isLearnerViewCandidate(learnerPersonalCurriculum, landscapeId, item.curriculumId)))
  assert.deepEqual(admitted.sort(), Object.entries(item.landscapes).filter(([, expected]) => expected.catalogUnits).map(([id]) => id).sort(),
    `${item.id}: the subjects admitted to their catalog units`)
  if (item.displayFilter) {
    // What the display filter did before: it gave the course the stored data leave open.
    const subjectId = Object.keys(item.landscapes).find(id => id !== CANONICAL_GYMNASIUM_ROOT_ID)!
    assert.equal(deriveRuntimeCompositionScope({ landscapeId: subjectId, scopeEnabled: true, activeFilter: item.displayFilter,
      learnerPersonalCurriculum })?.courseProfile, item.displayFilter, `${item.id}: the display filter set the course before`)
  }
}
assert(fixture.cases.length >= 20 && settled > 0 && requests > 0, 'the fixture covers lookups and settled answers')

// 2. The matrix: every Gymnasium subject, Land and stage with the stored course unset, GK, LK and GK+LK. The plan sends
// the fixture's request (the backend derives the same scope and counts the views, LearnerScopeFixtureTest).
const subjects = [...catalogs.values()].filter(catalog => catalog.landscapeId !== CANONICAL_GYMNASIUM_ROOT_ID)
assert.equal(subjects.length, 20)
let combinations = 0
for (const subject of subjects) {
  for (const land of fixture.matrix.jurisdictions) {
    for (const stage of fixture.matrix.stages) {
      for (const course of fixture.matrix.courses) {
        const values = { $SUBJECT: subject.landscapeId, $ROOT: CANONICAL_GYMNASIUM_ROOT_ID, $LAND: land, $STAGE: stage,
          $COURSE: course ?? '', $COURSE_UNLESS_SEKI: course === null || stage === 'SekI' ? '' : course }
        const personalCurriculum = substitute(fixture.matrix.personalCurriculum, values) as Record<string, Record<string, unknown>>
        if (course === null) delete personalCurriculum[subject.landscapeId].filterId
        const request = planLearnerCompositionRequest({ landscapeId: subject.landscapeId, frameworkId: subject.frameworkId,
          curriculumId: CANONICAL_GYMNASIUM_ROOT_ID, learnerPersonalCurriculum: JSON.stringify(personalCurriculum) })
        assert(request?.scope, `${subject.landscapeId} ${land} ${stage} ${course}: a lookup`)
        assert.deepEqual(learnerCompositionMatchQuery(request.scope), substitute(fixture.matrix.request, values),
          `${subject.landscapeId} ${land} ${stage} ${course}: the request`)
        combinations++
      }
    }
  }
}
assert.equal(combinations, 960 * 4)

// 3. The trainer and the Explorer keep their scope (review finding 8): the class or display filter still names the course,
// duration or Land the stored data leave open, and a stored course wins over it. Without a course there is none.
const MATH = fixture.landscapes.$MATH
const trainerScope = (activeFilter: string, personalCurriculum: unknown) => deriveRuntimeCompositionScope({
  landscapeId: MATH, scopeEnabled: true, activeFilter, learnerPersonalCurriculum: JSON.stringify(personalCurriculum) })
const sekii = (course?: string) => ({ [CANONICAL_GYMNASIUM_ROOT_ID]: { selected: true, filterId: 'DE-HE', stage: 'SekII' },
  [MATH]: { selected: true, ...(course ? { filterId: course } : {}) } })
assert.equal(trainerScope('LK', sekii())?.courseProfile, 'LK', 'a class LK applies where no course is stored')
assert.equal(trainerScope('LK', sekii('GK'))?.courseProfile, 'GK', 'a stored course wins over the class filter')
assert.equal(trainerScope('all', sekii())?.courseProfile, 'GK+LK', "the filter 'all' names both courses, as before")
assert.equal(trainerScope('DE-HE', sekii())?.courseProfile, undefined, 'a Land as class filter names no course, as before')
assert.equal(trainerScope('G9', sekii())?.courseProfile, undefined, 'a duration as class filter names no course, as before')
assert.equal(trainerScope('G9', sekii())?.durationModel, 'G9', 'a duration as class filter names the duration, as before')
assert.equal(trainerScope('DE-BY', { [MATH]: { selected: true, stage: 'SekII' } })?.jurisdiction, 'DE-BY', 'a Land as filter names the Land')

// 4. The dispatch keeps "no view" apart from a failed lookup (review finding 2): a landscape the plan settles is "no view"
// without a lookup (English chosen directly with an empty Personal Curriculum, which then takes its catalog units); 204 is
// "no view"; a failed lookup throws, so the Cockpit records no "no view" for the round and admits no catalog units
// (useAppCore: the round's noView list is set only when every lookup answered; on an error it stays empty).
{
  const english = fixture.landscapes.$ENGLISH
  const request = planLearnerCompositionRequest({ landscapeId: english, frameworkId: catalogs.get(english)!.frameworkId, curriculumId: english,
    learnerPersonalCurriculum: '{}' })
  assert.deepEqual(request, { scope: null }, 'English chosen directly with {}: settled without a lookup')
  let asked = 0
  assert.equal(await resolveLearnerCompositionRequest(request!, async () => { asked++; return { status: 204 } }), 'noView')
  assert.equal(asked, 0, 'a settled "no view" sends no request')
  const scope = planLearnerCompositionRequest({ landscapeId: MATH, frameworkId: catalogs.get(MATH)!.frameworkId,
    curriculumId: CANONICAL_GYMNASIUM_ROOT_ID, learnerPersonalCurriculum: JSON.stringify(sekii()) })!
  assert.equal(await resolveLearnerCompositionRequest(scope, async () => ({ status: 204 })), 'noView', '204 is "no view"')
  for (const status of [500, 404, 409]) {
    await assert.rejects(resolveLearnerCompositionRequest(scope, async () => ({ status })), /Failed to load composition view/u,
      `a lookup answered ${status} is a failure, not "no view"`)
  }
  await assert.rejects(resolveLearnerCompositionRequest(scope, async () => ({ status: 200 })), /Failed to load composition view/u,
    'a 200 without a view is a failure')
}

console.log(`Learner scope fixture: ${fixture.cases.length} cases (${requests} lookups, ${settled} settled without one), `
  + `${combinations} subject combinations, trainer and Explorer scope as before, "no view" apart from a failed lookup.`)
