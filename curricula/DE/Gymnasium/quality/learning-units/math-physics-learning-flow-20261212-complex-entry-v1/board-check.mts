// SPDX-License-Identifier: Apache-2.0
// Effective learner projection for both editions, separate from the historical board counts.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { UnitGraph } from '../../../../../../app/scripts/lib/learningUnitContracts.ts'
import { checkViewLearningUnits, repositoryUnitMaterials } from '../../../../../../app/scripts/lib/viewLearningUnits.ts'
import type { LandscapeEntry } from '../../../../../../app/src/hooks/useLandscapes.ts'
import type { UiGoal } from '../../../../../../app/src/goalTypes.ts'
import type { LearnerUnitMapFixture } from '../../../../../../app/src/utils/learnerNavigation/learnerUnitMapProjection.ts'

import type { MapPracticeMaterial } from '../../../../../../app/src/components/learningUnitMap/types.ts'

const opening = 'd21d3651-bec2-5511-a63b-379438f8d648'
const first = '22b66c1e-50b1-505f-a388-c39131a4e1c3'
const task = 'a8525adc-fad3-53f5-953f-213bd37b09e8'
const translation = '0908a10d-9b8c-4c09-8e8f-04e236bd2af8'
const matrix = 'eda8580e-1f10-5dbd-9aaf-92367f40a6bd'
const multiply = '9a0987cd-1e6e-5c09-a602-9fda43b8f655'
const equation = '5922affd-b1f9-5ad9-963e-25d3734c3b72'
const points = 'b2fab23f-4b80-5f94-97a8-4e821a1bb642'
const field = 'he-upper-4-q4-3'
const unitId = 'he-upper-4-q4-3-forms-arithmetic-equations'
const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const materials = repositoryUnitMaterials()
const bound = materials.filter(material => material.unit.orientationGoalId === opening)
assert.equal(bound.length, 1)
const he = new Set(bound[0].unit.viewIds)
assert.equal(he.size, 8)
assert.equal(bound[0].unit.compositionNodeId, unitId)
const exercises = bound[0].exercises
assert.deepEqual(exercises.map(item => item.goalId).sort(), [multiply, equation].sort())
for (const exercise of exercises) {
  assert(!exercise.requiredForRegularLearning)
  for (const language of ['de', 'en'] as const) {
    const { prompt, evidenceCriteria } = exercise[language]
    assert(evidenceCriteria?.length)
    if (exercise.goalId === multiply) {
      assert(prompt.includes('−1') && prompt.includes('−4') && !prompt.includes('2i'))
    } else {
      assert(prompt.includes('−9') && prompt.includes('i^2=-1') && !prompt.includes('3i'))
    }
  }
}

// Keep the canonical index for resolving edges. Restrict only the tree supplied to the map.
export function effectiveGoals(sources: LandscapeEntry[], subjects: Set<string>, paths: Map<string, string[]>) {
  const visible = new Set(paths.keys())
  for (const entry of sources) if (subjects.has(entry.meta.landscapeId)) {
    for (const goal of entry.goals) if (goal.type === 'cluster' || goal.contains.length > 0) visible.add(goal.id)
  }
  const keep = (ref: string) => visible.has(ref.split(':').at(-1)!)
  return (entry: LandscapeEntry) => entry.goals.filter(goal => visible.has(goal.id))
    .map(goal => ({ ...goal, contains: goal.contains.filter(keep), requires: goal.requires.filter(keep) }))
}

type Reading = { view: string; goals: number; ordered: string; restoredBefore: string; complex?: number }
const readings: Reading[] = []
export function observe(view: string, fixture: LearnerUnitMapFixture, pending: Set<string>,
  paths: Map<string, string[]>, index: Map<string, UiGoal>, excluded: Set<string>, subjects: Set<string>) {
  const ids = [...pending].filter(id => index.has(id) && !index.get(id)!.contains.length && index.get(id)!.type !== 'cluster')
  assert.deepEqual(ids.filter(id => !paths.has(id)), [], view)
  assert.deepEqual([...pending].filter(id => excluded.has(id)), [], view)
  assert.deepEqual([...paths.keys()].filter(id => !pending.has(id) && subjects.has(index.get(id)!.landscapeId!)), [], view)
  const [math] = view.split('|')
  const expected = readings.length >= 350 && he.has(math)
  assert.equal(pending.has(opening), expected, view)
  assert.equal(paths.get(opening)?.length === 1, expected, view)
  const board = [...pending].filter(id => id.endsWith(':' + unitId))
  assert.equal(board.length, he.has(math) ? 1 : 0, view)
  const own = board.length ? fixture.entries[board[0]].children : undefined
  if (own) {
    const advanced = math.includes('-lk')
    assert.equal(own.length, (advanced ? 10 : 8) + (expected ? 2 : 0), view)
    assert.equal(own[0], expected ? opening : first, view)
    assert(own.includes(translation) && pending.has(points), view)
    assert.equal(own.includes(points), expected, view)
    assert.equal(paths.get(points)!.length > 1, true, view)
    for (const id of [matrix, task]) assert.equal(own.includes(id), advanced, view)
  }
  const content = [...pending].map(id => [id, fixture.entries[id].children ?? []] as const)
  // The projection appends preparations after regular targets. Undo the single
  // move before comparing the full breadth-first order to the former map.
  const prior = new Set([fixture.rootId])
  const restored = []
  for (const id of prior) {
    let children = fixture.entries[id].children ?? []
    if (expected && id === board[0]) children = children.filter(child => child !== opening && child !== points)
    if (expected && id.endsWith(':' + field)) children = [...children, points]
    for (const child of children) prior.add(child)
    restored.push([id, children])
  }
  readings.push({ view, goals: ids.length, ordered: hash(content), restoredBefore: hash(restored), complex: own?.length })
}

type BoardRow = { view: string }
type Offering = { doc: import('../../../../../../app/src/landscapeTypes.ts').SkillLandscape
  view: import('../../../../../../app/src/utils/authoring/compositionViewAuthoring.ts').CompositionView }
const selections: { offerings: Offering[]; materials: readonly MapPracticeMaterial[] }[] = []
export function saveHesse(offerings: Offering[], materials: readonly MapPracticeMaterial[]) {
  selections.push({ offerings: offerings.filter(item => he.has(item.view.viewId)), materials })
}

// The 350 map comparisons contain 8 single Hessian offerings with this unit and
// 16 pairings with Physics. The four GK+LK merges are independent additional checks.
function hessianUnits() {
  const [before, after] = selections.map(({ offerings: rows, materials }, edition) => {
    assert.equal(materials.some(item => item.unit.orientationGoalId === opening), !!edition)
    assert.equal(rows.length, 8)
    const math = rows[0].doc
    const graph = new UnitGraph([{ landscapeId: math.landscapeId, goals: math.goals }])
    const { configurations } = checkViewLearningUnits(rows.map(item => item.view), new Map([[math.landscapeId, math]]),
      graph, undefined, { materials })
    assert.equal(configurations.length, 12)
    return configurations.map(({ projection, viewIds }) => {
      const advanced = viewIds.some(id => id.includes('-lk'))
      const unit = projection.units.find(item => item.id === unitId)!
      assert.equal(unit.openingGoalId, edition ? opening : undefined)
      const owner = (goal: string) => projection.units.filter(item => item.ownGoalIds.includes(goal)).map(item => item.id)
      assert.deepEqual(owner(opening), edition ? [unitId] : [])
      assert.deepEqual(owner(translation), [unitId])
      assert.deepEqual(owner(points), [], "preparation remains outside the regular targets")
      for (const id of [multiply, equation]) assert.deepEqual(owner(id), [unitId])
      for (const id of [matrix, task]) assert.deepEqual(owner(id), advanced ? [unitId] : [])
      assert.equal(unit.ownGoalIds.length, (advanced ? 10 : 8) + edition)
      return { views: viewIds, ids: unit.ownGoalIds }
    })
  })
  return after.map(({ views, ids }, i) => {
    assert.deepEqual(before[i].views, views)
    assert.deepEqual(before[i].ids, ids.filter(id => id !== opening))
    return { views, before: before[i].ids.length, after: ids.length, opening,
      translation: ids.includes(translation), exam: ids.includes(task), matrix: ids.includes(matrix) }
  })
}

type Change = { view: string; parents: { id: string; before: readonly string[]; after: readonly string[] }[] }
export function check(before: BoardRow[], after: BoardRow[], locations: Change[]) {
  assert.equal(before.length, 350)
  assert.equal(new Set(before.map(row => row.view)).size, 350)
  assert.deepEqual(before, after, 'The opening affects no board identity, backflow or diagnostic')
  assert.equal(readings.length, 700)
  const prior = readings.slice(0, 350)
  const current = readings.slice(350)
  const changed = current.filter(({ view, goals, ordered, restoredBefore, complex }, i) => {
    const earlier = prior[i]
    assert.equal(view, earlier.view)
    assert.equal(view, after[i].view)
    assert.equal(earlier.ordered, restoredBefore, view)
    assert.equal(goals, earlier.goals + Number(complex !== undefined), view)
    assert.equal(earlier.ordered !== ordered, complex !== undefined, view)
    return complex !== undefined
  })
  assert.equal(changed.length, 24)
  assert.equal(changed.filter(item => !item.view.includes('|')).length, 8)
  // Check the underlying navigation tree independently of the visible map.
  assert.deepEqual(locations.map(row => row.view), changed.map(row => row.view))
  for (const { view, parents } of locations) {
    const prefix = 'composition:' + view.split('|')[0] + ':structure:'
    assert.deepEqual(parents.map(parent => parent.id),
      ['248d7dc3-6d85-55b3-8859-584c79869d75', prefix + field, prefix + unitId], view)
    const [catalog, parent, child] = parents
    assert.deepEqual(catalog.after, [opening, ...catalog.before], view)
    assert.deepEqual(parent.before, [...parent.after, points], view)
    assert.deepEqual(child.after, [opening, ...child.before, points], view)
  }
  const previous = JSON.parse(readFileSync(new URL('../math-physics-single-slit-232-20261212-v1/boards.actual.json', import.meta.url), 'utf8'))
  assert.equal(previous.after.combinations, 350)
  return {
    historical: previous.after,
    method: 'atomic-learning-basis-with-selected-structure-and-visible-references',
    beforeOrderedSha256: hash(prior.map(row => row.ordered)),
    afterOrderedSha256: hash(current.map(row => row.ordered)),
    restoredBeforeSha256: hash(current.map(row => row.restoredBefore)),
    changedReadings: changed.length,
    hessianUnits: hessianUnits(),
  }
}
