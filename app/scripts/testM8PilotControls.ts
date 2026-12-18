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

const { historicalPractice, measurement, practice } = physicsSignedArea
assert.equal(historicalPractice.historical, true)
assert.equal(historicalPractice.materialSha256, '512a49343ded5ba8659205f8fb6df19ca682833a5e5765ed4e87d76986ee53c0')
assert.equal(historicalPractice.reviewStatus, 'needs_review')
assert.deepEqual(historicalPractice.displacementsMetres, [4, 0, -3])
assert.deepEqual(historicalPractice.positionsMetres, [8, 8, 5])
assert.equal(historicalPractice.earnedForCompleteCriterion, 4)
assert.equal(historicalPractice.earnedWhenCriterionOmitted, 0)
assert.deepEqual(historicalPractice.demonstratedWhenCompleted, ['signed areas and position marks on the direction-changing journey'])
assert.deepEqual(historicalPractice.demonstratedWhenOmitted, [])

// Current cd182a3c has no velocity-time area item. Its old results cannot be reused for the slider.
assert.equal(measurement.assessmentId, historicalPractice.assessmentId)
assert.notEqual(measurement.materialSha256, historicalPractice.materialSha256)
assert.equal(measurement.materialSha256, 'c003439d399175690007f36f44584e774eff90fc965153d4dbdde9df4ac56021')
// The strand is release metadata, separate from the unchanged, scored material.
const currentMeasurement = physics.goals.find(x => x.id === measurement.assessmentId)!
assert.deepEqual(currentMeasurement.examData!.coveredStrands, ['LI_BEWEGUNG'])
assert.equal(measurement.reviewStatus, 'released')
assert.deepEqual(measurement.demonstratedGoalIds, ['ce431132-dfc4-42c2-aff6-bd72035190f8'])
assert(!measurement.demonstratedGoalIds.includes(physicsSignedArea.goalId))
assert.equal(measurement.demonstratedSignedArea, false)
assert.equal(measurement.ceilingWithoutOwnLog, 8)
assert.deepEqual([measurement.stopSeconds, measurement.steeper, measurement.possibleChangeCm], [[3, 5], 'return', 1])
assert.deepEqual([measurement.omissionCeilings, measurement.passingPoints], [[8, 8, 8], 10])
assert.equal(practice.assessmentId, '092df3f3-a556-547b-a9cc-3c50e9bbedc2')
assert.equal(practice.reviewStatus, 'released')
assert.deepEqual(practice.meanVelocitiesMetresPerSecond, [2, 0, -3])
assert.deepEqual(practice.signedAreasMetres, [8, 8, -2, -4])
assert.deepEqual([practice.reversalSeconds, practice.reversalPositionMetres, practice.finalPositionMetres], [8, 11, 5])
assert.deepEqual([practice.displacementMetres, practice.distanceMetres], [10, 22])
assert.deepEqual([practice.omissionCeilings, practice.passingPoints], [[8, 8, 8], 10])
assert.equal(practice.ceilingWithoutAreaBalance, 8)
assert.equal(practice.counterexample.claimedDistanceMetres, 10)
assert.equal(practice.ceilingConfusingDistanceWithDisplacement, 8)
const released = physicsSignedArea.releasedAssessment
assert.equal(released.reviewStatus, 'released')
assert.deepEqual(released.signedAreasMetres, [-0.25, 2.25])
assert.deepEqual([released.distanceMetres, released.ceilingWithoutAreaBalance, released.passingPoints], [2.5, 16, 17])
const { representation, compression, measuredFit } = algebraCompression
assert.deepEqual([representation.earnedForMatrix, compression.pairSquaredError, compression.singleSquaredError], [4, 36, 381])
assert.deepEqual(compression.orthogonalSquaredErrors, { best: 52, largestCoefficients: 66 })
assert.equal(compression.crossTerm, 120)
assert.deepEqual([compression.omissionCeiling, compression.maxPoints, compression.passingPoints], [4, 10, 8])

assert.deepEqual(measuredFit.prediction, [4, 4, -7])
assert.deepEqual(measuredFit.residual, [1, -1, 0])
assert.deepEqual(measuredFit.shortestFit, [6 / 121, -7 / 121, 6 / 121])
assert.equal(measuredFit.alternativeSquaredNormIncrease, 2)
assert.deepEqual([measuredFit.measurementOmissionCeiling, measuredFit.maxPoints, measuredFit.passingPoints], [15, 20, 17])
assert.notEqual(measuredFit.assessmentId, compression.assessmentId)

// Content in the full catalog does not make an assessment available in a particular offering.
for (const id of [measurement.assessmentId, practice.assessmentId, released.assessmentId]) {
  const hiddenPhysics = new Set(physicsOffered)
  hiddenPhysics.delete(id)
  assert.throws(() => evaluateM8PilotControls(physics, algebra, hiddenPhysics, algebraOffered), /missing from the offering/)
}
for (const id of [compression.assessmentId, measuredFit.assessmentId]) {
  const hiddenAlgebra = new Set(algebraOffered)
  hiddenAlgebra.delete(id)
  assert.throws(() => evaluateM8PilotControls(physics, algebra, physicsOffered, hiddenAlgebra), /missing from the offering/)
}

// A changed item, scoring rule or claim requires a new reading of that actual material.
const changedPhysics = structuredClone(physics)
changedPhysics.goals.find(x => x.id === practice.assessmentId)!.examData!.taskContentEn = 'Find an antiderivative.'
assert.throws(() => evaluateM8PilotControls(changedPhysics, algebra, physicsOffered, algebraOffered), /Stale pilot reading/)
const falseAreaCredit = structuredClone(physics)
falseAreaCredit.goals.find(x => x.id === measurement.assessmentId)!.examData!.coveredGoalIds!.push(physicsSignedArea.goalId)
assert.throws(() => evaluateM8PilotControls(falseAreaCredit, algebra, physicsOffered, algebraOffered), /Stale pilot reading/)
const obsoleteMeasurement = structuredClone(physics)
obsoleteMeasurement.goals[obsoleteMeasurement.goals.findIndex(g => g.id === measurement.assessmentId)] = read(historicalPractice.source)
assert.throws(() => evaluateM8PilotControls(obsoleteMeasurement, algebra, physicsOffered, algebraOffered), /Stale pilot reading/)
const changedAlgebra = structuredClone(algebra)
const score = changedAlgebra.goals.find(x => x.id === compression.assessmentId)!.examData!.scoring
score.steps.find(x => x.id === 'comp-pair')!.points -= 1
score.steps.find(x => x.id === 'comp-why')!.points += 1
assert.throws(() => evaluateM8PilotControls(physics, changedAlgebra, physicsOffered, algebraOffered), /Stale pilot reading/)
const wrongCoverage = structuredClone(algebra)
wrongCoverage.goals.find(x => x.id === representation.assessmentId)!.examData!.coveredGoalIds!.push(compression.goalId)
assert.throws(() => evaluateM8PilotControls(physics, wrongCoverage, physicsOffered, algebraOffered), /Stale pilot reading/)
console.log('M8 pilot control checks passed for the Hessian SekII GK offering without a duration selection and the MIT-aligned catalog.')
