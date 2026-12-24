// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'

type Correction = { path: string; gradedSha256: string; currentSha256: string; confirmedBy: string }

const corrections = 'curricula/DE/Gymnasium/quality/learning-units/'
  + 'math-physics-learning-flow-20261215-measurement-uncertainty-v1/exercise-corrections.actual.json'

/** The grading review of a task keeps the exercise it was read with. An exercise corrected later
 * is accepted only in the exact edition that an independent reading of its block confirmed. */
export function acceptedExerciseSha256(exercise: { path: string; sha256: string }, read: (path: string) => string): string {
  const matches = (JSON.parse(read(corrections)) as { corrections: Correction[] }).corrections
    .filter(row => row.path === exercise.path && row.gradedSha256 === exercise.sha256)
  assert(matches.length < 2, exercise.path)
  if (!matches[0]) return exercise.sha256
  assert(read(matches[0].confirmedBy).startsWith('Verdict: confirmed\n'), matches[0].confirmedBy)
  return matches[0].currentSha256
}
