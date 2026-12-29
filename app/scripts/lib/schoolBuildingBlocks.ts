// SPDX-License-Identifier: Apache-2.0
/**
 * M9 for the building blocks of the canonical school courses.
 *
 * Their blocks are cut once in `scripts/config/canonical-course-<subject>.json`, which also generates the views
 * without a Land. The rules are those of every course (buildingBlockQuality.ts). Here stands only where a school
 * block keeps its parts: its goals and closing task in the subject's catalog, its cards in the common decks and its
 * exercises in the learning materials.
 *
 * A course may teach whole blocks of another subject: Politics and Economics takes many from Economics. Its file names
 * such a block and gives it a place. Everything else stays with the course that owns the block, so a shared block has
 * one text, one closing task and one result.
 */
import assert from 'node:assert/strict'
import type { SkillLandscape } from '../../src/landscapeTypes'
import {
  blockCards, buildingBlockCriteria, evaluateBuildingBlock,
  type BlockGoal, type BuildingBlockResult, type Deck, type EvidenceRegister, type IndispensablePerformances,
} from './buildingBlockQuality'
import type { BlockComics } from './buildingBlockResources'
import { goalBeforeEnglishImage, type FormerEnglishTexts } from './goalsBeforeEnglishImages'
import type { KnowledgeContextIndex } from './knowledgeContext'

export interface SchoolBlock {
  id: string; title: string; titleEn: string; question: string; questionEn?: string; idea: string
  /** Grade or half-year; `frei` is an extension without a fixed place. */
  term: string
  /** I lower stage, E introductory phase, G basic course, L advanced course, X extension. */
  level: string
  goalIds: string[]
  plannedGoalIds?: string[]
  taskId?: string
  /** The course that owns the block, where this course takes it from another subject. */
  from?: string
  /** Goals of another subject that this block teaches by goals of its own. They need no further place. */
  replacesGoalIds?: string[]
}
export interface SchoolCourse { schemaVersion: 1; subject: string; blocks: SchoolBlock[] }
export interface GoalExercise { goalId: string; [field: string]: unknown }
export interface GoalLesson { goalId: string; de: string; en: string }

/** What a block still needs before anybody can read it. The recorded criteria come after that. */
export type MissingPart = 'goal' | 'closingTask' | 'lesson' | 'exercise'
export interface SchoolBlockResult extends BuildingBlockResult { term: string; level: string; from?: string; missing: MissingPart[] }

type ExamGoal = BlockGoal & { extendedData?: { applicabilityProjection?: string } }

/** The course with the blocks it shares with others, each at its place in this course. */
export function withSharedBlocks<T extends SchoolCourse>(course: T, other: (subject: string) => SchoolCourse): T {
  return { ...course, blocks: course.blocks.map(block => {
    if (!block.from) return block
    assert.deepEqual(Object.keys(block).sort(), ['from', 'id', 'level', 'term'], `${block.id}: a shared block has only a place of its own`)
    const owned = other(block.from).blocks.find(item => item.id === block.id)
    assert(owned && !owned.from, `${block.id}: ${block.from} does not own this block`)
    return { ...owned, ...block }
  }) }
}

/**
 * What a view gets wrong about goals of other subjects. It teaches them only as whole blocks that its own course takes
 * from there, with the closing task. Inside such a block a Land can need one goal only as a preparation. Anything else a
 * view needs from another subject is a preparation (`prerequisiteOnly`) and stays in the plan of that subject.
 * `targets` and `preparations` are the atomic goals the view names, `subjectOf` tells which catalog defines a goal,
 * `isDeck` a deck of cards, which shows only cards of the shared goals.
 */
export function foreignTargetProblems(subject: string, course: SchoolCourse | undefined, targets: Iterable<string>, input: {
  preparations?: Iterable<string>; subjectOf: (goalId: string) => string | undefined; isDeck: (goalId: string) => boolean
}): Array<{ goalId: string; message: string }> {
  const named = new Set(targets)
  const taught = new Set([...named, ...(input.preparations ?? [])])
  const parts = new Map((course?.blocks ?? []).filter(block => block.from).flatMap(block =>
    [...block.goalIds, ...(block.taskId ? [block.taskId] : [])].map((id): [string, SchoolBlock] => [id, block])))
  const problems: Array<{ goalId: string; message: string }> = []
  for (const goalId of named) {
    const block = parts.get(goalId)
    if (block) {
      const left = [...block.goalIds.filter(id => !taught.has(id)), ...(block.taskId && !named.has(block.taskId) ? [block.taskId] : [])]
      if (left.length) problems.push({ goalId, message: `takes only a part of the block "${block.title}" (${block.from}); missing: ${left.join(', ')}` })
      continue
    }
    const owner = input.subjectOf(goalId)
    if (!owner || owner === subject || (input.isDeck(goalId) && [...parts.values()].some(item => item.from === owner))) continue
    problems.push({ goalId, message: `names a goal of ${owner} as a target, but ${subject} takes no block with it from there; a preparation is prerequisiteOnly` })
  }
  return problems
}

/** The released task that covers exactly the goals of the block. A named task has to be that one. */
export function closingTask(block: SchoolBlock, goals: ExamGoal[]): ExamGoal | undefined {
  const wanted = [...block.goalIds].sort().join()
  const exact = goals.filter(goal => goal.extendedData?.applicabilityProjection !== 'excluded'
    && (goal.examData as { reviewStatus?: string } | undefined)?.reviewStatus === 'released'
    && [...(goal.examData?.coveredGoalIds ?? [])].sort().join() === wanted)
  if (block.taskId) return exact.find(goal => goal.id === block.taskId)
  return exact.length === 1 ? exact[0] : undefined
}

/** What the coach teaches a goal from: its description followed by its lesson, as CoachStateProjection delivers it. */
export function withLesson<T extends BlockGoal>(goal: T, lessons: GoalLesson[]): T {
  const lesson = lessons.find(item => item.goalId === goal.id)
  if (!lesson) return goal
  const taught = (text: string | undefined, added: string) => text?.trim() ? text.trimEnd() + '\n\n' + added : added
  return { ...goal, description: taught(goal.description, lesson.de), descriptionEn: taught(goal.descriptionEn, lesson.en) }
}

export function evaluateSchoolCourse(course: SchoolCourse, catalog: SkillLandscape, input: {
  /** Built over every catalog the course can need. */
  knowledge: KnowledgeContextIndex
  performances: IndispensablePerformances | null
  register: EvidenceRegister | null
  decks: Deck[]
  exercises: GoalExercise[]
  lessons: GoalLesson[]
  comics: BlockComics
  readEvidence: (file: string) => Buffer | null
  /** The result of a block in the course that owns it. */
  shared?: (subject: string, unitId: string) => SchoolBlockResult | undefined
  /** Instead of the registers of the repository, in a test. */
  formerEnglishTexts?: FormerEnglishTexts
}) {
  // The English edition of a goal image has a reading of its own, so a block keeps its evidence when an image gets one.
  const goals = new Map((catalog.goals as ExamGoal[]).map(goal => [goal.id, goalBeforeEnglishImage(goal, input.formerEnglishTexts)]))
  const own = <T extends { schemaVersion: number; landscapeId: string }>(file: T | null) =>
    file?.schemaVersion === 1 && file.landscapeId === catalog.landscapeId ? file : null
  const named = own(input.performances)?.assessments ?? {}
  const records = own(input.register)?.records ?? []
  const buildingBlocks = course.blocks.map((block): SchoolBlockResult => {
    if (block.from) {
      const result = input.shared?.(block.from, block.id)
      assert(result, `${block.id}: no result from ${block.from}`)
      return { ...result, from: block.from, term: block.term, level: block.level }
    }
    const understanding = block.goalIds.map(id => goals.get(id)).filter(goal => !!goal)
      .map(goal => withLesson(goal, input.lessons))
    const task = closingTask(block, [...goals.values()])
    const exercises = block.goalIds.flatMap(id => input.exercises.filter(exercise => exercise.goalId === id))
    const result = evaluateBuildingBlock({
      unitId: block.id, title: block.title, titleEn: block.titleEn, promise: block.question, promiseEn: block.questionEn ?? '', partId: null,
      understanding, task, cards: blockCards(input.decks, block.goalIds), exercises,
    }, { knowledge: input.knowledge, performances: task && named[task.id], records, comics: input.comics, readEvidence: input.readEvidence })
    const missing: MissingPart[] = []
    if (understanding.length < block.goalIds.length) missing.push('goal')
    if (!task) missing.push('closingTask')
    if (block.goalIds.some(id => !input.lessons.some(lesson => lesson.goalId === id))) missing.push('lesson')
    if (block.goalIds.some(id => !exercises.some(exercise => exercise.goalId === id))) missing.push('exercise')
    return { ...result, term: block.term, level: block.level, missing,
      // A block whose goals are not all in the catalog is never finished, whatever was recorded.
      awardedM9: result.awardedM9 && !missing.includes('goal') }
  })
  return {
    landscapeId: catalog.landscapeId, subject: course.subject,
    blocks: buildingBlocks.length, awardedBlocks: buildingBlocks.filter(block => block.awardedM9).length,
    metPerCriterion: Object.fromEntries(buildingBlockCriteria.map(criterion =>
      [criterion, buildingBlocks.filter(block => block.criteria[criterion].met).length])),
    buildingBlocks,
  }
}
