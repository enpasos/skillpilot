// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { SkillLandscape } from '../src/landscapeTypes'
import { projectCatalogLearningUnits } from '../src/utils/catalogLearningUnits'
import { projectSourceViewUnits } from './lib/viewLearningUnits'
import { evaluateM8PilotControls } from './lib/m8PilotControls'

const read = (path: string) => JSON.parse(readFileSync(new URL('../../' + path, import.meta.url), 'utf8'))
const physics: SkillLandscape = read('curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json')
const algebra: SkillLandscape = read('curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json')
const view = read('curricula/DE/Gymnasium/composition-views/physik/de-he-sekii-gk.view.json')
const physicsOffered = new Set(projectSourceViewUnits(physics, view, { courseProfile: 'GK' }).units.flatMap(unit => unit.ownGoalIds))
const algebraOffered = new Set(projectCatalogLearningUnits(algebra).units.flatMap(unit => unit.ownGoalIds))
const { physicsSignedArea, algebraCompression } = evaluateM8PilotControls(physics, algebra, physicsOffered, algebraOffered)

const practice = physicsSignedArea.practice
assert.equal(practice.reviewStatus, 'needs_review')
assert.deepEqual(practice.displacementsMetres, [4, 0, -3])
assert.deepEqual(practice.positionsMetres, [8, 8, 5])
assert.equal(practice.earnedForCompleteCriterion, 4)
assert.equal(practice.earnedWhenCriterionOmitted, 0)
assert.deepEqual(practice.demonstratedWhenCompleted, ['signed areas and position marks on the direction-changing journey'])
assert.deepEqual(practice.demonstratedWhenOmitted, [])
const released = physicsSignedArea.releasedAssessment
assert.equal(released.reviewStatus, 'released')
assert.deepEqual(released.signedAreasMetres, [-0.25, 2.25])
assert.deepEqual([released.distanceMetres, released.ceilingWithoutAreaBalance, released.passingPoints], [2.5, 16, 17])
const { representation, compression, measuredFit } = algebraCompression
assert.deepEqual([representation.earnedForMatrix, compression.pairSquaredError, compression.singleSquaredError], [4, 272, 1379])
assert.deepEqual([compression.omissionCeiling, compression.maxPoints, compression.passingPoints], [14, 20, 17])

assert.deepEqual(measuredFit.prediction, [4, 4, -7])
assert.deepEqual(measuredFit.residual, [1, -1, 0])
assert.deepEqual(measuredFit.shortestFit, [6 / 121, -7 / 121, 6 / 121])
assert.equal(measuredFit.alternativeSquaredNormIncrease, 2)
assert.equal(measuredFit.measurementOmissionCeiling, 16)

// Content in the full catalog does not make an assessment available in a particular offering.
const hiddenPhysics = new Set(physicsOffered)
hiddenPhysics.delete(released.assessmentId)
assert.throws(() => evaluateM8PilotControls(physics, algebra, hiddenPhysics, algebraOffered), /missing from the offering/)
const hiddenCompression = new Set(algebraOffered)
hiddenCompression.delete(compression.assessmentId)
assert.throws(() => evaluateM8PilotControls(physics, algebra, physicsOffered, hiddenCompression), /missing from the offering/)

// A changed item, scoring rule or claim requires a new reading of that actual material.
const changedPhysics = structuredClone(physics)
changedPhysics.goals.find(x => x.id === practice.assessmentId)!.examData!.taskContentEn = 'Find an antiderivative.'
assert.throws(() => evaluateM8PilotControls(changedPhysics, algebra, physicsOffered, algebraOffered), /Stale pilot reading/)
const changedAlgebra = structuredClone(algebra)
const score = changedAlgebra.goals.find(x => x.id === compression.assessmentId)!.examData!.scoring
score.steps.find(x => x.id === 'comp-pair')!.points -= 1
score.steps.find(x => x.id === 'pinv-right')!.points += 1
assert.throws(() => evaluateM8PilotControls(physics, changedAlgebra, physicsOffered, algebraOffered), /Stale pilot reading/)
const wrongCoverage = structuredClone(algebra)
wrongCoverage.goals.find(x => x.id === representation.assessmentId)!.examData!.coveredGoalIds!.push(compression.goalId)
assert.throws(() => evaluateM8PilotControls(physics, wrongCoverage, physicsOffered, algebraOffered), /Stale pilot reading/)
console.log('M8 pilot control checks passed for the Hessian SekII GK offering without a duration selection and the MIT-aligned catalog.')
