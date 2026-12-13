// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import type { LearningGoal } from '../src/landscapeTypes'
import type { ProjectedCatalogUnit } from '../src/utils/catalogLearningUnits'
import { inventoryUnits } from './reportM8PilotInventory'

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
console.log('M8 pilot inventory rejects empty, unresolved and inconsistent scope')
