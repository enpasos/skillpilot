// SPDX-License-Identifier: Apache-2.0
/**
 * M8 "The map stands" for a whole course (docs/concept/curriculum-quality-and-human-trial.en.md, section 1.5).
 * What can be computed is computed here. The two judgements, a readable map and one coherent whole, are recorded
 * readings bound to the map they looked at: names, big questions, places, order and requirements. A wording change
 * inside a goal leaves them current; the goal's own evidence covers it.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { SkillLandscape } from '../../src/landscapeTypes'
import { projectCatalogLearningUnits } from '../../src/utils/catalogLearningUnits'
import { fingerprintCurrentCurriculumDocument as digest } from '../currentCurriculumCatalog'
import { concreteExamReadinessIssues } from './concreteExamReadiness'
import { UnitGraph, validateLearningUnits, type UnitGraphLandscape } from './learningUnitContracts'

export const courseMapReviewFile = 'reviews/course-map/review.json'
export const courseMapConditions = ['complete', 'buildingBlocks', 'folders', 'order', 'readable', 'whole'] as const
export type CourseMapCondition = typeof courseMapConditions[number]

interface Reading { file: string; sha256: string; mapSha256: string; result: string }
export interface CourseMapReview { schemaVersion: 1; landscapeId: string; readable: Reading; whole: Reading }
export interface CourseMapResult {
  mapSha256: string
  buildingBlockIds: string[]
  folderIds: string[]
  assessmentIds: string[]
  readyAssessmentIds: string[]
  open: { condition: CourseMapCondition; unitId?: string; reason: string }[]
}

/** What a learner sees of the map, and the requirements its arrows come from. */
export function courseMapDigest(course: SkillLandscape): string {
  return digest(course.goals.map(goal => ({ id: goal.id, type: goal.type, title: goal.title, titleEn: (goal as { titleEn?: string }).titleEn ?? null,
    contains: goal.contains ?? [], requires: goal.requires ?? [],
    ...(goal.learningUnit && { promise: goal.learningUnit.promise, promiseEn: goal.learningUnit.promiseEn,
      after: goal.learningUnit.after ?? [] }) })))
}

export function evaluateCourseMap(course: SkillLandscape, review: CourseMapReview | null,
  readEvidence: (file: string) => Buffer): CourseMapResult {
  const goals = new Map(course.goals.map(goal => [goal.id, goal]))
  const open: CourseMapResult['open'] = []
  const miss = (condition: CourseMapCondition, reason: string, unitId?: string) =>
    open.push({ condition, reason, ...(unitId && { unitId }) })
  const { units, findings, goalIdsOutsideUnits } = projectCatalogLearningUnits(course)
  const byId = new Map(units.map(unit => [unit.id, unit]))
  const own = (unitId: string) => byId.get(unitId)!.ownGoalIds.map(id => goals.get(id)!)

  // 1. Every goal of the course has exactly one place.
  if (course.learningUnitCoverage !== 'complete') miss('complete', 'the course does not state complete unit coverage')
  for (const id of goalIdsOutsideUnits) miss('complete', 'goal without a unit: ' + id)
  const ruleOf: Record<string, CourseMapCondition> = { onePlace: 'complete', connected: 'complete', opening: 'folders' }
  for (const finding of findings) miss(ruleOf[finding.rule] ?? 'buildingBlocks', finding.message, finding.unitId)

  // 2. The projection checks the closing task and the number of goals of a building block. Its idea is its big question.
  const blocks = units.filter(unit => !unit.childUnitIds.length)
  // Only the course itself states what it offers in place of a question.
  for (const unit of units) {
    const asks = (text: string | undefined) => !!text?.trim() && (!unit.parentUnitId || text.trim().endsWith('?'))
    if (!asks(unit.declaration?.promise) || !asks(unit.declaration?.promiseEn)) {
      miss(unit.childUnitIds.length ? 'folders' : 'buildingBlocks', 'no big question in both languages', unit.id)
    }
  }
  const assessments = units.flatMap(unit => own(unit.id)).filter(goal => goal.examData)
  const ready = assessments.filter(goal => goal.examData!.reviewStatus === 'released' && !concreteExamReadinessIssues(goal).length)
  for (const goal of assessments) if (!ready.includes(goal)) miss('buildingBlocks', 'assessment not ready: ' + goal.id)

  // 3. A folder has a bigger question of its own and ends with a building block that connects all the others.
  const folders = units.filter(unit => unit.childUnitIds.length)
  const before = (unitId: string, reached = new Set<string>()): Set<string> => {
    for (const id of (byId.get(unitId)!.after ?? []) as string[]) if (!reached.has(id)) { reached.add(id); before(id, reached) }
    return reached
  }
  for (const folder of folders) {
    // The course itself is the whole: its parts each end with their own connecting block.
    if (!folder.parentUnitId) continue
    const last = folder.childUnitIds.at(-1)!
    const connected = before(last)
    const loose = folder.childUnitIds.filter(id => id !== last && !connected.has(id))
    if (loose.length) miss('folders', 'the last building block does not connect ' + loose.join(', '), folder.id)
  }

  // 4. Nothing is needed before it is taught. The unit validator repeats the catalog findings of conditions 1 to 3.
  const landscape = course as unknown as UnitGraphLandscape
  for (const finding of validateLearningUnits([landscape], new UnitGraph([landscape])).findings) {
    if (finding.code !== 'LU-CATALOG') miss('order', finding.code + ': ' + finding.message, finding.unitId)
  }

  // 5 and 6. The recorded readings of the current map.
  const mapSha256 = courseMapDigest(course)
  for (const condition of ['readable', 'whole'] as const) {
    const reading = review?.landscapeId === course.landscapeId && review.schemaVersion === 1 ? review[condition] : undefined
    if (!reading) { miss(condition, 'no recorded reading'); continue }
    assert.match(reading.file, /^[a-z0-9][a-z0-9.-]*\.md$/, 'a reading lies beside its record')
    const bytes = readEvidence(reading.file)
    if ('sha256:' + createHash('sha256').update(bytes).digest('hex') !== reading.sha256) miss(condition, 'changed reading ' + reading.file)
    if (reading.mapSha256 !== mapSha256) miss(condition, 'the map changed after the reading')
    if (reading.result !== 'confirmed') miss(condition, 'the reading does not confirm the map')
  }
  return { mapSha256, buildingBlockIds: blocks.map(unit => unit.id).sort(), folderIds: folders.map(unit => unit.id).sort(),
    assessmentIds: assessments.map(goal => goal.id).sort(), readyAssessmentIds: ready.map(goal => goal.id).sort(), open }
}

export function evaluateRepositoryCourseMap(course: SkillLandscape, courseDirectory: string): CourseMapResult {
  const directory = join(courseDirectory, 'reviews/course-map')
  let review: CourseMapReview | null = null
  try { review = JSON.parse(readFileSync(join(courseDirectory, courseMapReviewFile), 'utf8')) }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error }
  return evaluateCourseMap(course, review, file => readFileSync(join(directory, file)))
}
