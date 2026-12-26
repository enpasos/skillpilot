// SPDX-License-Identifier: Apache-2.0
/**
 * M9 "Learning carries" for each building block of a course built with units
 * (docs/concept/curriculum-quality-and-human-trial.en.md, section 1.6).
 *
 * Criterion 2 is computed from the closing task's rubric and the indispensable performances the course names for it.
 * Criteria 1, 3, 4 and 5 are recorded readings and runs. Each record is bound to the digest of its building block: its
 * goals and their learning resources, its big question, its closing task with the rubric and the named performances,
 * and its cards. The path reading also binds the prior knowledge of the goals and the task. A changed block keeps none
 * of its records. Its idea comics are bound apart, by the path reading and the acceptance alone: the level compares
 * closing tasks, and the coach gets the comics only when a learner selects them as a package. Nothing here stops a
 * change: a changed block loses M9 until it is evidenced again.
 */
import { createHash } from 'node:crypto'
import type { LearningGoal, SkillLandscape } from '../../src/landscapeTypes'
import { projectCatalogLearningUnits } from '../../src/utils/catalogLearningUnits'
import { fingerprintCurrentCurriculumDocument as digest } from '../currentCurriculumCatalog'
import { blockLinks, comicText, type BlockComics } from './buildingBlockResources'
import { courseMapDigest } from './courseMap'
import { KnowledgeContextIndex, type ContextLandscape } from './knowledgeContext'

export const buildingBlockRulesVersion = 'building-block-quality-v2'
/** The five criteria of a building block, in the order of the concept. */
export const buildingBlockCriteria = ['path', 'closing', 'level', 'chat', 'acceptance'] as const
export type BuildingBlockCriterion = typeof buildingBlockCriteria[number]
/** What is read of a whole school course beside its blocks (schoolCourseQuality.ts). */
export const wholeCourseReadings = ['requirements', 'readable', 'whole', 'paper'] as const
type RecordedCriterion = Exclude<BuildingBlockCriterion, 'closing'> | 'walk' | typeof wholeCourseReadings[number]
/** The highest pass mark as a share of the points. */
export const maximumPassShare = 0.85

export interface IndispensablePerformance {
  id: string
  /** Covered goals of the task that this performance shows. */
  goalIds: string[]
  label: string
  labelEn: string
  /** The rubric steps that carry the performance. */
  steps: string[]
  /** What the rubric still credits within these steps when the performance itself is missing. */
  partialPoints: number
}

export interface IndispensablePerformances {
  schemaVersion: 1
  landscapeId: string
  /** Keyed by the goal ID of the closing task. */
  assessments: Record<string, { shortKey: string; performances: IndispensablePerformance[] }>
}

export interface EvidenceRecord {
  /** The building block, or the course's root unit for the whole walk; `seki`, `gk` or `lk` for a whole school course. */
  unitId: string
  criterion: RecordedCriterion
  /** Of a whole school course: the paper that was read, or the part of the way that was walked. */
  part?: string
  /** Chat runs and the whole walk: one record without and one with AutoPilot. */
  autoPilot?: boolean
  /** The recorded reading or run, beside the register. */
  file: string
  sha256: string
  /** The digest of the block (of the course for the whole walk) that was read, without its comics. */
  contentSha256: string
  /** Criterion 1: the digest of the prior knowledge the reader assumed. */
  priorKnowledgeSha256?: string
  /** Criteria 1 and 5: the digest of the block's idea comics, absent for a block without one. */
  comicsSha256?: string
  result: string
  /** Who read or ran it. Whoever built the block does not accept it. */
  reader: string
  date: string
}

export interface EvidenceRegister { schemaVersion: 1; landscapeId: string; records: EvidenceRecord[] }

export type Finding =
  | { code: 'performancesMissing' }
  | { code: 'invalidRubric' }
  | { code: 'invalidPerformance' }
  | { code: 'stepUnknown'; performanceId: string; stepId: string }
  | { code: 'goalOutsideTask'; performanceId: string; goalId: string }
  | { code: 'partialOutOfRange'; performanceId: string }
  | { code: 'performancePasses'; performanceId: string; ceiling: number; passingPoints: number }
  | { code: 'goalWithoutPerformance'; goalId: string }
  | { code: 'passMarkTooHigh'; passingPoints: number; maxPoints: number }
  | { code: 'noRecord'; autoPilot?: boolean }
  | { code: 'changedRecord'; file: string }
  | { code: 'contentChanged'; file: string }
  | { code: 'priorKnowledgeChanged'; file: string }
  | { code: 'comicsChanged'; file: string }
  | { code: 'notConfirmed'; file: string }

export interface CriterionResult { met: boolean; findings: Finding[] }

export interface PerformanceResult {
  id: string
  goalIds: string[]
  label: string
  labelEn: string
  steps: string[]
  partialPoints: number
  /** The highest total of a script that leaves the performance out and does everything else right. */
  ceiling: number
  holds: boolean
}

export interface BuildingBlockResult {
  unitId: string
  title: string
  titleEn: string | null
  promise: string
  promiseEn: string
  partId: string | null
  taskId: string | null
  goalIds: string[]
  maxPoints: number | null
  passingPoints: number | null
  contentSha256: string
  priorKnowledgeSha256: string
  /** Null for a block without idea comics. */
  comicsSha256: string | null
  performances: PerformanceResult[]
  criteria: Record<BuildingBlockCriterion, CriterionResult>
  awardedM9: boolean
}

export interface CourseBuildingBlocks {
  landscapeId: string
  courseSha256: string
  blocks: number
  awardedBlocks: number
  /** Per criterion, the number of blocks that meet it. */
  metPerCriterion: Record<BuildingBlockCriterion, number>
  walk: CriterionResult
  buildingBlocks: BuildingBlockResult[]
}

export interface DeckCard { id: string; originGoalIds?: string[]; [field: string]: unknown }
export interface Deck { file: string; cards: DeckCard[] }

export type BlockGoal = LearningGoal & {
  titleEn?: string
  description?: string
  descriptionEn?: string
  shortKey?: string
  examData?: { coveredGoalIds?: string[]; scoring?: { maxPoints: number; passingPoints: number; steps: { id: string; points: number }[] } }
}

const sha = (bytes: Buffer) => 'sha256:' + createHash('sha256').update(bytes).digest('hex')
const text = (value: unknown) => typeof value === 'string' ? value : ''

/** Points with the precision of the rubrics, so that a sum of quarters stays exact. */
const round = (value: number) => Math.round(value * 1000) / 1000
const uniqueIds = (ids: string[]) => Array.isArray(ids) && ids.length > 0
  && ids.every(id => !!id && text(id).trim() === id) && new Set(ids).size === ids.length

/** Criterion 2: whoever leaves out an indispensable performance does not pass, and the pass mark leaves room for slips. */
export function evaluateClosingTask(task: BlockGoal | undefined, named: IndispensablePerformances['assessments'][string] | undefined)
  : { result: CriterionResult; performances: PerformanceResult[] } {
  const findings: Finding[] = []
  const scoring = task?.examData?.scoring
  if (!task || !scoring) return { result: { met: false, findings: [{ code: 'performancesMissing' }] }, performances: [] }
  if (scoring.passingPoints > maximumPassShare * scoring.maxPoints) {
    findings.push({ code: 'passMarkTooHigh', passingPoints: scoring.passingPoints, maxPoints: scoring.maxPoints })
  }
  const covered = task.examData?.coveredGoalIds ?? []
  if (!Array.isArray(scoring.steps) || !uniqueIds(scoring.steps.map(step => step?.id)) || !uniqueIds(covered)
      || !Number.isFinite(scoring.passingPoints) || scoring.passingPoints <= 0
      || scoring.steps.some(step => !Number.isFinite(step.points) || step.points <= 0)
      || round(scoring.steps.reduce((sum, step) => sum + step.points, 0)) !== scoring.maxPoints) {
    findings.push({ code: 'invalidRubric' })
  }
  const listed = named?.performances ?? []
  if (!Array.isArray(listed) || !listed.length) findings.push({ code: 'performancesMissing' })
  else if (!uniqueIds(listed.map(performance => performance?.id))
    || listed.some(performance => !uniqueIds(performance.steps) || !uniqueIds(performance.goalIds))) {
    // Sharing a step across performances is valid. Counting it twice in a single omission is not.
    findings.push({ code: 'invalidPerformance' })
  }
  if (findings.length) return { result: { met: false, findings }, performances: [] }
  const points = new Map(scoring.steps.map(step => [step.id, step.points]))
  const carried = new Set<string>()
  const performances = listed.map(performance => {
    const before = findings.length
    for (const stepId of performance.steps) if (!points.has(stepId)) findings.push({ code: 'stepUnknown', performanceId: performance.id, stepId })
    for (const goalId of performance.goalIds) if (!covered.includes(goalId)) findings.push({ code: 'goalOutsideTask', performanceId: performance.id, goalId })
    const weight = performance.steps.reduce((sum, stepId) => sum + (points.get(stepId) ?? 0), 0)
    if (!Number.isFinite(performance.partialPoints) || !(performance.partialPoints >= 0 && performance.partialPoints < weight)) {
      findings.push({ code: 'partialOutOfRange', performanceId: performance.id })
    }
    const ceiling = round(scoring.maxPoints - (weight - performance.partialPoints))
    const holds = ceiling < scoring.passingPoints && findings.length === before
    if (ceiling >= scoring.passingPoints) findings.push({ code: 'performancePasses', performanceId: performance.id, ceiling, passingPoints: scoring.passingPoints })
    if (holds) performance.goalIds.filter(goalId => covered.includes(goalId)).forEach(goalId => carried.add(goalId))
    return { id: performance.id, goalIds: performance.goalIds, label: performance.label, labelEn: performance.labelEn,
      steps: performance.steps, partialPoints: performance.partialPoints, ceiling, holds }
  })
  for (const goalId of covered) if (!carried.has(goalId)) findings.push({ code: 'goalWithoutPerformance', goalId })
  return { result: { met: findings.length === 0, findings }, performances }
}

/** The recorded criteria: a confirmed record of the current block, read from an unchanged file. */
export function recorded(records: EvidenceRecord[],
  wanted: { contentSha256: string; priorKnowledgeSha256?: string; comicsSha256?: string | null },
  readEvidence: (file: string) => Buffer | null, modes: (boolean | undefined)[]): CriterionResult {
  const findings: Finding[] = []
  for (const autoPilot of modes) {
    const candidates = records.filter(record => autoPilot === undefined || record.autoPilot === autoPilot)
    if (!candidates.length) { findings.push(autoPilot === undefined ? { code: 'noRecord' } : { code: 'noRecord', autoPilot }); continue }
    const problems: Finding[] = []
    const current = candidates.find(record => {
      const bytes = /^[a-z0-9][a-z0-9.-]*\.(?:md|json)$/.test(record.file) ? readEvidence(record.file) : null
      const own: Finding[] = []
      if (!bytes || sha(bytes) !== record.sha256) own.push({ code: 'changedRecord', file: record.file })
      if (record.contentSha256 !== wanted.contentSha256) own.push({ code: 'contentChanged', file: record.file })
      if (wanted.priorKnowledgeSha256 && record.priorKnowledgeSha256 !== wanted.priorKnowledgeSha256) {
        own.push({ code: 'priorKnowledgeChanged', file: record.file })
      }
      if (wanted.comicsSha256 !== undefined && (record.comicsSha256 ?? null) !== wanted.comicsSha256) {
        own.push({ code: 'comicsChanged', file: record.file })
      }
      if (record.result !== 'confirmed' || !text(record.reader).trim()) own.push({ code: 'notConfirmed', file: record.file })
      problems.push(...own)
      return own.length === 0
    })
    if (!current) findings.push(...problems)
  }
  return { met: findings.length === 0, findings }
}

/** What one building block consists of, wherever its course keeps it. */
export interface BlockParts {
  unitId: string
  title: string
  titleEn: string | null
  promise: string
  promiseEn: string
  partId: string | null
  understanding: BlockGoal[]
  task: BlockGoal | undefined
  cards: ({ deck: string } & DeckCard)[]
  /** Exercises beside the catalog. A course without such a file leaves them out, so its digests stay as they are. */
  exercises?: unknown[]
}

/** The cards of a block: every card that comes from one of its goals. */
export const blockCards = (decks: Deck[], goalIds: string[]) => decks.flatMap(deck => deck.cards
  .filter(card => (card.originGoalIds ?? []).some(id => goalIds.includes(id)))
  .map(card => ({ deck: deck.file, ...card })))
  .sort((a, b) => a.deck.localeCompare(b.deck) || a.id.localeCompare(b.id))

/** The five criteria of one building block. */
export function evaluateBuildingBlock(block: BlockParts, input: {
  knowledge: KnowledgeContextIndex
  performances: IndispensablePerformances['assessments'][string] | undefined
  records: EvidenceRecord[]
  comics: BlockComics
  readEvidence: (file: string) => Buffer | null
}): BuildingBlockResult {
  const { task, understanding } = block
  const goalIds = understanding.map(goal => goal.id)
  const localGoal = (goal: BlockGoal) => ({
    ...goalText(goal), links: blockLinks(goal.resourceLinks),
    requires: (goal.requires ?? []).filter(id => goalIds.includes(id)),
  })
  const contentSha256 = digest({
    unitId: block.unitId, title: block.title, titleEn: block.titleEn,
    promise: block.promise, promiseEn: block.promiseEn,
    // The place of the comics stays empty, so a block without one keeps the digest it had under rules version 1.
    goals: understanding.map(goal => ({ ...localGoal(goal), comic: { de: null, en: null } })),
    task: task ? { ...localGoal(task), examData: task.examData ?? null } : null,
    performances: input.performances?.performances ?? null,
    cards: block.cards,
    ...(block.exercises && { exercises: block.exercises }),
  })
  const { priorKnowledgeSha256 } = buildingBlockPriorKnowledge(input.knowledge, goalIds, task?.id)
  const comics = goalIds.filter(id => input.comics.has(id))
    .map(id => ({ id, de: comicText(input.comics.get(id), 'de'), en: comicText(input.comics.get(id), 'en') }))
  const comicsSha256 = comics.length ? digest(comics) : null
  const closing = evaluateClosingTask(task, input.performances)
  const own = input.records.filter(record => record.unitId === block.unitId)
  const of = (criterion: RecordedCriterion) => own.filter(record => record.criterion === criterion)
  const criteria: Record<BuildingBlockCriterion, CriterionResult> = {
    path: recorded(of('path'), { contentSha256, priorKnowledgeSha256, comicsSha256 }, input.readEvidence, [undefined]),
    closing: closing.result,
    level: recorded(of('level'), { contentSha256 }, input.readEvidence, [undefined]),
    chat: recorded(of('chat'), { contentSha256 }, input.readEvidence, [false, true]),
    acceptance: recorded(of('acceptance'), { contentSha256, comicsSha256 }, input.readEvidence, [undefined]),
  }
  const scoring = task?.examData?.scoring
  return {
    unitId: block.unitId, title: text(block.title), titleEn: block.titleEn,
    promise: block.promise, promiseEn: block.promiseEn,
    partId: block.partId, taskId: task?.id ?? null, goalIds,
    maxPoints: scoring?.maxPoints ?? null, passingPoints: scoring?.passingPoints ?? null,
    contentSha256, priorKnowledgeSha256, comicsSha256, performances: closing.performances, criteria,
    awardedM9: buildingBlockCriteria.every(criterion => criteria[criterion].met),
  }
}

/** The building blocks in course order: the units without child units, as the map shows them. */
function blocksInOrder(course: SkillLandscape) {
  const { units } = projectCatalogLearningUnits(course as never)
  return units.filter(unit => !unit.childUnitIds.length)
}

/** The texts available to a reader in the block or in the full prior-knowledge packet. */
function goalText(goal: { id: string; title?: string; titleEn?: string; description?: string; descriptionEn?: string }) {
  return { id: goal.id, title: goal.title ?? null, titleEn: goal.titleEn ?? null,
    description: goal.description ?? null, descriptionEn: goal.descriptionEn ?? null }
}

/** A closing task can require earlier work that the block's learning goals do not assume.
 * Keep those goals separate, including their transitive prerequisites. The path digest binds both
 * language editions and the stage at which each prerequisite becomes available. */
export function buildingBlockPriorKnowledge(knowledge: KnowledgeContextIndex, goalIds: string[], taskId?: string | null) {
  const outside = (id: string) => knowledge.securedKeys(knowledge.resolveAtomicGoal(id))
    .map(key => knowledge.graph.goal(key).id).filter(required => !goalIds.includes(required))
  const prior = new Set(goalIds.flatMap(outside))
  const priorGoalIds = [...prior].sort()
  const assessmentOnlyGoalIds = taskId ? outside(taskId).filter(id => !prior.has(id)).sort() : []
  const goal = (id: string) => knowledge.graph.goal(knowledge.resolveAtomicGoal(id))
  // Two goals can trade a direct prerequisite without changing the block's combined prior knowledge.
  const direct = goalIds.map(id => ({ id, requires: (goal(id).requires ?? []).filter(required => prior.has(required)) }))
  const priorKnowledgeSha256 = digest([
    ...priorGoalIds.map(id => goalText(goal(id))),
    ...assessmentOnlyGoalIds.map(id => ({ ...goalText(goal(id)), assessmentOnly: true })),
    ...direct.filter(entry => entry.requires.length),
  ])
  return { priorGoalIds, assessmentOnlyGoalIds, priorKnowledgeSha256 }
}

export function evaluateBuildingBlocks(course: SkillLandscape, input: {
  performances: IndispensablePerformances | null
  register: EvidenceRegister | null
  decks: Deck[]
  comics: BlockComics
  readEvidence: (file: string) => Buffer | null
}): CourseBuildingBlocks {
  const goals = new Map((course.goals as BlockGoal[]).map(goal => [goal.id, goal]))
  const named = input.performances?.landscapeId === course.landscapeId && input.performances.schemaVersion === 1
    ? input.performances.assessments : {}
  const records = input.register?.landscapeId === course.landscapeId && input.register.schemaVersion === 1
    ? input.register.records : []
  const knowledge = new KnowledgeContextIndex([course as unknown as ContextLandscape])
  const blocks = blocksInOrder(course).map(unit => {
    const cluster = goals.get(unit.id)!
    const own = unit.ownGoalIds.map(id => goals.get(id)!).filter(Boolean)
    const understanding = own.filter(goal => goal.semanticKind === 'curricularAtomic')
    const tasks = own.filter(goal => goal.nodeKind === 'exam')
    const task = tasks.length === 1 ? tasks[0] : undefined
    const declaration = unit.declaration as { promise?: string; promiseEn?: string }
    return evaluateBuildingBlock({
      unitId: unit.id, title: cluster.title, titleEn: cluster.titleEn ?? null,
      promise: declaration.promise ?? '', promiseEn: declaration.promiseEn ?? '', partId: unit.parentUnitId ?? null,
      understanding, task, cards: blockCards(input.decks, understanding.map(goal => goal.id)),
    }, { knowledge, performances: task ? named[task.id] : undefined, records, comics: input.comics, readEvidence: input.readEvidence })
  })
  // The full course also presents the opening texts, folder resources and final review beyond individual blocks.
  const inBlocks = new Set(blocks.flatMap(block => [...block.goalIds, block.taskId]))
  const courseMaterials = course.goals.filter(goal => !inBlocks.has(goal.id))
    .map(goal => ({ ...goalText(goal), links: blockLinks(goal.resourceLinks) }))
  const courseSha256 = digest({ blocks: blocks.map(block => block.contentSha256), mapSha256: courseMapDigest(course), courseMaterials })
  const root = blocksRoot(course)
  const walk = recorded(records.filter(record => record.criterion === 'walk' && record.unitId === root),
    { contentSha256: courseSha256 }, input.readEvidence, [false, true])
  return {
    landscapeId: course.landscapeId, courseSha256, blocks: blocks.length,
    awardedBlocks: blocks.filter(block => block.awardedM9).length,
    metPerCriterion: Object.fromEntries(buildingBlockCriteria.map(criterion =>
      [criterion, blocks.filter(block => block.criteria[criterion].met).length])) as Record<BuildingBlockCriterion, number>,
    walk, buildingBlocks: blocks,
  }
}

/** The course's own unit: the unit without a parent. */
function blocksRoot(course: SkillLandscape): string {
  const roots = projectCatalogLearningUnits(course as never).units.filter(unit => !unit.parentUnitId)
  return roots.length === 1 ? roots[0].id : ''
}
