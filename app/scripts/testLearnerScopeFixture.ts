// SPDX-License-Identifier: Apache-2.0
// The view scope of a learner's stored Personal Curriculum, as the Cockpit asks for it (decision of 4 December 2026,
// under the Product Owner's standing approval): in the upper stage and across both stages a subject without a stored
// course is read as both courses, like a stored ALL, and only stored data counts, never the display filter. Asserts the
// shared fixture (contracts/composition-view/v1.4/examples/learner-scope/expected-learner-scopes.json, which the backend
// asserts too, LearnerScopeFixtureTest) on deriveLearnerCompositionScope for every case and Land, then the same rule for
// every Gymnasium subject, Land, stage and stored course (960 combinations times four course states), and that the
// trainer's class filter still sets the course where none is stored, while a stored course wins over it.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deriveLearnerCompositionScope, deriveRuntimeCompositionScope } from '../src/utils/compositionViewRuntime'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../src/utils/curriculumDisplay'
import { KNOWN_JURISDICTIONS } from '../src/utils/jurisdictionMetadata'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const FIXTURE = 'contracts/composition-view/v1.4/examples/learner-scope/expected-learner-scopes.json'
type Scope = Record<string, string> | null
type Case = { id: string; personalCurriculum: Record<string, Record<string, unknown>>; scope: Scope }
const fixture = JSON.parse(readFileSync(resolve(root, FIXTURE), 'utf8')) as {
  rootLandscapeId: string; subjectLandscapeId: string; jurisdictions: string[]; cases: Case[]
}

assert.equal(fixture.rootLandscapeId, CANONICAL_GYMNASIUM_ROOT_ID)
assert.deepEqual([...fixture.jurisdictions].sort(), [...KNOWN_JURISDICTIONS].sort(), 'the fixture runs every Land')

const replace = <T>(value: T, land: string, subject: string): T => JSON.parse(JSON.stringify(value)
  .replaceAll('$ROOT', fixture.rootLandscapeId).replaceAll('$SUBJECT', subject).replaceAll('$LAND', land)) as T
const learnerScope = (landscapeId: string, personalCurriculum: unknown): Scope => {
  const scope = deriveLearnerCompositionScope({ landscapeId, scopeEnabled: true, learnerPersonalCurriculum: JSON.stringify(personalCurriculum) })
  if (!scope) return null
  const { landscapeId: scopeLandscapeId, ...rest } = scope
  assert.equal(scopeLandscapeId, landscapeId)
  return rest as Record<string, string>
}

// 1. The fixture, case by case and Land by Land.
let checked = 0
for (const item of fixture.cases) {
  for (const land of fixture.jurisdictions) {
    const personalCurriculum = replace(item.personalCurriculum, land, fixture.subjectLandscapeId)
    assert.deepEqual(learnerScope(fixture.subjectLandscapeId, personalCurriculum), replace(item.scope, land, fixture.subjectLandscapeId),
      `${item.id} in ${land}`)
    checked++
  }
}
assert.equal(checked, fixture.cases.length * 16)

// 2. Every Gymnasium subject, Land and stage (960 combinations) with the four stored course states: the learner's scope
// is the fixture's scope of that stage and course, whatever the subject.
const canonicalDir = resolve(root, 'curricula/DE/Gymnasium/canonical')
const subjects = readdirSync(canonicalDir).filter((file) => file.endsWith('.json')).sort()
  .map((file) => (JSON.parse(readFileSync(resolve(canonicalDir, file), 'utf8')) as { landscapeId: string }).landscapeId)
  .filter((landscapeId) => landscapeId !== CANONICAL_GYMNASIUM_ROOT_ID)
assert.equal(subjects.length, 20)
const caseOf = (id: string) => fixture.cases.find((item) => item.id === id) ?? assert.fail(`fixture case ${id}`)
const COURSE_STATES: Record<string, string> = { unset: 'course-unset', GK: 'course-GK', LK: 'course-LK', 'GK+LK': 'course-GK+LK' }
const STAGE_PREFIX: Record<string, string> = { SekI: 'seki', SekII: 'sekii', CrossStage: 'crossstage' }
let combinations = 0
for (const subject of subjects) {
  for (const land of KNOWN_JURISDICTIONS) {
    for (const stage of ['SekI', 'SekII', 'CrossStage']) {
      for (const [course, suffix] of Object.entries(COURSE_STATES)) {
        const personalCurriculum = {
          [CANONICAL_GYMNASIUM_ROOT_ID]: { selected: true, filterId: land, stage },
          [subject]: { selected: true, ...(course === 'unset' ? {} : { filterId: course }) },
        }
        // In the lower stage the course is no dimension of the scope: every stored course reads as the unset one.
        const id = stage === 'SekI' ? 'seki-course-unset' : `${STAGE_PREFIX[stage]}-${suffix}`
        assert.deepEqual(learnerScope(subject, personalCurriculum), replace(caseOf(id).scope, land, subject),
          `${subject} ${land} ${stage} ${course}`)
        combinations++
      }
    }
  }
}
assert.equal(combinations, 960 * 4)

// 3. The trainer keeps its class filter: a course it carries applies where none is stored, and without one the stored
// rule with its default holds (an existing learner's class carries the root Land, the subject filter or 'all').
const upper = (filterId?: string) => JSON.stringify({
  [CANONICAL_GYMNASIUM_ROOT_ID]: { selected: true, filterId: 'DE-HE', stage: 'SekII' },
  [fixture.subjectLandscapeId]: { selected: true, ...(filterId ? { filterId } : {}) },
})
const trainerScope = (activeFilter: string, personalCurriculum: string) => deriveRuntimeCompositionScope({
  landscapeId: fixture.subjectLandscapeId, scopeEnabled: true, activeFilter, learnerPersonalCurriculum: personalCurriculum })?.courseProfile
assert.equal(trainerScope('LK', upper()), 'LK', 'a class filter LK without a stored course')
assert.equal(trainerScope('LK', upper('GK')), 'GK', 'the stored course wins over the class filter')
for (const activeFilter of ['all', 'DE-HE', 'G9']) {
  assert.equal(trainerScope(activeFilter, upper()), 'GK+LK', `class filter ${activeFilter} without a stored course`)
}

console.log(`Learner scope fixture: ${fixture.cases.length} cases in ${fixture.jurisdictions.length} Länder, `
  + `${combinations} subject combinations with a stored course state, trainer class filter.`)
