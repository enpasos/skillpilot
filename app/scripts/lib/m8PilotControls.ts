// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import type { ExamData, SkillLandscape } from '../../src/landscapeTypes'
import { stableGoalEvidenceJson } from '../goalEvidenceProfileModel'

const rectangleTask = 'cd182a3c-be23-5f5a-87f6-0898ea16cb74'
const accelerationTask = 'f13ca187-b680-5f47-b4ad-76bd474bd8a2'
const matrixTask = '4ed1678a-bca3-59e1-931a-6d1588057100'
const compressionTask = '3781448c-9a53-5143-92fe-7d20005d204d'
const areaGoal = '1e459a1b-4159-5049-84eb-9928129c1610'
const matrixGoal = 'c867d5d7-2d00-5a4d-88b7-eea861922b90'
const compressionGoal = 'f462f7d5-2221-5de3-a0f2-fd7ad66dcff6'

// Bind both language editions and the scored steps to the readings below.
// These are pilot-review hashes. They have no effect on a learner's receipt.
const reviewedMaterials: Record<string, string> = {
  [rectangleTask]: '512a49343ded5ba8659205f8fb6df19ca682833a5e5765ed4e87d76986ee53c0',
  [accelerationTask]: 'ee8df70c6cc77906c88ae1132385c545e139f7ac967467eb3f6b7bc873bec097',
  [matrixTask]: '26cd3223de2b3c350e839378e0496215a4f5a00bb68bedaa59c41c42f296e1e3',
  [compressionTask]: '30996879d50c7088b566eef70cf688f7e99cc764e76877cec139f78519354883',
}

function reviewedTask(catalog: SkillLandscape, offered: ReadonlySet<string>, id: string) {
  assert(offered.has(id), `Pilot assessment is missing from the offering: ${id}`)
  const goals = catalog.goals.filter(goal => goal.id === id)
  assert.equal(goals.length, 1, `Pilot assessment must resolve uniquely: ${id}`)
  const goal = goals[0]
  assert(goal.examData, `Missing assessment material: ${id}`)
  const { reviewStatus, taskContent, taskContentEn, solutionContent, solutionContentEn, coveredGoalIds, scoring } = goal.examData
  const material = { reviewStatus, taskContent, taskContentEn, solutionContent, solutionContentEn, coveredGoalIds, scoring, requires: goal.requires }
  const materialSha256 = createHash('sha256').update(stableGoalEvidenceJson(material)).digest('hex')
  assert.equal(materialSha256, reviewedMaterials[id], `Stale pilot reading for ${id}: compare the revised tasks, solutions, rubric and scope`)
  return { data: goal.examData, binding: { landscapeId: catalog.landscapeId, assessmentId: id, reviewStatus, materialSha256 } }
}

function pointsFor(data: ExamData, id: string) {
  const step = data.scoring.steps.find(item => item.id === id)
  assert(step, `Missing reviewed criterion ${id}`)
  return step.points
}

const total = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0)
const squaredNorm = (vector: number[]) => total(vector.map(value => value * value))

/** Desk-scored responses to actual items in the supplied offering; no learner records are read. */
export function evaluateM8PilotControls(physics: SkillLandscape, algebra: SkillLandscape,
  physicsOffered: ReadonlySet<string>, algebraOffered: ReadonlySet<string>) {
  assert.equal(physics.landscapeId, '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a')
  assert.equal(algebra.landscapeId, '3bdc6a37-9468-50ab-aee4-0a6180db477b')
  assert(physicsOffered.has(areaGoal), 'Velocity-time area goal missing from the physics offering')
  for (const id of [matrixGoal, compressionGoal]) assert(algebraOffered.has(id), `Missing U14 goal: ${id}`)
  const rectangle = reviewedTask(physics, physicsOffered, rectangleTask)
  const acceleration = reviewedTask(physics, physicsOffered, accelerationTask)
  const matrix = reviewedTask(algebra, algebraOffered, matrixTask)
  const compression = reviewedTask(algebra, algebraOffered, compressionTask)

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
  // Two explicit submissions to the same offered part. Correct marks and an oriented t-s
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
  assert(compression.data.coveredGoalIds?.includes(compressionGoal))

  // U14. Compute the squared residuals independently with the original coefficients retained.
  const signal = [51, 47, 17], coefficients = [4, 6, 3], basis = [[3, 2, 2], [4, 4, 1], [5, 5, 1]]
  const pieces = basis.map((vector, i) => vector.map(value => value * coefficients[i]))
  assert.deepEqual(signal.map((_, j) => total(pieces.map(piece => piece[j]))), signal)
  const pairErrors = pieces.map(squaredNorm)
  const singleErrors = pieces.map(piece => squaredNorm(signal.map((value, j) => value - piece[j])))
  assert.deepEqual(pairErrors, [272, 1188, 459])
  assert.deepEqual(singleErrors, [3123, 1379, 2516])
  const dropped = pairErrors.indexOf(Math.min(...pairErrors))
  const retainedPair = pieces.map((_, i) => i + 1).filter(index => index !== dropped + 1)
  const retainedSingle = singleErrors.indexOf(Math.min(...singleErrors)) + 1
  const pairReconstruction = signal.map((value, j) => value - pieces[dropped][j])
  const singleReconstruction = pieces[retainedSingle - 1]
  const [firstDropped, secondDropped] = pieces.filter((_, i) => i !== retainedSingle - 1)
  const crossTerm = 2 * total(firstDropped.map((value, j) => value * secondDropped[j]))
  assert.deepEqual([pairReconstruction, singleReconstruction], [[39, 39, 9], [24, 24, 6]])
  assert.equal(crossTerm, 648)
  assert.equal(squaredNorm(firstDropped) + squaredNorm(secondDropped) + crossTerm, singleErrors[retainedSingle - 1])
  const steps = compression.data.scoring.steps
  const compressionCriteria = steps.filter(step => step.id.startsWith('comp-'))
  const omissionCeiling = total(steps.filter(step => !step.id.startsWith('comp-')).map(step => step.points))
  assert.equal(omissionCeiling + total(compressionCriteria.map(step => step.points)), compression.data.scoring.maxPoints)
  assert.equal(omissionCeiling, 14)
  assert(omissionCeiling < compression.data.scoring.passingPoints)

  // The prediction and shortest input live in different spaces. Check the actual rank-one measurement.
  const imageDirection = [4, 4, -7], rowDirection = [6, -7, 6], observedVector = [5, 3, -7]
  const dot = (a: number[], b: number[]) => total(a.map((value, i) => value * b[i]))
  const scale = dot(imageDirection, observedVector) / squaredNorm(imageDirection)
  const prediction = imageDirection.map(value => scale * value)
  const residual = observedVector.map((value, i) => value - prediction[i])
  const shortestFit = rowDirection.map(value => value * scale / squaredNorm(rowDirection))
  const otherDifference = [1, 0, -1]
  assert.equal(dot(imageDirection, residual), 0)
  assert.equal(dot(rowDirection, otherDifference), 0)
  const measurementOmissionCeiling = compression.data.scoring.maxPoints
    - pointsFor(compression.data, 'pinv-solve') - pointsFor(compression.data, 'pinv-shortest')
  assert(measurementOmissionCeiling < compression.data.scoring.passingPoints)

  return {
    physicsSignedArea: {
      goalId: areaGoal,
      practice: { ...rectangle.binding, criterion: rectangleCriterion, displacementsMetres: displacements, positionsMetres: positions,
        graphSegments, earnedForCompleteCriterion: rectangleSubmissions[0].earned,
        earnedWhenCriterionOmitted: rectangleSubmissions[1].earned, demonstratedWhenCompleted: rectangleSubmissions[0].demonstrated,
        demonstratedWhenOmitted: rectangleSubmissions[1].demonstrated },
      releasedAssessment: { ...acceleration.binding, criterion: 'D2', signedAreasMetres: areas, velocityChangeMetresPerSecond: velocityChange,
        displacementMetres: displacement, distanceMetres: distance, predictedPositionMetres: predictedPosition, earnedForCompleteCriterion: d2Points,
        earnedForAccelerationAreaAlone: 1, ceilingWithoutAreaBalance, passingPoints: acceleration.data.scoring.passingPoints },
      scope: 'Geometric signed areas show displacement across a change of direction. An omitted item supplies no such response. The rectangle practice has no released exam status. The released D2 criterion accepts a geometric construction. Neither response uses a symbolic antiderivative.',
    },
    algebraCompression: {
      measuredFit: { assessmentId: compression.binding.assessmentId, goalId: 'ba4e43fb-ca69-545c-b20d-5821e155e99c',
        prediction, residual, shortestFit, alternativeSquaredNormIncrease: squaredNorm(otherDifference), measurementOmissionCeiling },
      representation: { ...matrix.binding, goalId: matrixGoal, criterion: 'mat-matrix', matrixColumns, earnedForMatrix: pointsFor(matrix.data, 'mat-matrix') },
      compression: { ...compression.binding, goalId: compressionGoal, criteria: compressionCriteria.map(step => step.id),
        retainedPair, pairReconstruction, pairSquaredError: pairErrors[dropped],
        retainedSingle, singleReconstruction, singleSquaredError: singleErrors[retainedSingle - 1], crossTerm,
        pointsForBothSelections: pointsFor(compression.data, 'comp-pair') + pointsFor(compression.data, 'comp-single'),
        omissionCeiling, maxPoints: compression.data.scoring.maxPoints, passingPoints: compression.data.scoring.passingPoints },
      scope: 'Both U14 assessments are offered. The matrix response earns the representation criterion. Retaining coefficients and comparing reconstruction errors is scored in the other assessment. When that work is omitted the remaining pseudoinverse criteria alone cannot pass it.',
    },
  }
}
