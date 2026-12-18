// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import type { SkillLandscape } from '../src/landscapeTypes'
import { physicsBeforeAssessments } from './lib/physicsCoursePredecessor'

const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value, null, 2) + '\n').digest('hex')
const root = { id: 'bf980fff-b62b-4ea4-a20d-31681a7ad785', type: 'cluster', contains: ['earlier'] }
const earlier = { id: 'earlier', type: 'atomic', contains: [] }
const exam = (id: string) => ({ id, type: 'atomic', nodeKind: 'exam', contains: [],
  examData: { reviewStatus: 'released', points: 12 } })
const tasks = [exam('one'), exam('two')]
const assessments = tasks.map(task => ({ goalId: task.id, releasedSha256: digest(task) }))
const parent = { ...root, contains: [...root.contains, ...tasks.map(task => task.id)] }
const published = { goals: [root, earlier] }
const live = { goals: [parent, earlier, ...tasks] }
const saved = structuredClone(live)
const replay = (value: { goals: unknown[] }, pins = assessments, current = digest(value)) =>
  physicsBeforeAssessments(value as SkillLandscape, { currentCatalogSha256WithoutLearningUnits: current,
    assessments: pins }, digest(published))

assert.deepEqual(replay(live), published)
assert.deepEqual(live, saved)
assert.throws(() => replay(live, assessments, 'wrong'), /Unreviewed/)
// Recomputing the live hash alone cannot authorize an arbitrary deletion or change to a previous goal.
assert.throws(() => replay(live, []), /assessment IDs/)
assert.throws(() => replay(live, [assessments[0], assessments[0]]), /assessment IDs/)
assert.throws(() => replay({ goals: [parent, earlier, ...tasks.toReversed()] }), /assessment order/)
assert.throws(() => replay({ goals: [root, earlier, ...tasks] }), /root order/)
assert.throws(() => replay({ goals: [{ ...parent, contains: ['earlier', 'two', 'one'] }, earlier, ...tasks] }), /root order/)
assert.throws(() => replay({ goals: [parent, earlier, tasks[0], ...tasks] }), /Duplicate Physics/)
assert.throws(() => replay({ goals: [parent, { ...earlier, title: 'other' }, ...tasks] }), /do not restore/)
for (const [field, value] of [['reviewStatus', 'draft'], ['points', 11]] as const) {
  const changed = { ...tasks[1], examData: { ...tasks[1].examData, [field]: value } }
  assert.throws(() => replay({ goals: [parent, earlier, tasks[0], changed] }), /Physics assessment:/)
}
assert.deepEqual(live, saved)
