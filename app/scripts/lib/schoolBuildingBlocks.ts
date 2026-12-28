// SPDX-License-Identifier: Apache-2.0
/**
 * M9 for the building blocks of the canonical Mathematics and Physics courses.
 *
 * Their blocks are cut once in `scripts/config/canonical-course-<subject>.json`, which also generates the views
 * without a Land. The rules are those of every course (buildingBlockQuality.ts). Here stands only where a school
 * block keeps its parts: its goals and closing task in the subject's catalog, its cards in the common decks and its
 * exercises in the learning materials.
 */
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
}
export interface SchoolCourse { schemaVersion: 1; subject: string; blocks: SchoolBlock[] }
export interface GoalExercise { goalId: string; [field: string]: unknown }
export interface GoalLesson { goalId: string; de: string; en: string }

/** What a block still needs before anybody can read it. The recorded criteria come after that. */
export type MissingPart = 'goal' | 'closingTask' | 'lesson' | 'exercise'
export interface SchoolBlockResult extends BuildingBlockResult { term: string; level: string; missing: MissingPart[] }

type ExamGoal = BlockGoal & { extendedData?: { applicabilityProjection?: string } }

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
