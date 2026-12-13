// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SkillLandscape } from '../src/landscapeTypes'
import { hasCompletedPositiveEvidenceReview } from './positiveGoalEvidenceProfileModel'
import { reportUnderstanding, unitContext } from './reportLinearAlgebraUnderstanding'

assert.equal(hasCompletedPositiveEvidenceReview({ reviewAuthority: 'human', status: 'needs_human_review' }), false)
assert.equal(hasCompletedPositiveEvidenceReview({ reviewAuthority: 'ai_candidate', status: 'needs_human_review' }), true)
assert.equal(hasCompletedPositiveEvidenceReview({ reviewAuthority: 'human', status: 'approved' }), true)

const base = resolve(dirname(fileURLToPath(import.meta.url)), '../../curricula/US/MIT_OCW/18.06-aligned')
const course: SkillLandscape & { courseQualityProfile: { levels: { level: string; status: string }[] } } = JSON.parse(readFileSync(join(base, 'json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json'), 'utf8'))
const index = JSON.parse(readFileSync(join(base, 'reviews/understanding/review-index.json'), 'utf8'))
const initial = await reportUnderstanding()
const scope = course.goals.filter(goal => goal.semanticKind === 'curricularAtomic')
assert.equal(initial.expected, scope.length)
assert.deepEqual([...initial.complete, ...initial.open].sort(), scope.map(goal => goal.id).sort())
assert.equal(initial.gates.M, scope.length)
const u1 = course.goals.find(goal => goal.shortKey === 'linear-algebra-u1')!
for (const shortKey of ['linear-algebra-u0', 'linear-algebra-u1', 'linear-algebra-u2', 'linear-algebra-u3', 'linear-algebra-u4', 'linear-algebra-u5']) {
  const unit = course.goals.find(goal => goal.shortKey === shortKey)!
  const own = scope.filter(goal => unit.contains.includes(goal.id))
  assert.ok(own.length > 0 && own.every(goal => initial.complete.includes(goal.id)),
    'the reviewed goals of ' + shortKey + ' must stay current')
}

const goals = new Map(course.goals.map(goal => [goal.id, goal]))
const original = unitContext(goals, u1)
for (const shortKey of ['linear-algebra-u1-closing-task-elimination', 'linear-algebra-u0-coordinates', 'linear-algebra-course-opening']) {
  const changed = structuredClone(goals)
  const goal = [...changed.values()].find(goal => goal.shortKey === shortKey)!
  goal.description += ' Altered teaching.'
  assert.notEqual(unitContext(changed, u1), original, 'review must expire for ' + shortKey)
}
const other = structuredClone(goals)
const unrelated = [...other.values()].find(goal => goal.shortKey === 'linear-algebra-u15-fourier-series')!
unrelated.description += ' Different material for much later.'
assert.equal(unitContext(other, u1), original)

const temp = mkdtempSync(join(tmpdir(), 'skillpilot-course-understanding-'))
try {
  const path = join(temp, 'review-index.json')
  const altered = structuredClone(index)
  const batch = altered.reviews.find((entry: { unitId: string }) => entry.unitId === u1.id)
  const open = batch.resolvedDescriptions.pop()
  writeFileSync(path, JSON.stringify(altered))
  if (course.courseQualityProfile.levels.some(row => row.level === 'M7' && row.status === 'verified')) {
    await assert.rejects(() => reportUnderstanding(path), /M7 requires M6 and current decisions at all five gates/)
  } else {
    const partial = await reportUnderstanding(path)
    assert.ok(partial.open.includes(open) && !partial.complete.includes(open))
    assert.equal(partial.gates.P, initial.gates.P, 'the other four gates cannot replace an open description')
  }
  batch.readerA = structuredClone(batch.readerB)
  writeFileSync(path, JSON.stringify(altered))
  await assert.rejects(() => reportUnderstanding(path), /another unit or role|distinct independent/)
  const stale = structuredClone(index)
  stale.reviews[0].contextSha256 = 'sha256:' + '0'.repeat(64)
  writeFileSync(path, JSON.stringify(stale))
  await assert.rejects(() => reportUnderstanding(path), /stale unit context/)
  const omitted = structuredClone(index)
  omitted.reviews = omitted.reviews.filter((entry: { unitId: string }) => entry.unitId !== u1.id)
  writeFileSync(path, JSON.stringify(omitted))
  await assert.rejects(() => reportUnderstanding(path), /published book sources/)
} finally {
  rmSync(temp, { recursive: true, force: true })
}
console.log('Linear Algebra: ' + initial.complete.length + '/' + initial.expected
  + ' understanding goals have all five current checks. Context, source and missing-review probes passed.')
