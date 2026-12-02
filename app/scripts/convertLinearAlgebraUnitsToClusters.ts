// SPDX-License-Identifier: Apache-2.0
/**
 * One-off conversion of the Linear Algebra course (MIT 18.06 aligned) to units declared on its catalog clusters,
 * step S2 of the Product Owner decision of 1 December 2026 (docs/dev/course-units-on-clusters-concept-2026-12-01.md).
 *
 *   cd app && npx tsx scripts/convertLinearAlgebraUnitsToClusters.ts [--check]
 *
 * Each of the 21 units moves onto the one cluster whose atoms are the unit's total scope
 * (`lib/courseUnitsOnClusters.ts`): `promise`, `promiseEn`, `revision` and `after` (as cluster IDs) become the
 * cluster's `learningUnit`, and `programUnits` and `goalPlacements` leave the file. The unit's name is the cluster's
 * title with its number; U15 takes its full name in both languages ("… und die schnelle Fourier-Transformation",
 * "… and the fast Fourier transform", decided with the concept). The file is edited as text, so every other line
 * keeps its bytes; the result is checked against the converted model before it is written. Without `--check` the
 * script writes the file; with it, it only reports. A file that has no `programUnits` is already converted.
 */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { convertCourseUnitsToClusters, type OldFormCourse } from './lib/courseUnitsOnClusters'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
export const LINEAR_ALGEBRA_COURSE_PATH = 'curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json'
/** The full name of U15 in both languages, which the cluster title shortened to "die FFT" / "the FFT". */
const U15_TITLES = {
  title: 'U15 · Komplexe Vektoren und Matrizen, Fourier-Reihen und die schnelle Fourier-Transformation',
  titleEn: 'U15 · Complex vectors and matrices, Fourier series and the fast Fourier transform',
}

type Goal = { id: string; title?: string; titleEn?: string; contains?: string[]; learningUnit?: Record<string, unknown> }

/** The converted file text, or null when the file declares no unit in the old form any more. */
export function convertLinearAlgebraText(text: string): string | null {
  const landscape = JSON.parse(text) as OldFormCourse & { goals: Goal[] }
  if (!Array.isArray(landscape.programUnits)) return null
  const { converted, clusterOf } = convertCourseUnitsToClusters(landscape)
  assert.equal(clusterOf.size, 21, 'the course has 21 units')
  const expected = structuredClone(converted) as unknown as { goals: Goal[] }
  const u15 = expected.goals.find(goal => goal.id === clusterOf.get('u15'))!
  Object.assign(u15, U15_TITLES)

  const lines = text.split('\n')
  // Both old fields leave the file: each is one top-level array of two-space JSON.
  for (const field of ['programUnits', 'goalPlacements']) {
    const start = lines.indexOf(`  "${field}": [`)
    assert(start >= 0, `${field} starts a top-level array`)
    const end = lines.indexOf('  ],', start)
    assert(end > start, `${field} ends a top-level array`)
    lines.splice(start, end - start + 1)
  }
  for (const goal of expected.goals) {
    const isU15 = goal.id === u15.id
    if (!goal.learningUnit && !isU15) continue
    const at = lines.indexOf(`      "id": "${goal.id}",`)
    assert(at >= 0, `goal ${goal.id} is in the file`)
    const end = lines.findIndex((line, index) => index > at && line === '    },' || index > at && line === '    }')
    if (isU15) {
      for (const field of ['title', 'titleEn'] as const) {
        const index = lines.findIndex((line, position) => position > at && position < end && line.startsWith(`      "${field}": `))
        assert(index > at, `U15 has its ${field}`)
        lines[index] = `      "${field}": ${JSON.stringify(goal[field])},`
      }
    }
    if (!goal.learningUnit) continue
    const contains = lines.findIndex((line, index) => index > at && index < end && line === '      "contains": [')
    assert(contains > at, `cluster ${goal.id} lists its contains`)
    const declaration = JSON.stringify(goal.learningUnit, null, 2).split('\n').map(line => `      ${line}`)
    declaration[0] = '      "learningUnit": {'
    declaration[declaration.length - 1] += ','
    lines.splice(contains, 0, ...declaration)
  }
  const result = lines.join('\n')
  // The text says exactly what the converted model says, nothing else changed.
  assert.deepEqual(JSON.parse(result), expected, 'the edited text is the converted course')
  return result
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const path = resolve(root, LINEAR_ALGEBRA_COURSE_PATH)
  const text = readFileSync(path, 'utf8')
  const result = convertLinearAlgebraText(text)
  if (result === null) {
    console.log(`${LINEAR_ALGEBRA_COURSE_PATH} declares its units on its clusters already.`)
  } else if (process.argv.includes('--check')) {
    console.log(`${LINEAR_ALGEBRA_COURSE_PATH} would be converted (${text.length} -> ${result.length} bytes).`)
  } else {
    writeFileSync(path, result)
    console.log(`Converted ${LINEAR_ALGEBRA_COURSE_PATH}: 21 units on their clusters (${text.length} -> ${result.length} bytes).`)
  }
}
