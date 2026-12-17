// SPDX-License-Identifier: Apache-2.0
/** M8 "The map stands": the real course meets the computed conditions, and each condition can be denied. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SkillLandscape } from '../src/landscapeTypes'
import { courseMapDigest, evaluateCourseMap, evaluateRepositoryCourseMap, type CourseMapCondition, type CourseMapReview } from './lib/courseMap'

const directory = resolve(dirname(fileURLToPath(import.meta.url)), '../../curricula/US/MIT_OCW/18.06-aligned')
const course: SkillLandscape = JSON.parse(readFileSync(join(directory, 'json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json'), 'utf8'))

// The recorded readings of the real course are current.
const recorded = evaluateRepositoryCourseMap(course, directory)
assert.deepEqual(recorded.open, [])
assert.deepEqual([recorded.buildingBlockIds.length, recorded.folderIds.length], [37, 4])
assert.deepEqual(recorded.readyAssessmentIds, recorded.assessmentIds)
assert.equal(recorded.assessmentIds.length, recorded.buildingBlockIds.length)

const text = Buffer.from('A reading.')
const reading = (mapSha256: string) => ({ file: 'reading.md', mapSha256, result: 'confirmed',
  sha256: 'sha256:' + createHash('sha256').update(text).digest('hex') })
const reviewOf = (subject: SkillLandscape): CourseMapReview => ({ schemaVersion: 1, landscapeId: subject.landscapeId,
  readable: reading(courseMapDigest(subject)), whole: reading(courseMapDigest(subject)) })
const evaluate = (subject: SkillLandscape, review: CourseMapReview | null = reviewOf(subject)) =>
  evaluateCourseMap(subject, review, () => text)
/** The readings stay current, so only the changed condition may be open. */
function denied(conditions: CourseMapCondition[], change: (subject: SkillLandscape) => void) {
  const subject = structuredClone(course)
  change(subject)
  assert.deepEqual([...new Set(evaluate(subject).open.map(finding => finding.condition))].sort(), conditions.sort())
}
assert.deepEqual(evaluate(course).open, [])

const goalOf = (subject: SkillLandscape, id: string) => subject.goals.find(goal => goal.id === id)!
const [block] = recorded.buildingBlockIds
const taskOf = (subject: SkillLandscape, unitId: string) =>
  goalOf(subject, goalOf(subject, unitId).contains.find(id => goalOf(subject, id).examData)!)
const part = recorded.folderIds.map(id => goalOf(course, id)).find(folder => folder.contains.includes(block))!

// 1 Complete
denied(['complete'], subject => { delete (subject as { learningUnitCoverage?: string }).learningUnitCoverage })
// 2 Building blocks: the closing task examines exactly the goals of its block, is ready and has a big question.
denied(['buildingBlocks'], subject => { taskOf(subject, block).examData!.coveredGoalIds!.pop() })
denied(['buildingBlocks'], subject => { taskOf(subject, block).examData!.reviewStatus = 'draft' as never })
denied(['buildingBlocks'], subject => { goalOf(subject, block).learningUnit!.promiseEn = 'Solve linear systems.' })
// 3 Folders: a bigger question, an opening first, and a last building block that connects the others (it needs them, so its order breaks too).
denied(['folders'], subject => { goalOf(subject, part.id).learningUnit!.promise = 'Lineare Gleichungssysteme lösen.' })
denied(['folders'], subject => { const { contains } = goalOf(subject, part.id); contains.push(contains.shift()!) })
denied(['folders', 'order'], subject => {
  const folder = goalOf(subject, part.id)
  const last = folder.contains.filter(id => goalOf(subject, id).learningUnit).at(-1)!
  const unit = goalOf(subject, last).learningUnit!
  unit.after = unit.after!.slice(0, 1)
})
// 4 Order: an early building block needs a later one.
{
  const subject = structuredClone(course)
  const blocks = goalOf(subject, part.id).contains.filter(id => goalOf(subject, id).learningUnit)
  const goalsOf = (unitId: string) => goalOf(subject, unitId).contains.map(id => goalOf(subject, id)).filter(goal => !goal.examData)
  goalsOf(blocks[0])[0].requires.push(goalsOf(blocks.at(-1)!)[0].id)
  assert(evaluate(subject).open.some(finding => finding.condition === 'order'))
}
// 5 and 6 The readings are bound to the map they saw: a missing, changed, outdated or negative reading stays open.
assert.deepEqual(evaluate(course, null).open.map(finding => finding.condition), ['readable', 'whole'])
for (const condition of ['readable', 'whole'] as const) {
  for (const wrong of [{ sha256: 'sha256:' + '0'.repeat(64) }, { mapSha256: 'sha256:' + '0'.repeat(64) }, { result: 'open' }]) {
    const review = reviewOf(course)
    Object.assign(review[condition], wrong)
    assert.deepEqual(evaluate(course, review).open.map(finding => finding.condition), [condition])
  }
}
const renamed = structuredClone(course)
goalOf(renamed, block).title += ' neu'
assert.deepEqual(evaluate(renamed, reviewOf(course)).open.map(finding => finding.condition), ['readable', 'whole'])
// A wording change inside a goal leaves the map alone.
const reworded = structuredClone(course)
goalOf(reworded, goalOf(reworded, block).contains[0]).description += ' Ein Zusatz.'
assert.equal(courseMapDigest(reworded), courseMapDigest(course))
console.log('The course map meets all six conditions, and each of them can be denied.')
