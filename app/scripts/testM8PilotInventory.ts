// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { LearningGoal } from '../src/landscapeTypes'
import type { ProjectedCatalogUnit } from '../src/utils/catalogLearningUnits'
import { buildM8PilotInventory, inventoryUnits } from './reportM8PilotInventory'

const goals = new Map([['g', { id: 'g', title: 'Goal', type: 'atomic' } as LearningGoal]])
const unit: ProjectedCatalogUnit = { id: 'u', label: 'Unit', order: 0, declaration: { promise: 'Ziel', promiseEn: 'Goal', revision: '2026-12-13-v1' },
  childUnitIds: [], ownGoalIds: ['g'] }
assert.equal(inventoryUnits([unit], goals, []).didacticallyAcceptedUnitCount, 0)
assert.throws(() => inventoryUnits([], goals, []), /Empty unit inventory/)
assert.throws(() => inventoryUnits([{ ...unit, ownGoalIds: [] }], goals, []), /Empty goal inventory/)
assert.throws(() => inventoryUnits([unit], new Map(), []), /Unknown inventory goal/)
assert.throws(() => inventoryUnits([unit], goals, ['g']), /more than one placement/)
assert.throws(() => inventoryUnits([{ ...unit, childUnitIds: ['missing'] }], goals, []), /Broken parent\/child binding/)
assert.throws(() => inventoryUnits([{ ...unit, parentUnitId: 'missing' }], goals, []), /No root unit/)
// The archived rectangle task and its replacement share an ID. Only the current
// measurement, slider and acceleration tasks may appear in the live school rows.
const { offerings, controls } = buildM8PilotInventory()
const school = offerings.find(row => row.mode === 'repositorySchoolOffering')
assert(school?.selectedViewId)
const area = controls.physicsSignedArea
const ids = new Set([area.measurement.assessmentId, area.practice.assessmentId, area.releasedAssessment.assessmentId])
const placements = school.units.flatMap(unit => unit.assessments.filter(task => ids.has(task.goalId))
  .map(({ goalId, reviewStatus, readyForHardCheck }) => ({ unitId: unit.unitId, goalId, reviewStatus, readyForHardCheck })))
assert.equal(placements.length, 3)
assert(placements.every(task => task.reviewStatus === 'released' && task.readyForHardCheck))
const evidence = new URL('../../curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-motion-v1/m8-pilot/signed-area.successor.actual.json', import.meta.url)
assert.deepEqual({ schemaVersion: 1, offeringId: school.offeringId, selectedViewId: school.selectedViewId,
  placements, controls: area }, JSON.parse(readFileSync(evidence, 'utf8')), 'Stale S1.06 pilot evidence')
console.log('M8 pilot inventory rejects invalid scope and matches the current motion assessments')
