// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { join } from 'node:path'

/** The rules of the award. The course, its books and its evidence are read from the course folder itself. */
const ruleSources = [
  'app/scripts/lib/unitCourses.ts', 'scripts/config/unit-courses.json',
  'app/scripts/generateLearningUnitQualityStatus.ts', 'app/scripts/lib/courseMap.ts', 'app/scripts/lib/courseMapAwardInputs.ts',
  'app/scripts/reportLinearAlgebraUnderstanding.ts', 'app/scripts/lib/concreteExamReadiness.ts',
  'app/scripts/lib/learningUnitContracts.ts', 'app/src/utils/boardOrder.ts', 'app/src/utils/catalogLearningUnits.ts',
]
/** Recorded evidence the award rests on. The coach conversations of single units belong to M9. */
const evidence = /^(?:curriculum_manifest\.json|goal-visualization-qa\.json|json\/[\w.-]+\.json|reviews\/(?:course-map|understanding|recall)\/[\w.-]+\.\w+|reviews\/units\/(?:runs|manual|autopilot)\.json)$/
const required = ['curriculum_manifest.json', 'goal-visualization-qa.json', 'reviews/course-map/review.json',
  'reviews/understanding/review-index.json', 'reviews/recall/decisions.json', 'reviews/units/runs.json']

export function courseMapAwardInputs(repositoryRoot: string, course: string, requireAwardEvidence = true): Record<string, string> {
  const root = realpathSync(repositoryRoot)
  const files = readdirSync(join(root, course), { recursive: true, encoding: 'utf8' })
    .map(name => name.replaceAll('\\', '/')).filter(name => evidence.test(name))
  if (requireAwardEvidence) for (const name of required) assert(files.includes(name), 'Missing course evidence: ' + name)
  return Object.fromEntries([...files.map(name => course + '/' + name), ...ruleSources].sort().map(path => {
    const absolute = join(root, path)
    assert(realpathSync(absolute) === absolute && statSync(absolute).isFile(), 'Award input must be a regular file: ' + path)
    const bytes = readFileSync(absolute)
    assert(bytes.length, 'Empty award input: ' + path)
    return [path, 'sha256:' + createHash('sha256').update(bytes).digest('hex')]
  }))
}
