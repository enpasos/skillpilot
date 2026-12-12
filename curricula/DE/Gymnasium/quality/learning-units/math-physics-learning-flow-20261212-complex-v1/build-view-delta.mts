// SPDX-License-Identifier: Apache-2.0
// Build the authoring replay from the pre-split Mathematics catalog. Run from repository root.
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { projectOutLearningUnits, sha256WithoutLearningUnitLayer } from '../../../../../../app/scripts/learningUnitLayerProjection.ts'

const path = 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'
const baseline = 'ec0e240b4018601c7e8d73826123b2a5b744892f'
const prior = process.argv[2] ? readFileSync(process.argv[2]) :
  execFileSync('git', ['show', baseline + ':' + path], { maxBuffer: 32 * 1024 * 1024 })
const previousCatalogSha256WithoutLearningUnits = sha256WithoutLearningUnitLayer(prior)
assert.equal(previousCatalogSha256WithoutLearningUnits, '481b4550c8a192c170a08a40fd15e1339282ff2b53339c0e9a8e74280198a712')
const live = readFileSync(path)
type Goal = { id: string } & Record<string, unknown>
const oldCatalog = projectOutLearningUnits(JSON.parse(prior.toString())) as { goals: Goal[] }
const current = projectOutLearningUnits(JSON.parse(live.toString())) as { goals: Goal[] }
const addedGoalIds = [
  'b2fab23f-4b80-5f94-97a8-4e821a1bb642',
  'f198e1c7-2c58-4c41-a444-7b3b4040b07e',
  '0908a10d-9b8c-4c09-8e8f-04e236bd2af8',
  'd4c44697-d842-4346-be8f-38c3b9a305a4',
]
const split = current.goals.filter(g => addedGoalIds.includes(g.id))
assert.deepEqual(split.map(g => g.id), addedGoalIds)
assert.deepEqual(split.map(g => g.shortKey), ['canonical_math_sek2_complex_cartesian_coordinates', 'canonical_math_sek2_complex_translation',
  'assess_complex_translation', 'assess_complex_roots_of_unity'])
current.goals = current.goals.filter(g => !addedGoalIds.includes(g.id))
assert.deepEqual(current.goals.map(g => g.id), oldCatalog.goals.map(g => g.id))
const changes = []
for (const [index, goal] of current.goals.entries()) {
  const priorGoal = oldCatalog.goals[index]
  if (JSON.stringify(goal) === JSON.stringify(priorGoal)) continue
  const previous = Object.fromEntries(Object.entries(priorGoal)
    .filter(([key, value]) => JSON.stringify(goal[key]) !== JSON.stringify(value)))
  const addedFields = Object.keys(goal).filter(key => !(key in priorGoal))
  changes.push({ goalId: goal.id, previous, addedFields })
  for (const key of addedFields) delete goal[key]
  Object.assign(goal, previous)
}
assert.equal(JSON.stringify(current), JSON.stringify(oldCatalog), 'Replay failed to restore the previous catalog')
const delta = { previousCatalogSha256WithoutLearningUnits,
  currentCatalogSha256WithoutLearningUnits: sha256WithoutLearningUnitLayer(live), addedGoalIds, changes }
writeFileSync(resolve(import.meta.dirname, 'view-catalog-delta.actual.json'), JSON.stringify(delta, null, 2) + '\n')
