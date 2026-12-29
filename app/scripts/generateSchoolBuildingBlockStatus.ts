// SPDX-License-Identifier: Apache-2.0
/**
 * M9 report for the building blocks of the canonical school courses: Mathematics, Physics, Chemistry, Biology, Economics,
 * and Politics and Economics.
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
import type { CompositionView } from '../src/utils/authoring/compositionViewAuthoring'
import {
  buildingBlockCriteria, buildingBlockRulesVersion, type BlockGoal, type Deck, type EvidenceRegister, type IndispensablePerformances,
} from './lib/buildingBlockQuality'
import { buildingBlockComics } from './lib/buildingBlockResources'
import { KnowledgeContextIndex, type ContextLandscape } from './lib/knowledgeContext'
import {
  closingTask, evaluateSchoolCourse, withSharedBlocks, type GoalExercise, type GoalLesson, type SchoolBlockResult,
} from './lib/schoolBuildingBlocks'
import {
  evaluateWholeCourse, wholeCourseKeys, type CourseRequirements, type GoalPlace, type SchoolCourseMap, type WholeCourseKey,
} from './lib/schoolCourseQuality'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const gymnasium = 'curricula/DE/Gymnasium'
export const schoolStatusFile = 'docs/qa-ci/status/school-building-block-quality-status.json'
/** `directory` holds the subject's register and the recorded readings and runs, `assessments` its closing tasks.
 * A course that takes blocks from another one stands after it. */
export const schoolCourses = [
  { subject: 'mathematik', catalog: 'DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json', materials: 'mathematik' },
  { subject: 'physik', catalog: 'DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json', materials: 'physics' },
  { subject: 'chemie', catalog: 'DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json', materials: 'chemie' },
  { subject: 'biologie', catalog: 'DE_DEU_S_GYM_CANONICAL_BIOLOGIE.de.json', materials: 'biologie' },
  { subject: 'wirtschaft', catalog: 'DE_DEU_S_GYM_CANONICAL_WIRTSCHAFT.de.json', materials: 'wirtschaft' },
  { subject: 'politik-und-wirtschaft', catalog: 'DE_DEU_S_GYM_CANONICAL_POLITIKWIRTSCHAFT.de.json', materials: 'politik-und-wirtschaft' },
].map(course => ({ ...course, directory: `${gymnasium}/quality/building-blocks/${course.subject}`,
  assessments: `${gymnasium}/assessments/${course.subject}` }))

const readJson = <T>(path: string): T | null => existsSync(join(root, path)) ? JSON.parse(readFileSync(join(root, path), 'utf8')) as T : null
const need = <T>(path: string): T => { const value = readJson<T>(path); assert(value, 'Missing ' + path); return value }
const jsonFiles = (directory: string) => readdirSync(join(root, directory)).filter(name => name.endsWith('.json')).sort()
/** A course can be cut before its first exercise or lesson is written. */
const materialFiles = (directory: string) => existsSync(join(root, directory)) ? jsonFiles(directory) : []

/** A course is cut before its views without a Land follow the cut. Until then its map is empty and shows none of its blocks. */
const cutWithoutViews: readonly string[] = ['politik-und-wirtschaft']

/** The view that shows one course alone: its stage, without a Land. */
export function courseView(subject: string, key: WholeCourseKey): CompositionView {
  if (cutWithoutViews.includes(subject)) return { viewId: '', scope: {}, rootNodes: [] } as unknown as CompositionView
  const directory = `${gymnasium}/composition-views/${subject}`
  const views = readdirSync(join(root, directory)).filter(name => name.startsWith('de-de-') && name.endsWith('.view.json'))
    .map(name => need<CompositionView>(`${directory}/${name}`)).filter(view => !view.scope.jurisdiction
      && view.scope.stage === (key === 'seki' ? 'SekI' : 'SekII') && (key === 'seki' || view.scope.courseProfile === key.toUpperCase()))
  assert.equal(views.length, 1, `${subject}: one view shows the course ${key}`)
  return views[0]
}

const courseFile = (subject: string) => need<SchoolCourseMap>(`scripts/config/canonical-course-${subject}.json`)
/** The cut of a course with the blocks it takes from another subject. */
export const readSchoolCourse = (subject: string) => withSharedBlocks(courseFile(subject), courseFile)

/** Every course with the parts its blocks are made of. The report and the reader packets start here. */
export function readSchoolCourses() {
  const catalogs = schoolCourses.map(course => need<SkillLandscape>(`${gymnasium}/canonical/${course.catalog}`))
  // Prior knowledge can come from any subject: Physics needs Mathematics and some Chemistry.
  const knowledge = new KnowledgeContextIndex(jsonFiles(`${gymnasium}/canonical`)
    .map(name => need<ContextLandscape>(`${gymnasium}/canonical/${name}`)).filter(landscape => landscape.landscapeId))
  const decks: Deck[] = jsonFiles(`${gymnasium}/memory-decks`)
    .map(name => ({ file: name, cards: need<{ cards?: Deck['cards'] }>(`${gymnasium}/memory-decks/${name}`).cards ?? [] }))
  const courses = schoolCourses.map(source => readSchoolCourse(source.subject))
  const goals = new Map<string, BlockGoal>()
  for (const landscape of jsonFiles(`${gymnasium}/canonical`).map(name => need<SkillLandscape>(`${gymnasium}/canonical/${name}`))) {
    for (const goal of (landscape.goals ?? []) as BlockGoal[]) goals.set(goal.id, goal)
  }
  // Where each goal and closing task is taught. The courses need each other: Physics uses Mathematics.
  // A shared block has a place in each of its courses, and every course sees its own.
  const goalsOf = (subject: string) => catalogs[schoolCourses.findIndex(source => source.subject === subject)].goals as BlockGoal[]
  const placesOf = (course: SchoolCourseMap, shared: boolean) => course.blocks.filter(block => !!block.from === shared).flatMap(block => {
    const task = closingTask(block, goalsOf(block.from ?? course.subject))
    return [...block.goalIds, ...(task ? [task.id] : [])].map((id): [string, GoalPlace] => [id, { subject: course.subject, block }])
  })
  const places = courses.flatMap(course => placesOf(course, false))
  const taughtElsewhere = new Set(courses.flatMap(course => course.blocks.flatMap(block => block.replacesGoalIds ?? [])))
  const needsNoPlace = (id: string) => {
    const goal = goals.get(id) as BlockGoal & { extendedData?: { applicabilityProjection?: string } } | undefined
    return !!goal && (goal.extendedData?.applicabilityProjection === 'excluded' || !!goal.contains?.length
      || knowledge.graph.kind(knowledge.resolveAtomicGoal(id)) !== 'ordinary')
  }
  return schoolCourses.map((source, index) => {
    const materials = `${gymnasium}/materials/${source.materials}`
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
    const whole = { goals, places: new Map([...places, ...placesOf(courses[index], true)]), taughtElsewhere, needsNoPlace,
      requirements: readJson<CourseRequirements>(`scripts/config/canonical-course-${source.subject}.requirements.json`),
      views: new Map(wholeCourseKeys.map(key => [key, courseView(source.subject, key)])) }
    return { course: courses[index], catalog: catalogs[index], input, whole }
  })
}

export const evaluateSchoolCourses = () => {
  const done = new Map<string, SchoolBlockResult[]>()
  return readSchoolCourses().map(({ course, catalog, input, whole }) => {
    const evaluated = evaluateSchoolCourse(course, catalog, { ...input,
      shared: (subject, unitId) => done.get(subject)?.find(block => block.unitId === unitId) })
    done.set(course.subject, evaluated.buildingBlocks)
    const records = input.register?.landscapeId === catalog.landscapeId ? input.register.records : []
    return { ...evaluated, wholeCourses: wholeCourseKeys.map(key => evaluateWholeCourse(key, { ...whole, course, catalog,
      view: whole.views.get(key)!, results: evaluated.buildingBlocks, records, readEvidence: input.readEvidence })) }
  })
}

/** What the report says about a subject: the counts, what each of its three courses lacks for M8 and M9, and per block
 * only what is still open. */
export const schoolStatus = (courses = evaluateSchoolCourses()) => ({
  schemaVersion: 1, rulesVersion: buildingBlockRulesVersion,
  courses: courses.map(({ buildingBlocks, wholeCourses, ...course }) => ({
    ...course,
    wholeCourses: wholeCourses.map(whole => ({ ...whole, digests: undefined })), // JSON leaves the digests out
    missing: Object.fromEntries((['goal', 'closingTask', 'lesson', 'exercise'] as const)
      .map(part => [part, buildingBlocks.filter(block => block.missing.includes(part)).length])),
    buildingBlocks: buildingBlocks.map(block => ({
      unitId: block.unitId, title: block.title, term: block.term, level: block.level, from: block.from, taskId: block.taskId,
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
