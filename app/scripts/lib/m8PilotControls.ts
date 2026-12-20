// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import type { ExamData, LearningGoal, SkillLandscape } from '../../src/landscapeTypes'
import { stableGoalEvidenceJson } from '../goalEvidenceProfileModel'

const measurementTask = 'cd182a3c-be23-5f5a-87f6-0898ea16cb74'
const measurementGoal = 'ce431132-dfc4-42c2-aff6-bd72035190f8'
const sliderTask = '092df3f3-a556-547b-a9cc-3c50e9bbedc2'
const historicalSource = 'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-motion-v1/m8-pilot/measurement-before-split.json'
const historicalMaterial = '512a49343ded5ba8659205f8fb6df19ca682833a5e5765ed4e87d76986ee53c0'
const accelerationTask = 'f13ca187-b680-5f47-b4ad-76bd474bd8a2'
const matrixTask = '4ed1678a-bca3-59e1-931a-6d1588057100'
const pseudoinverseTask = '3781448c-9a53-5143-92fe-7d20005d204d'
const compressionTask = '1976e0ca-dfde-58d4-badd-6320534f23cf'
const areaGoal = '1e459a1b-4159-5049-84eb-9928129c1610'
const matrixGoal = 'c867d5d7-2d00-5a4d-88b7-eea861922b90'
const compressionGoal = 'f462f7d5-2221-5de3-a0f2-fd7ad66dcff6'
const pseudoinverseGoal = 'ba4e43fb-ca69-545c-b20d-5821e155e99c'

// Bind both language editions and the scored steps to the readings below.
// These are pilot-review hashes. They have no effect on a learner's receipt.
const reviewedMaterials: Record<string, string> = {
  [measurementTask]: 'c003439d399175690007f36f44584e774eff90fc965153d4dbdde9df4ac56021',
  [sliderTask]: 'a3c5842e3cbb8adba4a6ec2d9bbb3d0d7b817e7c64d757aeae2e0f2976beaa6e',
  [accelerationTask]: 'ee8df70c6cc77906c88ae1132385c545e139f7ac967467eb3f6b7bc873bec097',
  [matrixTask]: '46762cb0e8717c52854c71d4e2ebb0f0750ef9edd6b48f96d121913b75815963',
  [pseudoinverseTask]: '6b85b2ae53b0d0a5f474575664c6bb0f600fcd9f872794f42a9b6f0ce4cf445e',
  [compressionTask]: '6642437ed09d77e1cc1f2eafe5d323a42191dab2d77855b47acc26fd9082dacf',
}

function reviewedTask(catalog: SkillLandscape, offered: ReadonlySet<string>, id: string) {
  assert(offered.has(id), `Pilot assessment is missing from the offering: ${id}`)
  const goals = catalog.goals.filter(goal => goal.id === id)
  assert.equal(goals.length, 1, `Pilot assessment must resolve uniquely: ${id}`)
  return reviewedMaterial(catalog.landscapeId, goals[0], reviewedMaterials[id])
}

function reviewedMaterial(landscapeId: string, goal: LearningGoal, expected: string) {
  const id = goal.id
  assert(goal.examData, `Missing assessment material: ${id}`)
  const { reviewStatus, taskContent, taskContentEn, solutionContent, solutionContentEn, coveredGoalIds, scoring } = goal.examData
  const material = { reviewStatus, taskContent, taskContentEn, solutionContent, solutionContentEn, coveredGoalIds, scoring, requires: goal.requires }
  const materialSha256 = createHash('sha256').update(stableGoalEvidenceJson(material)).digest('hex')
  assert.equal(materialSha256, expected, `Stale pilot reading for ${id}: compare the revised tasks, solutions, rubric and scope`)
  return { data: goal.examData, binding: { landscapeId, assessmentId: id, reviewStatus, materialSha256 } }
}

function pointsFor(data: ExamData, id: string) {
  const step = data.scoring.steps.find(item => item.id === id)
  assert(step, `Missing reviewed criterion ${id}`)
  return step.points
}

const total = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0)
const squaredNorm = (vector: number[]) => total(vector.map(value => value * value))

// Never resolve the archived reading by its ID in the live catalog. Both editions have that ID.
function archivedRectangle(landscapeId: string) {
  const archived: LearningGoal = JSON.parse(readFileSync(new URL('../../../' + historicalSource, import.meta.url), 'utf8'))
  assert.equal(archived.id, measurementTask)
  const rectangle = reviewedMaterial(landscapeId, archived, historicalMaterial)
  // Item 2 of the practice task. A response to this item supplies no experimental log for item 1.
  const intervals = [[2, 4, 2], [4, 5, 0], [5, 8, -1]]
  const displacements = intervals.map(([start, end, velocity]) => (end - start) * velocity)
  let position = 4
  const positions = displacements.map(change => (position += change))
  assert.deepEqual(displacements, [4, 0, -3])
  assert.deepEqual(positions, [8, 8, 5])
  const graphSegments = displacements.map(change => change > 0 ? 'rising' : change < 0 ? 'falling' : 'constant')
  assert.deepEqual(graphSegments, ['rising', 'constant', 'falling'])
  const rectangleCriterion = 'position-and-velocity_4'
  const rectanglePoints = pointsFor(rectangle.data, rectangleCriterion)
  // Two explicit submissions to the archived part. Correct marks and an oriented t-s
  // sketch satisfy its combined criterion; no work on this part supplies none of that evidence.
  const signedAreaPerformance = 'signed areas and position marks on the direction-changing journey'
  const rectangleSubmissions = [
    { submitted: { displacements: [4, 0, -3], positions: [8, 8, 5], graphSegments: ['rising', 'constant', 'falling'] } },
    { submitted: null },
  ].map(({ submitted }) => {
    if (!submitted) return { earned: 0, demonstrated: [] }
    assert.deepEqual(submitted, { displacements, positions, graphSegments })
    return { earned: rectanglePoints, demonstrated: [signedAreaPerformance] }
  })

  return { ...rectangle.binding, historical: true, source: historicalSource, criterion: rectangleCriterion,
    displacementsMetres: displacements, positionsMetres: positions, graphSegments,
    earnedForCompleteCriterion: rectangleSubmissions[0].earned,
    earnedWhenCriterionOmitted: rectangleSubmissions[1].earned, demonstratedWhenCompleted: rectangleSubmissions[0].demonstrated,
    demonstratedWhenOmitted: rectangleSubmissions[1].demonstrated }
}

type ReviewedTask = ReturnType<typeof reviewedTask>

function omissionCeilings(data: ExamData, criteria: string[]) {
  const points = criteria.map(id => pointsFor(data, id))
  assert.equal(total(points), data.scoring.maxPoints)
  const ceilings = points.map(value => data.scoring.maxPoints - value)
  assert(ceilings.every(value => value < data.scoring.passingPoints))
  return ceilings
}

function checkMeasurement({ binding, data }: ReviewedTask) {
  assert.deepEqual(data.coveredGoalIds, [measurementGoal])
  // Constructed marking example only. A candidate must provide their own raw log.
  // Read a marker against a fixed scale once a second, right positive, to the nearest cm.
  const positionsCm = [0, 10, 20, 30, 30, 30, 15, 0]
  const changes = positionsCm.slice(1).map((value, i) => value - positionsCm[i])
  assert.deepEqual(changes, [10, 10, 10, 0, 0, -15, -15])
  const outward = positionsCm[2] - positionsCm[0], back = positionsCm[7] - positionsCm[5]
  assert(back < 0 && Math.abs(back) > outward && outward > 0)
  const readingLimitCm = 0.5
  const possibleChangeCm = positionsCm[5] - positionsCm[3] + 2 * readingLimitCm
  assert.equal(possibleChangeCm, 1)
  const criteria = ['position-and-velocity_1', 'position-and-velocity_2', 'position-and-velocity_3']
  // A full position–time log and interpretation needs no signed velocity–time area.
  // Removing the original log loses A even if B and C receive all their marks.
  const ceilings = omissionCeilings(data, criteria)
  return { ...binding, goalId: measurementGoal, criteria, positionsCm, intervalSeconds: 1,
    stopSeconds: [3, 5], steeper: 'return', possibleChangeCm, omissionCeilings: ceilings,
    ceilingWithoutOwnLog: ceilings[0], passingPoints: data.scoring.passingPoints,
    demonstratedGoalIds: [measurementGoal], demonstratedSignedArea: false }
}

function checkSlider({ binding, data }: ReviewedTask) {
  assert.deepEqual(data.coveredGoalIds, [areaGoal])
  // A. The zero interval mean also permits a journey out and back between readings.
  const times = [1, 3, 6, 7], marks = [-1, 3, 3, 0]
  const means = times.slice(1).map((time, i) => (marks[i + 1] - marks[i]) / (time - times[i]))
  assert.deepEqual(means, [2, 0, -3])
  // B and C describe a different journey. Split the sloping segment at v=0.
  const reversal = 4 + (10 - 4) * 4 / (4 - (-2))
  const changes = [(4 - 2) * 4, (reversal - 4) * 4 / 2, (10 - reversal) * -2 / 2, (12 - 10) * -2]
  let position = -5
  const positions = changes.map(change => (position += change))
  const displacement = total(changes), distance = total(changes.map(Math.abs))
  assert.deepEqual([reversal, ...changes], [8, 8, 8, -2, -4])
  assert.deepEqual([positions[1], position, displacement, distance], [11, 5, 10, 22])
  const criteria = ['displacement_1', 'displacement_2', 'displacement_3']
  const ceilings = omissionCeilings(data, criteria)
  // Even a correct final position and displacement are insufficient if the candidate
  // insists that the distance counter also reads 10 m. This loses the core of C.
  const counterexample = { finalPositionMetres: 5, displacementMetres: 10, claimedDistanceMetres: 10 }
  assert.equal(counterexample.finalPositionMetres, position)
  assert.equal(counterexample.displacementMetres, displacement)
  assert.notEqual(counterexample.claimedDistanceMetres, distance)
  return { ...binding, criteria, meanVelocitiesMetresPerSecond: means, reversalSeconds: reversal,
    signedAreasMetres: changes, reversalPositionMetres: positions[1], finalPositionMetres: position,
    displacementMetres: displacement, distanceMetres: distance, omissionCeilings: ceilings, counterexample,
    ceilingWithoutAreaBalance: ceilings[1], ceilingConfusingDistanceWithDisplacement: ceilings[2],
    passingPoints: data.scoring.passingPoints }
}

/** Desk-scored responses to actual items in the supplied offering; no learner records are read. */
export function evaluateM8PilotControls(physics: SkillLandscape, algebra: SkillLandscape,
  physicsOffered: ReadonlySet<string>, algebraOffered: ReadonlySet<string>) {
  assert.equal(physics.landscapeId, '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a')
  assert.equal(algebra.landscapeId, '3bdc6a37-9468-50ab-aee4-0a6180db477b')
  for (const id of [measurementGoal, areaGoal]) assert(physicsOffered.has(id), `Missing physics goal: ${id}`)
  for (const id of [matrixGoal, compressionGoal, pseudoinverseGoal]) assert(algebraOffered.has(id), `Missing U14 goal: ${id}`)
  const measurement = reviewedTask(physics, physicsOffered, measurementTask)
  const slider = reviewedTask(physics, physicsOffered, sliderTask)
  const acceleration = reviewedTask(physics, physicsOffered, accelerationTask)
  const matrix = reviewedTask(algebra, algebraOffered, matrixTask)
  const compression = reviewedTask(algebra, algebraOffered, compressionTask)
  const pseudoinverse = reviewedTask(algebra, algebraOffered, pseudoinverseTask)

  // On the released D2 task the reversal splits the graph into two triangles.
  // Full geometry covers the row; showing only the acceleration-area conversion reaches level 1.
  const startTime = 2, endTime = 4, initialSpeed = -1, accelerationRate = 2
  const reversal = startTime - initialSpeed / accelerationRate
  const velocityChange = accelerationRate * (endTime - startTime)
  const areas = [(reversal - startTime) * initialSpeed / 2,
    (endTime - reversal) * (initialSpeed + velocityChange) / 2]
  const displacement = total(areas), distance = total(areas.map(Math.abs))
  const predictedPosition = 5 + displacement
  assert.deepEqual([velocityChange, ...areas, displacement, distance], [4, -0.25, 2.25, 2, 2.5])
  assert(Math.abs(predictedPosition - 7.03) <= 0.05)
  const d2Points = pointsFor(acceleration.data, 'D2')
  const ceilingWithoutAreaBalance = acceleration.data.scoring.maxPoints - d2Points + 1
  assert(ceilingWithoutAreaBalance < acceleration.data.scoring.passingPoints)

  // Columns of G(E_ij) in the assigned basis z1=(1,1), z2=(3,4).
  const images = [[5, 0], [-1, 0], [0, 5], [0, -1]]
  const matrixColumns = images.map(([x, y]) => [4 * x - 3 * y, y - x])
  assert.deepEqual(matrixColumns, [[20, -5], [-4, 1], [-15, 5], [3, -1]])
  assert(matrix.data.coveredGoalIds?.includes(matrixGoal))
  assert(!matrix.data.coveredGoalIds?.includes(compressionGoal))
  assert.deepEqual(compression.data.coveredGoalIds, [compressionGoal])
  assert.deepEqual(pseudoinverse.data.coveredGoalIds, [pseudoinverseGoal])

  // U14, orthogonal item: each dropped piece costs its own squared length, the rule by size does not.
  const row = [21, 11, 9, 7], orthogonal = [[1, 1, 1, 1], [1, 1, -1, -1], [1, -1, 0, 0], [0, 0, 1, -1]]
  const dot = (a: number[], b: number[]) => total(a.map((value, i) => value * b[i]))
  const orthogonalCoefficients = orthogonal.map(vector => dot(row, vector) / squaredNorm(vector))
  const orthogonalPieces = orthogonal.map((vector, i) => squaredNorm(vector) * orthogonalCoefficients[i] ** 2)
  assert.deepEqual([orthogonalCoefficients, orthogonalPieces], [[12, 4, 5, 1], [576, 64, 50, 2]])
  const keepTwo = (kept: number[]) => squaredNorm(row.map((value, j) => value
    - total(kept.map(i => orthogonalCoefficients[i] * orthogonal[i][j]))))
  assert.deepEqual([keepTwo([0, 1]), keepTwo([0, 2])], [52, 66])

  // U14, non-orthogonal item. Compute the squared residuals independently with the original coefficients retained.
  const signal = [26, 11, 20], coefficients = [5, 2, 6], basis = [[2, 1, 2], [5, 3, 5], [1, 0, 0]]
  const pieces = basis.map((vector, i) => vector.map(value => value * coefficients[i]))
  assert.deepEqual(signal.map((_, j) => total(pieces.map(piece => piece[j]))), signal)
  const pairErrors = pieces.map(squaredNorm)
  const singleErrors = pieces.map(piece => squaredNorm(signal.map((value, j) => value - piece[j])))
  assert.deepEqual(pairErrors, [225, 236, 36])
  assert.deepEqual(singleErrors, [392, 381, 921])
  const dropped = pairErrors.indexOf(Math.min(...pairErrors))
  const retainedPair = pieces.map((_, i) => i + 1).filter(index => index !== dropped + 1)
  const retainedSingle = singleErrors.indexOf(Math.min(...singleErrors)) + 1
  const pairReconstruction = signal.map((value, j) => value - pieces[dropped][j])
  const singleReconstruction = pieces[retainedSingle - 1]
  const [firstDropped, secondDropped] = pieces.filter((_, i) => i !== retainedSingle - 1)
  const crossTerm = 2 * total(firstDropped.map((value, j) => value * secondDropped[j]))
  assert.deepEqual([pairReconstruction, singleReconstruction], [[20, 11, 20], [10, 6, 10]])
  assert.equal(crossTerm, 120)
  assert.equal(squaredNorm(firstDropped) + squaredNorm(secondDropped) + crossTerm, singleErrors[retainedSingle - 1])
  const compressionCriteria = compression.data.scoring.steps
  assert(compressionCriteria.every(step => step.id.startsWith('comp-')))
  assert.equal(total(compressionCriteria.map(step => step.points)), compression.data.scoring.maxPoints)
  // All three actual coefficient selections omitted, everything else complete.
  const selections = ['comp-orth-keep', 'comp-pair', 'comp-single']
  const omissionCeiling = compression.data.scoring.maxPoints - total(selections.map(id => pointsFor(compression.data, id)))
  assert(omissionCeiling < compression.data.scoring.passingPoints)

  // The prediction and shortest input live in different spaces. Check the actual rank-one measurement.
  const imageDirection = [4, 4, -7], rowDirection = [6, -7, 6], observedVector = [5, 3, -7]
  const scale = dot(imageDirection, observedVector) / squaredNorm(imageDirection)
  const prediction = imageDirection.map(value => scale * value)
  const residual = observedVector.map((value, i) => value - prediction[i])
  const shortestFit = rowDirection.map(value => value * scale / squaredNorm(rowDirection))
  const otherDifference = [1, 0, -1]
  assert.equal(dot(imageDirection, residual), 0)
  assert.equal(dot(rowDirection, otherDifference), 0)
  const measurementOmissionCeiling = pseudoinverse.data.scoring.maxPoints
    - pointsFor(pseudoinverse.data, 'pinv-solve') - pointsFor(pseudoinverse.data, 'pinv-shortest')
  assert(measurementOmissionCeiling < pseudoinverse.data.scoring.passingPoints)

  return {
    physicsSignedArea: {
      goalId: areaGoal,
      historicalPractice: archivedRectangle(physics.landscapeId),
      measurement: checkMeasurement(measurement),
      practice: checkSlider(slider),
      releasedAssessment: { ...acceleration.binding, criterion: 'D2', signedAreasMetres: areas, velocityChangeMetresPerSecond: velocityChange,
        displacementMetres: displacement, distanceMetres: distance, predictedPositionMetres: predictedPosition, earnedForCompleteCriterion: d2Points,
        earnedForAccelerationAreaAlone: 1, ceilingWithoutAreaBalance, passingPoints: acceleration.data.scoring.passingPoints },
      scope: 'Only the archived task included the old rectangle item. The current measurement assesses a position–time experiment. The separate slider task and D2 assess signed areas. These responses provide no evidence of symbolic integration.',
    },
    algebraCompression: {
      measuredFit: { ...pseudoinverse.binding, goalId: pseudoinverseGoal,
        prediction, residual, shortestFit, alternativeSquaredNormIncrease: squaredNorm(otherDifference), measurementOmissionCeiling,
        maxPoints: pseudoinverse.data.scoring.maxPoints, passingPoints: pseudoinverse.data.scoring.passingPoints },
      representation: { ...matrix.binding, goalId: matrixGoal, criterion: 'mat-matrix', matrixColumns, earnedForMatrix: pointsFor(matrix.data, 'mat-matrix') },
      compression: { ...compression.binding, goalId: compressionGoal, criteria: compressionCriteria.map(step => step.id),
        orthogonalCoefficients, orthogonalSquaredErrors: { best: keepTwo([0, 1]), largestCoefficients: keepTwo([0, 2]) },
        retainedPair, pairReconstruction, pairSquaredError: pairErrors[dropped],
        retainedSingle, singleReconstruction, singleSquaredError: singleErrors[retainedSingle - 1], crossTerm,
        pointsForSelections: total(selections.map(id => pointsFor(compression.data, id))),
        omissionCeiling, maxPoints: compression.data.scoring.maxPoints, passingPoints: compression.data.scoring.passingPoints },
      scope: 'The three assessments are offered. The matrix response earns the representation criterion. Retaining coefficients and comparing reconstruction errors is scored in the closing task of the block on compression in a good basis; when its three coefficient selections are omitted the remaining criteria cannot pass it. The measured fit is scored in the closing task of the block on one-sided inverses and the pseudoinverse; when it is omitted that task cannot be passed.',
    },
  }
}
