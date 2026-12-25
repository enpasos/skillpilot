// SPDX-License-Identifier: Apache-2.0
/**
 * M9 report for the building blocks of the canonical Mathematics, Physics, Chemistry and Biology courses.
 * `--write` updates docs/qa-ci/status/school-building-block-quality-status.json, `--check` compares it.
 *
 * The report names no digests. It changes when the state of a block changes, not with every edit of a catalog.
 * A block that loses M9 stops nothing; only an outdated report does.
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SkillLandscape } from '../src/landscapeTypes'
import {
  buildingBlockCriteria, buildingBlockRulesVersion, type Deck, type EvidenceRegister, type IndispensablePerformances,
} from './lib/buildingBlockQuality'
import { buildingBlockComics } from './lib/buildingBlockResources'
import { KnowledgeContextIndex, type ContextLandscape } from './lib/knowledgeContext'
import { evaluateSchoolCourse, type GoalExercise, type GoalLesson, type SchoolCourse } from './lib/schoolBuildingBlocks'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const gymnasium = 'curricula/DE/Gymnasium'
export const schoolStatusFile = 'docs/qa-ci/status/school-building-block-quality-status.json'
/** `directory` holds the subject's register and the recorded readings and runs, `assessments` its closing tasks. */
export const schoolCourses = [
  { subject: 'mathematik', catalog: 'DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json', materials: 'mathematik' },
  { subject: 'physik', catalog: 'DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json', materials: 'physics' },
  { subject: 'chemie', catalog: 'DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json', materials: 'chemie' },
  { subject: 'biologie', catalog: 'DE_DEU_S_GYM_CANONICAL_BIOLOGIE.de.json', materials: 'biologie' },
].map(course => ({ ...course, directory: `${gymnasium}/quality/building-blocks/${course.subject}`,
  assessments: `${gymnasium}/assessments/${course.subject}` }))

const readJson = <T>(path: string): T | null => existsSync(join(root, path)) ? JSON.parse(readFileSync(join(root, path), 'utf8')) as T : null
const need = <T>(path: string): T => { const value = readJson<T>(path); assert(value, 'Missing ' + path); return value }
const jsonFiles = (directory: string) => readdirSync(join(root, directory)).filter(name => name.endsWith('.json')).sort()
/** A course can be cut before its first exercise or lesson is written. */
const materialFiles = (directory: string) => existsSync(join(root, directory)) ? jsonFiles(directory) : []

/** Every course with the parts its blocks are made of. The report and the reader packets start here. */
export function readSchoolCourses() {
  const catalogs = schoolCourses.map(course => need<SkillLandscape>(`${gymnasium}/canonical/${course.catalog}`))
  // Prior knowledge can come from any subject: Physics needs Mathematics and some Chemistry.
  const knowledge = new KnowledgeContextIndex(jsonFiles(`${gymnasium}/canonical`)
    .map(name => need<ContextLandscape>(`${gymnasium}/canonical/${name}`)).filter(landscape => landscape.landscapeId))
  const decks: Deck[] = jsonFiles(`${gymnasium}/memory-decks`)
    .map(name => ({ file: name, cards: need<{ cards?: Deck['cards'] }>(`${gymnasium}/memory-decks/${name}`).cards ?? [] }))
  return schoolCourses.map((source, index) => {
    const materials = `${gymnasium}/materials/${source.materials}`
    const course = need<SchoolCourse>(`scripts/config/canonical-course-${source.subject}.json`)
    const input = {
      knowledge, decks,
      performances: readJson<IndispensablePerformances>(`${source.assessments}/indispensable-performances.json`),
      register: readJson<EvidenceRegister>(`${source.directory}/review.json`),
      exercises: materialFiles(materials).flatMap(name => need<{ exercises?: GoalExercise[] }>(`${materials}/${name}`).exercises ?? []),
      lessons: materialFiles(`${materials}/lessons`)
        .flatMap(name => need<{ lessons: GoalLesson[] }>(`${materials}/lessons/${name}`).lessons),
      comics: buildingBlockComics(catalogs[index].landscapeId).comics,
      readEvidence: (file: string) => existsSync(join(root, source.directory, file)) ? readFileSync(join(root, source.directory, file)) : null,
    }
    return { course, catalog: catalogs[index], input }
  })
}

export const evaluateSchoolCourses = () => readSchoolCourses()
  .map(({ course, catalog, input }) => evaluateSchoolCourse(course, catalog, input))

/** What the report says about a course: the counts, and per block only what is still open. */
export const schoolStatus = (courses = evaluateSchoolCourses()) => ({
  schemaVersion: 1, rulesVersion: buildingBlockRulesVersion,
  courses: courses.map(({ buildingBlocks, ...course }) => ({
    ...course,
    missing: Object.fromEntries((['goal', 'closingTask', 'lesson', 'exercise'] as const)
      .map(part => [part, buildingBlocks.filter(block => block.missing.includes(part)).length])),
    buildingBlocks: buildingBlocks.map(block => ({
      unitId: block.unitId, title: block.title, term: block.term, level: block.level, taskId: block.taskId,
      awardedM9: block.awardedM9, missing: block.missing,
      met: buildingBlockCriteria.filter(criterion => block.criteria[criterion].met),
      closing: [...new Set(block.criteria.closing.findings.map(finding => finding.code))],
    })),
  })),
})

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  assert(args.length === 1 && ['--check', '--write'].includes(args[0]), 'Expected --write or --check')
  const status = schoolStatus()
  const bytes = JSON.stringify(status, null, 1) + '\n'
  const output = join(root, schoolStatusFile)
  if (args[0] === '--write') writeFileSync(output, bytes)
  else assert.equal(existsSync(output) ? readFileSync(output, 'utf8') : '', bytes,
    'The school building-block report is outdated: run npm --prefix app run report:building-block-quality')
  for (const row of status.courses) {
    console.log(`${row.subject}: ${row.awardedBlocks} of ${row.blocks} building blocks on M9 · `
      + buildingBlockCriteria.map(criterion => `${criterion} ${row.metPerCriterion[criterion]}`).join(' · ')
      + ` · without a closing task ${row.missing.closingTask} · without all lessons ${row.missing.lesson} · without all exercises ${row.missing.exercise}`)
  }
}
