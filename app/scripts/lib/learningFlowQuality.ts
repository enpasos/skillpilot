// SPDX-License-Identifier: Apache-2.0
import { createHash } from 'node:crypto'
import { KNOWN_JURISDICTIONS } from '../../src/utils/jurisdictionMetadata.ts'

/** Independently enumerated expectations. A missing review must never shrink this inventory. */
export interface ExpectedProjection {
  key: string
  jurisdiction: string
  /** Setup choices sharing this exact projection. No effect on the review decision. */
  offeringIds?: string[]
  /** The part of this unit required here, including preparations but excluding omitted extensions. */
  requiredGoalIds: string[]
  /** Additional assessed applications with no whole-goal credit. Each still needs its own scoring probes. */
  applicationTaskIds?: string[]
  /** The building blocks that teach this offer. Their M9 stands in for the four reviews of the unit. */
  blockIds?: string[]
}
export interface ExpectedUnit {
  id: string
  goalIds: string[]
  projectionsComplete: boolean
  projections: ExpectedProjection[]
}
export interface ExpectedPath { id: string; label: string; unitIds: string[] }

interface GoalRow { id: string; requires: string[]; [field: string]: unknown }
export interface TaskRow extends GoalRow {
  /** Independent claims from the learning promise, never inferred from requires. */
  performanceIds: string[]
  /** Goals the task demonstrates for this unit. Does not confer atomic learner credit. */
  demonstratedGoalIds: string[]
  /** Points specified by this task's rubric for the minor-slip control submission. */
  minorSlipCredit?: number
  examData: {
    reviewStatus: string
    taskContent: string
    solutionContent: string
    scoring: { maxPoints: number; passingPoints: number; steps: object[]; [field: string]: unknown }
    [field: string]: unknown
  }
}
interface ScoringProbe {
  taskId: string
  omissions: { performanceId: string; pointsOtherwiseFull: number }[]
  validAlternative: number
  minorSlip: number
}
interface ChatRun {
  autoPilot: boolean
  automated: boolean
  chatOnly: boolean
  /** Reference to the actual trace in the resolved review. */
  trace: string
  steps: string[]
}
const chatSteps = ['entry', 'learning', 'cards', 'pause', 'resume', 'assessment', 'feedback', 'openAttempt', 'continue']
/**
 * Supply the full selected rows, including translations and help. goals also includes the
 * prerequisite closure and openings. Use the learner projection after filters and task placement.
 * An offered preparation is reviewed at its first consumer, without adding a compulsory exam.
 */
export interface ProjectionInput extends ExpectedProjection {
  preparationIds: string[]
  goals: GoalRow[]
  assessments: TaskRow[]
  cards: { id: string; front: string; back: string; originGoalIds: string[]; [field: string]: unknown }[]
  materials: object[]
  placements: object[]
  demand: string
  blockers: string[]
}
export interface UnitInput {
  id: string
  goalIds: string[]
  promise: string
  projections: ProjectionInput[]
}
export interface PathInput extends ExpectedPath {
  finalTask: TaskRow
  /** The original papers, comparable conditions and demand that were actually reviewed. */
  comparison: {
    paper: string; sat: boolean; jurisdiction: string; year: number; level: string
    choice: string; materials: string; aids: string; time: string; marking: string; decision: string
  }[]
  blockers: string[]
}

const criteria = ['promise', 'path', 'assessment', 'chat'] as const
type Criterion = typeof criteria[number] | 'transfer'
/**
 * The caller resolves the actual independent review row and its separately pinned revision.
 * A shared report explicitly enumerates the variants it examined. A new key always needs
 * a check, even where an identical didactic revision already exists.
 */
export interface Review {
  reference: string
  revision: string
  row: {
    landscapeId: string
    id: string
    projectionKeys: string[]
    criterion: Criterion
    inputRevision: string
    author: string
    reviewer: string
    outcome: string
    blockers: string[]
    finding: string
    scoringProbes?: ScoringProbe[]
    chatRuns?: ChatRun[]
  }
}
export interface LearningFlowInput {
  landscapeId: string
  m7: boolean
  expected: { unitsComplete: boolean; pathsComplete: boolean; units: ExpectedUnit[]; paths: ExpectedPath[] }
  actual: { units: UnitInput[]; paths: PathInput[] }
  reviews: Review[]
  /** Building blocks with M9 in the central report. Only an offer that names its blocks rests on them. */
  awardedBlockIds?: string[]
}
interface Verdict { accepted: boolean; blockers: string[] }
export interface LearningFlowQuality {
  schemaVersion: 1
  inventoryComplete: boolean
  projectionsComplete: boolean
  pathsComplete: boolean
  units: (Verdict & {
    id: string
    projections: {
      key: string; jurisdiction: string; accepted: boolean
      offeringIds?: string[]
      /** Bilingual exercises at a learning place, including preparation. No credit for mastery. */
      practiceGoalIds?: string[]
    }[]
    /** Reporting only. One accepted example per idea, never an input to another course or to M8. */
    reviewedBlocks?: { goalId: string; title: string; taskId: string; projectionKey: string }[]
  })[]
  paths: (ExpectedPath & Verdict)[]
  eligible: boolean
}

// JSON only. Sorting object keys keeps formatting changes irrelevant while preserving
// all sequence, language, scoring (including half marks), role and prerequisite changes.
function digest(value: unknown): string {
  const serialized = JSON.stringify(value, (_key, item: unknown) => {
    if (item === undefined || (typeof item === 'number' && !Number.isFinite(item))) throw new Error('Invalid learning flow input')
    if (!item || typeof item !== 'object' || Array.isArray(item)) return item
    const row = item as Record<string, unknown>
    return Object.fromEntries(Object.keys(row).sort().map(key => [key, row[key]]))
  })
  return 'sha256:' + createHash('sha256').update(serialized).digest('hex')
}
export const reviewRevision = (review: Pick<Review, 'reference' | 'row'>): string =>
  digest({ reference: review.reference, row: review.row })

/** Deliberately excludes the other variants, unrelated goals and file hashes. */
export function projectionRevision(landscapeId: string, unit: UnitInput, projection: ProjectionInput): string {
  const selected = Object.fromEntries(Object.entries(projection).filter(([key]) => key !== 'key' && key !== 'jurisdiction'))
  return digest({ landscapeId, unit: unit.id, promise: unit.promise, selected })
}
export function pathRevision(landscapeId: string, path: PathInput, units: UnitInput[]): string {
  return digest({ landscapeId, path, steps: path.unitIds.map(id => {
    const unit = units.find(u => u.id === id)!
    return unit.projections.map(p => [p.key, p.jurisdiction, projectionRevision(landscapeId, unit, p)])
      .sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
  }) })
}

const text = (value: unknown) => typeof value === 'string' && value.trim().length > 0
const clear = (value: unknown) => Array.isArray(value) && value.length === 0
const ids = (values: string[]) => Array.isArray(values) && values.length > 0 && values.every(text)
  && new Set(values).size === values.length
const populated = (rows: object[]) => Array.isArray(rows) && rows.length > 0
  && rows.every(r => r && typeof r === 'object' && !Array.isArray(r) && Object.keys(r).length > 0)
const same = (left: string[], right: string[]) => ids(left) && ids(right)
  && left.length === right.length && left.every(id => right.includes(id))
const single = <T>(rows: T[], test: (r: T) => boolean) => {
  const found = rows.filter(test)
  return found.length === 1 ? found[0] : undefined
}
const keys = (rows: ExpectedProjection[]) => rows.map(p => p.key)
const names = (rows: {id: string}[]) => rows.map(u => u.id)
const jurisdictions = new Set<string>(['DE', ...KNOWN_JURISDICTIONS])

function unitInventory(unit: ExpectedUnit): boolean {
  const offered = new Set(unit.projections.flatMap(p => p.requiredGoalIds))
  return unit.projectionsComplete === true && text(unit.id) && ids(unit.goalIds) && ids(keys(unit.projections))
    && unit.projections.some(p => p.jurisdiction === 'DE')
    && unit.goalIds.every(id => offered.has(id))
    && unit.projections.every(p => jurisdictions.has(p.jurisdiction) && ids(p.requiredGoalIds)
      && p.requiredGoalIds.every(id => unit.goalIds.includes(id)))
}

function released(task: TaskRow): boolean {
  return ids(task.demonstratedGoalIds) && releasedRubric(task)
}

function releasedRubric(task: TaskRow): boolean {
  const exam = task.examData
  const scoring = exam?.scoring
  const points = scoring?.steps?.map(step => (step as {points?: number}).points)
  return text(task.id) && ids(task.requires) && ids(task.performanceIds)
    && exam?.reviewStatus === 'released' && text(exam.taskContent) && text(exam.solutionContent)
    && populated(scoring?.steps) && points.every(n => typeof n === 'number' && n > 0 && Number.isFinite(n))
    && Math.abs(points.reduce<number>((sum, n) => sum + n!, 0) - scoring.maxPoints) < 1e-9
    && Number.isFinite(scoring?.maxPoints) && Number.isFinite(scoring?.passingPoints)
    // Same ceiling as scripts/check_exam_pass_marks.py. A single local slip
    // may cost at most half a point when the reasoning is sound.
    && scoring.passingPoints > 0 && scoring.passingPoints <= scoring.maxPoints * 0.85 + 1e-9
    && typeof task.minorSlipCredit === 'number' && Number.isFinite(task.minorSlipCredit)
    && task.minorSlipCredit >= Math.max(scoring.passingPoints, scoring.maxPoints - 0.5)
    && task.minorSlipCredit <= scoring.maxPoints
}

/** A reference to missing knowledge or a cycle cannot support an independent performance. */
function preparation(goals: GoalRow[], starts: string[]): Set<string> | undefined {
  const rows = new Map(goals.map(row => [row.id, row]))
  const visited = new Set<string>(), active = new Set<string>()
  const visit = (id: string): boolean => {
    if (visited.has(id)) return true
    const row = rows.get(id)
    if (!row || active.has(id)) return false
    active.add(id)
    if (!row.requires.every(visit)) return false
    active.delete(id)
    visited.add(id)
    return true
  }
  return starts.every(visit) ? visited : undefined
}
function usable(unit: UnitInput, p: ProjectionInput): boolean {
  const applications = p.applicationTaskIds ?? []
  const goalIds = names(p.goals)
  const regular = p.requiredGoalIds.filter(id => !p.preparationIds.includes(id))
  const placed = p.placements.flatMap(row => {
    const section = row as { own?: string[]; prepared?: string[] }
    return [...(section.own ?? []), ...(section.prepared ?? [])]
  })
  return clear(p.blockers) && text(p.demand) && populated(p.placements) && ids(goalIds)
    && !!preparation(p.goals, goalIds)
    && p.requiredGoalIds.every(id => placed.includes(id))
    && unit.goalIds.every(id => !goalIds.includes(id) || p.requiredGoalIds.includes(id))
    && p.requiredGoalIds.every(id => goalIds.includes(id))
    && p.preparationIds.every(id => p.requiredGoalIds.includes(id))
    && (p.preparationIds.length === 0 || ids(p.preparationIds))
    && (!regular.length ? clear(p.assessments) : ids(names(p.assessments)) && ids(names(p.cards)))
    && applications.every(id => p.assessments.some(t => t.id === id))
    && regular.every(id => p.assessments.some(t => !applications.includes(t.id) && t.demonstratedGoalIds?.includes(id)))
    && p.assessments.every(task => {
      const covered = preparation(p.goals, task.requires)
      if (applications.includes(task.id)) {
        // An application uses an already assessed skill. It must have a learning place
        // and pass the same rubric and omission checks as each ordinary task.
        return releasedRubric(task) && clear(task.demonstratedGoalIds) && clear(task.examData.coveredGoalIds)
          && regular.some(id => covered?.has(id)) && p.placements.some(row =>
            'own' in row && Array.isArray(row.own) && row.own.includes(task.id))
      }
      return released(task) && task.demonstratedGoalIds.every(id => regular.includes(id) && covered?.has(id))
    })
    && p.cards.every(card => text(card.front) && text(card.back)
      && ids(card.originGoalIds) && card.originGoalIds.every(id => p.requiredGoalIds.includes(id)))
}

function scoringConfirmed(tasks: TaskRow[], probes: ScoringProbe[] = []): boolean {
  return probes.length === tasks.length && tasks.every(task => {
    const probe = single(probes, p => p.taskId === task.id)
    const { passingPoints, maxPoints } = task.examData.scoring
    return probe && probe.validAlternative === maxPoints && probe.minorSlip === task.minorSlipCredit
      && same(task.performanceIds, probe.omissions.map(o => o.performanceId))
      && probe.omissions.every(o => Number.isFinite(o.pointsOtherwiseFull)
        && o.pointsOtherwiseFull >= 0 && o.pointsOtherwiseFull < passingPoints)
  })
}

function reviewMatches(review: Review, landscapeId: string, availableKeys: string[], revision: string, tasks: TaskRow[]): boolean {
  const r = review.row
  if (r.criterion === 'chat' && (!Array.isArray(r.chatRuns)
    || ![true, false].every(mode => r.chatRuns?.some(run => run.autoPilot === mode))
    || !r.chatRuns.every(run => typeof run.autoPilot === 'boolean' && typeof run.automated === 'boolean'
      && run.chatOnly === true && text(run.trace) && Array.isArray(run.steps)
      && chatSteps.every(step => run.steps.includes(step))))) return false
  if ((r.criterion === 'assessment' || r.criterion === 'transfer')
      && !scoringConfirmed(tasks, r.scoringProbes)) return false
  return r.landscapeId === landscapeId && text(review.reference) && review.revision === reviewRevision(review)
    && r.inputRevision === revision && r.outcome === 'passed' && clear(r.blockers) && text(r.finding)
    && text(r.author) && text(r.reviewer) && r.author.trim().toLowerCase() !== r.reviewer.trim().toLowerCase()
    && (r.criterion === 'transfer' ? clear(r.projectionKeys)
      : ids(r.projectionKeys) && r.projectionKeys.every(key => availableKeys.includes(key)))
}

function assessedTransfer(path: PathInput, units: UnitInput[]): boolean {
  const steps = units.filter(unit => path.unitIds.includes(unit.id))
  const taught = new Set(steps.flatMap(unit => unit.goalIds))
  // A transfer must be new to the learner, even if a different rubric is supplied for the same ID.
  return clear(path.blockers) && released(path.finalTask)
    && !steps.some(unit => unit.projections.some(p => p.assessments.some(t => t.id === path.finalTask.id)))
    && path.finalTask.requires.every(id => taught.has(id))
    && path.finalTask.demonstratedGoalIds.every(id => taught.has(id))
    && populated(path.comparison)
    && path.comparison.every(c => c.sat === true && c.jurisdiction !== 'DE' && jurisdictions.has(c.jurisdiction)
      && Number.isInteger(c.year) && c.year > 0
      && [c.paper, c.level, c.choice, c.materials, c.aids, c.time, c.marking, c.decision].every(text))
}

export function evaluateLearningFlowQuality(input: LearningFlowInput): LearningFlowQuality {
  const { landscapeId, expected, actual, reviews } = input
  const unitIds = names(expected.units)
  const pathIds = names(expected.paths)
  const offered = new Set(expected.units.flatMap(u => u.projections.map(p => p.jurisdiction)))
  const projectionsComplete = expected.unitsComplete === true && ids(unitIds)
    && ids(expected.units.flatMap(u => u.goalIds))
    && [...jurisdictions].every(j => offered.has(j)) && expected.units.every(unitInventory)
  const pathsComplete = expected.pathsComplete === true && ids(pathIds) && expected.paths.every(path =>
    text(path.label) && ids(path.unitIds) && path.unitIds.every(id => unitIds.includes(id)))
  let matched = text(landscapeId) && same(unitIds, names(actual.units)) && same(pathIds, names(actual.paths))
  const used = new Set<Review>()
  const units = expected.units.map(plan => {
    const unit = single(actual.units, u => u.id === plan.id)
    const blockers = new Set<string>()
    const declared = unit && text(landscapeId) && text(plan.id) && unitIds.filter(id => id === plan.id).length === 1
      && same(plan.goalIds, unit.goalIds)
    if (!unitInventory(plan) || !declared || !same(keys(plan.projections), keys(unit.projections))) {
      blockers.add('unit-inventory')
      matched = false
    }
    if (unit && !unit.goalIds.every(id => unit.projections.some(p =>
      p.requiredGoalIds.includes(id) && !p.preparationIds.includes(id)))) blockers.add('no-regular-offer')
    const projections = plan.projections.map(scope => {
      const { key, jurisdiction } = scope
      const p = unit && single(unit.projections, entry => entry.key === key)
      let accepted = false
      if (!declared || !p || !jurisdictions.has(jurisdiction) || p.jurisdiction !== jurisdiction
          || !single(plan.projections, entry => entry.key === key) || !same(scope.requiredGoalIds, p.requiredGoalIds)
          || !scope.requiredGoalIds.every(id => plan.goalIds.includes(id))
          || (scope.applicationTaskIds === undefined ? p.applicationTaskIds !== undefined
            : !same(scope.applicationTaskIds, p.applicationTaskIds ?? []))) {
        blockers.add(key + ':inventory')
        matched = false
      } else if (scope.blockIds) {
        // Each block has its own closing task, independent readings and both walks in chat.
        accepted = text(unit.promise) && clear(p.blockers) && ids(scope.blockIds)
          && scope.blockIds.every(id => input.awardedBlockIds?.includes(id))
        if (!accepted) blockers.add(key + ':building-blocks')
      } else if (!text(unit.promise) || !usable(unit, p)) {
        blockers.add(key + ':inputs')
      } else {
        const revision = projectionRevision(landscapeId, unit, p)
        accepted = true
        for (const criterion of criteria) {
          const proof = single(reviews, r => r?.row?.id === plan.id && r.row.criterion === criterion
            && Array.isArray(r.row.projectionKeys) && r.row.projectionKeys.includes(key))
          if (!proof || !reviewMatches(proof, landscapeId, keys(plan.projections), revision, p.assessments)) {
            blockers.add(key + ':' + criterion)
            accepted = false
          } else used.add(proof)
        }
      }
      return { key, jurisdiction, accepted }
    })
    return { id: plan.id, projections, blockers: [...blockers], accepted: blockers.size === 0 }
  })
  const paths = expected.paths.map(plan => {
    const path = single(actual.paths, p => p.id === plan.id)
    const blockers: string[] = []
    const proof = single(reviews, r => r?.row?.id === plan.id && r.row.criterion === 'transfer')
    if (!path || !text(plan.id) || !text(plan.label) || !single(expected.paths, p => p.id === plan.id) || !ids(plan.unitIds)
        || path.label !== plan.label || JSON.stringify(path.unitIds) !== JSON.stringify(plan.unitIds)) {
      blockers.push('path-inventory')
      matched = false
    } else if (!plan.unitIds.every(id => single(units, u => u.id === id)?.accepted)) {
      blockers.push('units')
    } else if (!assessedTransfer(path, actual.units) || !proof
        || !reviewMatches(proof, landscapeId, [], pathRevision(landscapeId, path, actual.units), [path.finalTask])) {
      blockers.push('transfer')
    } else used.add(proof)
    return { id: plan.id, label: plan.label, unitIds: plan.unitIds, accepted: !blockers.length, blockers }
  })
  const inventoryComplete = projectionsComplete && pathsComplete && matched
  const eligible = inventoryComplete && input.m7 === true && used.size === reviews.length
    && units.every(u => u.accepted) && paths.every(p => p.accepted)
  return { schemaVersion: 1, inventoryComplete, projectionsComplete, pathsComplete, units, paths, eligible }
}
