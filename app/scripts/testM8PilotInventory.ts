// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import type { ProjectedCatalogUnit } from '../src/utils/catalogLearningUnits'
import { loadCurrentCurriculumCatalog } from './currentCurriculumCatalog'
import { UnitGraph, type UnitGraphLandscape } from './lib/learningUnitContracts'
import { liveVerificationInputs } from './lib/verificationInputSnapshot'
import { projectSourceViewUnits } from './lib/viewLearningUnits'
import { buildM8PilotInventory, inventorySchoolUnits, inventoryUnits } from './reportM8PilotInventory'

const goals = new Map([['g', { id: 'g', title: 'Goal', type: 'atomic' } as LearningGoal]])
const unit: ProjectedCatalogUnit = { id: 'u', label: 'Unit', order: 0, declaration: { promise: 'Ziel', promiseEn: 'Goal', revision: '2026-12-13-v1' },
  childUnitIds: [], ownGoalIds: ['g'] }
const declared = new Set([unit.id])
assert.equal(inventoryUnits([unit], goals, [], declared).didacticallyAcceptedUnitCount, 0)
assert.throws(() => inventoryUnits([], goals, [], declared), /Empty unit inventory/)
assert.throws(() => inventoryUnits([unit], goals, [], new Set(['u', 'second'])), /units in the offering/)
assert.throws(() => inventoryUnits([{ ...unit, ownGoalIds: [] }], goals, [], declared), /Empty goal inventory/)
assert.throws(() => inventoryUnits([unit], new Map(), [], declared), /Unknown inventory goal/)
assert.throws(() => inventoryUnits([unit], goals, ['g'], declared), /more than one placement/)
assert.throws(() => inventoryUnits([{ ...unit, childUnitIds: ['missing'] }], goals, [], declared), /Broken parent\/child binding/)
assert.throws(() => inventoryUnits([{ ...unit, parentUnitId: 'missing' }], goals, [], declared), /No root unit/)
const binding = inventoryUnits([unit], goals, [], declared).units[0].contentBinding
const renamed = { ...unit, declaration: { ...unit.declaration, promiseEn: 'A different learning promise' } }
assert.notEqual(inventoryUnits([renamed], goals, [], declared).units[0].contentBinding, binding)
assert.notEqual(inventoryUnits([{ ...unit, order: 2 }], goals, [], declared).units[0].contentBinding, binding)

const read = (file: string) => JSON.parse(readFileSync(new URL('../../curricula/DE/Gymnasium/' + file, import.meta.url), 'utf8'))
const { entries } = loadCurrentCurriculumCatalog(liveVerificationInputs)
const landscapes = entries.map(entry => entry.landscape) as unknown as SkillLandscape[]
const goalsById = new Map(landscapes.flatMap(subject => subject.goals).map(goal => [goal.id, goal]))
const graph = new UnitGraph(landscapes as unknown as UnitGraphLandscape[])
for (const viewName of ['de-he-sekii-gk', 'de-be-sekii-gk']) {
  const view = read(`composition-views/physik/${viewName}.view.json`)
  const physics = landscapes.find(subject => subject.landscapeId === view.landscapeId)!
  const projection = projectSourceViewUnits(physics, view, { graph, courseProfile: 'GK' })
  const inventory = inventorySchoolUnits(projection, goalsById)
  assert(inventory.expectedUnitCount > 1)

  // Swapping targets preserves both the goal and unit counts.
  const swapped = structuredClone(projection)
  const [first, second] = swapped.units.filter(u => u.ownGoalIds.length)
  const firstGoal = first.ownGoalIds[0]
  first.ownGoalIds[0] = second.ownGoalIds[0]
  second.ownGoalIds[0] = firstGoal
  assert.throws(() => inventorySchoolUnits(swapped, goalsById), /Wrong placement on learner path/)

  // Even a connected tree with all targets can lose an entire nested section.
  const collapsed = structuredClone(projection)
  const leaf = collapsed.units.find(u => u.parentUnitId && !u.childUnitIds.length && u.ownGoalIds.length)!
  const parent = collapsed.units.find(u => u.id === leaf.parentUnitId)!
  parent.ownGoalIds.push(...leaf.ownGoalIds)
  parent.childUnitIds = parent.childUnitIds.filter(id => id !== leaf.id)
  collapsed.units = collapsed.units.filter(u => u.id !== leaf.id)
  assert.throws(() => inventorySchoolUnits(collapsed, goalsById), /units in the offering/)
}
// The archived rectangle task and its replacement share an ID. Only the current
// measurement, slider and acceleration tasks may appear in the live school rows.
const { offerings, controls } = buildM8PilotInventory()
const school = offerings.find(row => row.mode === 'repositorySchoolOffering')
assert(school && 'selectedViewId' in school && school.selectedViewId)
const area = controls.physicsSignedArea
const ids = new Set([area.measurement.assessmentId, area.practice.assessmentId, area.releasedAssessment.assessmentId])
const placements = school.units.flatMap(unit => unit.assessments.filter(task => ids.has(task.goalId))
  .map(({ goalId, reviewStatus, readyForHardCheck }) => ({ unitId: unit.unitId, goalId, reviewStatus, readyForHardCheck })))
assert.equal(placements.length, 3)
assert(placements.every(task => task.reviewStatus === 'released' && task.readyForHardCheck))
const evidence = new URL('../../curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-motion-v1/m8-pilot/signed-area.successor.actual.json', import.meta.url)
assert.deepEqual({ schemaVersion: 1, offeringId: school.offeringId, selectedViewId: school.selectedViewId,
  placements, controls: area }, JSON.parse(readFileSync(evidence, 'utf8')), 'Stale S1.06 pilot evidence')

// Verify the two live lower-stage offerings independently of the archived Hessian pilot.
const current = school.units.flatMap(unit => unit.assessments).find(task => task.goalId === area.measurement.assessmentId)!
for (const [state, grade] of [['sn', 'j6'], ['sl', 'j7']]) {
  const view = read(`composition-views/physik/de-${state}-seki.view.json`)
  const physics = landscapes.find(subject => subject.landscapeId === view.landscapeId)!
  const projection = projectSourceViewUnits(physics, view, { graph })
  const inventory = inventorySchoolUnits(projection, goalsById)
  const early = inventory.units.find(unit => unit.unitId === 'physics-motion-measurement')!
  assert(early.openingGoalId?.startsWith('156708d0'))
  assert.deepEqual(new Set(early.ownGoalIds), new Set([early.openingGoalId, area.measurement.goalId, current.goalId]))
  assert.deepEqual(early.assessments, [current])
  assert(projection.targetNodeIds[current.goalId].includes(`physics-${state}-unit-${grade}`))
  const slider = projection.targetNodeIds[area.practice.assessmentId]
  if (state === 'sn') {
    assert(slider.includes('physics-sn-unit-j9'))
    assert.equal(slider.at(-1), 'physics-motion-cart')
  } else {
    assert.equal(slider, undefined)
    assert.equal(projection.targetNodeIds[area.goalId], undefined)
  }
}
console.log('M8 pilot inventory rejects invalid scope and placement and matches the current motion assessments')
