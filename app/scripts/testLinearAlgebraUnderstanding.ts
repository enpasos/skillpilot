// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SkillLandscape } from '../src/landscapeTypes'
import { hasCompletedPositiveEvidenceReview } from './positiveGoalEvidenceProfileModel'
import { reportUnderstanding, reviewContext } from './reportLinearAlgebraUnderstanding'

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
assert.deepEqual(initial.open, [], 'every understanding goal of the course must stay current')
const u1: { batch: string; goalIds: string[]; resolvedDescriptions: string[] } = index.reviews.find((entry: { batch: string }) => entry.batch === 'u1')

const goals = new Map(course.goals.map(goal => [goal.id, goal]))
const original = reviewContext(goals, u1.goalIds)
for (const shortKey of ['linear-algebra-u1-closing-task-elimination', 'linear-algebra-u0-coordinates', 'linear-algebra-u1-row-picture']) {
  const changed = structuredClone(goals)
  const goal = [...changed.values()].find(goal => goal.shortKey === shortKey)!
  goal.description += ' Altered teaching.'
  assert.notEqual(reviewContext(changed, u1.goalIds), original, 'review must expire for ' + shortKey)
}
const other = structuredClone(goals)
const unrelated = [...other.values()].find(goal => goal.shortKey === 'linear-algebra-u15-fourier-series')!
unrelated.description += ' Different material for much later.'
assert.equal(reviewContext(other, u1.goalIds), original)

const temp = mkdtempSync(join(tmpdir(), 'skillpilot-course-understanding-'))
try {
  const path = join(temp, 'review-index.json')
  const altered = structuredClone(index)
  const batch = altered.reviews.find((entry: { batch: string }) => entry.batch === u1.batch)
  const open = batch.resolvedDescriptions.pop()
  writeFileSync(path, JSON.stringify(altered))
  if (course.courseQualityProfile.levels.some(row => row.level === 'M7' && row.status === 'verified')) {
    await assert.rejects(() => reportUnderstanding(undefined, path), /M7 requires M6 and current decisions at all five gates/)
  } else {
    const partial = await reportUnderstanding(undefined, path)
    assert.ok(partial.open.includes(open) && !partial.complete.includes(open))
    assert.equal(partial.gates.P, initial.gates.P, 'the other four gates cannot replace an open description')
  }
  batch.readerA = structuredClone(batch.readerB)
  writeFileSync(path, JSON.stringify(altered))
  await assert.rejects(() => reportUnderstanding(undefined, path), /another batch or role|distinct independent/)
  const stale = structuredClone(index)
  stale.reviews[0].contextSha256 = 'sha256:' + '0'.repeat(64)
  writeFileSync(path, JSON.stringify(stale))
  await assert.rejects(() => reportUnderstanding(undefined, path), /stale review context/)
  const reworded = structuredClone(index)
  const latest = reworded.followUp.at(-1).goals
  latest[Object.keys(latest)[0]] = 'sha256:' + '0'.repeat(64)
  writeFileSync(path, JSON.stringify(reworded))
  await assert.rejects(() => reportUnderstanding(undefined, path), /changed after its follow-up reading/)
  // A later round binds a goal anew: the earlier round may keep the text it read, but not the later one.
  const superseded = structuredClone(index)
  const [first, ...later] = superseded.followUp
  const rebound = Object.keys(first.goals).find(id => later.some((round: { goals: Record<string, string> }) => id in round.goals))
  assert.ok(rebound, 'a later follow-up round binds a goal of the first round anew')
  first.goals[rebound] = 'sha256:' + '0'.repeat(64)
  writeFileSync(path, JSON.stringify(superseded))
  await reportUnderstanding(undefined, path)
  for (const round of later) if (rebound in round.goals) round.goals[rebound] = 'sha256:' + '0'.repeat(64)
  writeFileSync(path, JSON.stringify(superseded))
  await assert.rejects(() => reportUnderstanding(undefined, path), /changed after its follow-up reading/)
  const unread = structuredClone(index)
  unread.reviews.find((entry: { batch: string }) => entry.batch === u1.batch).goalIds.pop()
  writeFileSync(path, JSON.stringify(unread))
  await assert.rejects(() => reportUnderstanding(undefined, path), /exactly one review/)
  const omitted = structuredClone(index)
  omitted.reviews = omitted.reviews.filter((entry: { batch: string }) => entry.batch !== u1.batch)
  writeFileSync(path, JSON.stringify(omitted))
  await assert.rejects(() => reportUnderstanding(undefined, path), /published book sources/)
} finally {
  rmSync(temp, { recursive: true, force: true })
}
console.log('Linear Algebra: ' + initial.complete.length + '/' + initial.expected
  + ' understanding goals have all five current checks. Context, source and missing-review probes passed.')
