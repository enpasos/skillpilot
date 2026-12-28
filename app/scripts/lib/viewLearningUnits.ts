// SPDX-License-Identifier: Apache-2.0
/**
 * Learning units of source views for the static checks. Since 3 December 2026 every structure node of a
 * view that holds a regular target is a learning unit, in every view format. The view is projected as
 * the Cockpit projects it, its sections become the course model of the unit validator
 * (`viewUnitsAsCourse`), and the unchanged validator runs per view, per merged pair of course profiles
 * and per stored extension selection. R4 counts the view's targets.
 *
 * Every finding has a level: 1 structure (a target under two units, a malformed declaration, a false
 * coverage statement) is an error; 2 blunders and 3 course level are measured and reported
 * (`viewUnitReportFindings`), never a reason to refuse a view.
 *
 * Since the rule of 3 December 2026 that a task belongs to the unit of what it examines
 * (`src/utils/taskUnitPlacement.ts`), the units are read on the learner's tree: each view after its extension
 * choice and each merged pair of course profiles after the merge go through the rule. Level 1 and rule 4 across a
 * family stay on the authored view; levels 2 and 3 of a configuration are read after the rule.
 *
 * Since the same day a Gymnasium subject delivered without a view has units too: its catalog clusters
 * (`src/utils/catalogUnitsByRule.ts`). Each subject catalog is one more configuration, `catalog:<subject>`, read
 * like a view: the whole catalog, one place for every goal and cluster, the clusters as sections, then the task rule.
 * An atom that no root of the catalog reaches has no unit; each is a level 2 finding of its configuration
 * (`noCatalogRoot`, code `CU-NO-ROOT`).
 */
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isOrientationGoal, type UiGoal } from '../../src/goalTypes'
import { prepareLandscapeEntries, type LandscapeEntry } from '../../src/hooks/useLandscapes'
import type { SkillLandscape } from '../../src/landscapeTypes'
import nationalCourseTargets from '../../../backend/src/main/resources/curriculum-compatibility/national-course-targets.json'
import { normalizeCompositionView, type CompositionStructureNode } from '../../src/utils/authoring/compositionViewAuthoring'
import type { MapPracticeMaterial } from '../../src/components/learningUnitMap/types'
import {
  EXTENSION_SELECTIONS, selectCompositionViewExtensions,
} from '../../src/utils/authoring/compositionViewLearningUnits'
import { catalogUnitsApply, placeCatalogUnitsByRule, projectCatalogUnits, type CatalogUnitsResult } from '../../src/utils/catalogUnitsByRule'
import { applyCompositionViewProjection } from '../../src/utils/compositionViewRuntime'
import {
  compareViewUnitFamily, mergeViewUnitProjections, projectViewLearningUnits, viewUnitsAsCourse,
  type ViewUnitFamilyMember, type ViewUnitFinding, type ViewUnitFindingLevel, type ViewUnitProjection,
} from '../../src/utils/compositionViewUnits'
import { courseOfTaskRule, goalInCourse, tasksOutsideCourse, type CourseProfile } from '../../src/utils/courseTaskScope'
import { goalMatchesFilters } from '../../src/utils/goalFilters'
import { normalizeLearnerProjectedEntries } from '../../src/utils/learnerTreeProjection'
import {
  annotateTaskUnitPlacement, atomicGoalKind, materialBindsUnit, placeTasksInLearnerTree, placeTasksInViewUnits,
  type TaskUnitGraph, type TaskUnitTreeOptions,
} from '../../src/utils/taskUnitPlacement'
import { buildDirectChildrenMap } from '../../src/utils/treeProjectionRuntime'
import { isUnitMaterialSource } from '../../src/utils/unitLearningMaterial'
import { validateLearningUnits, type UnitFinding, type UnitGraph, type UnitValidationResult } from './learningUnitContracts'
import { readUnitMapMaterials } from './unitLearningMaterialCatalog'

type SourceView = Record<string, unknown> & { viewId?: unknown; landscapeId?: unknown; scope?: unknown; viewFormatVersion?: unknown }

/** Units above this many own ordinary goals are a level 2 finding (the size of a unit of the linear algebra course). */
export const UNIT_SIZE = 8

let repositoryMaterials: readonly MapPracticeMaterial[] | undefined
/** The learning materials of the repository (`curricula/unit-learning-materials.json`), read once: the default bindings. */
export function repositoryUnitMaterials(): readonly MapPracticeMaterial[] {
  repositoryMaterials ??= readUnitMapMaterials(resolve(dirname(fileURLToPath(import.meta.url)), '../../../curricula'))
  return repositoryMaterials
}

export interface SourceViewProjectionOptions {
  /** Whether a goal is an orientation goal; default: the goal's own fields. */
  isOrientation?: (goal: UiGoal) => boolean
  /**
   * Learning materials that bind a section's opening; their units take no moved task (the rule that a task belongs to
   * the unit of what it examines passes over them). Default: the repository's (`repositoryUnitMaterials`), so that no
   * entry point reads the rule without them; `[]` reads a view without bindings.
   */
  materials?: readonly MapPracticeMaterial[]
  /**
   * Whether the units are read on the learner's tree, after the rule that a task belongs to the unit of what it
   * examines (default); `false` reads the authored view, as the gates of the views do.
   */
  taskPlacement?: boolean
  /** The canonical graph whose goal kinds and requires the rule reads; default: the landscape's own goals. */
  graph?: UnitGraph
  /**
   * The learner's stored course of the subject (`GK` or `LK`), as the backend reads it: it filters the targets and decides
   * the course rule for tasks also where the view names no course. Default: the view's own course profile.
   */
  courseProfile?: string
}

/** A view's units on the authored view and on the learner's tree (after the rule). */
export interface SourceViewUnitProjections {
  authored: ViewUnitProjection
  learner: ViewUnitProjection
}

/**
 * The goal facts of the rule from the canonical graph, for the goals of one landscape: their kind and the atomic goals
 * they require directly, by goal ID (a foreign atom by its own ID, as `catalogRequiredAtoms` reads it in the Cockpit).
 */
export function taskUnitGraphFacts(graph: UnitGraph, landscapeId: string): Pick<TaskUnitGraph, 'kindOf' | 'requiredAtomsOf'> {
  const prefix = `${landscapeId}:`
  return {
    kindOf: goalId => graph.has(prefix + goalId) ? graph.kind(prefix + goalId) : 'ordinary',
    requiredAtomsOf: goalId => graph.has(prefix + goalId)
      ? graph.directAtomicRequires(prefix + goalId).map(key => key.slice(key.indexOf(':') + 1)) : [],
  }
}

/** A learner with both course profiles merges a GK and an LK view of equal scope; a stored `GK+LK` view is no partner. */
const MERGED_PROFILES = new Set(['GK', 'LK'])
const scopeOf = (view: SourceView): Record<string, string> =>
  view.scope && typeof view.scope === 'object' ? view.scope as Record<string, string> : {}

/** Match NationalCourseTargets after extension selection. An older course tag on a reviewed
 * teaching goal can exclude its own block's closing exam. Restore that exam alone, after
 * the ordinary task rule has finished, so no other task inherits the exception. */
function admitNationalClosingTasks(canonical: SkillLandscape, view: SourceView, course: CourseProfile | undefined,
  entries: readonly LandscapeEntry[], isTarget: (goal: UiGoal) => boolean, outside: Set<string>) {
  const scope = scopeOf(view)
  const { stage } = scope
  if (!course || !outside.size || canonical.landscapeId !== view.landscapeId || scope.schoolForm !== 'Gymnasium'
    || Object.hasOwn(scope, 'jurisdiction') || scope.courseProfile !== course || (stage !== 'SekII' && stage !== 'CrossStage')) return
  const review = nationalCourseTargets.find(row => row.landscapeId === view.landscapeId
    && row.courseProfile === course && row.views[stage] === view.viewId)
  if (!review) return
  const blockByGoal: Record<string, string | undefined> = review.blockByGoal
  const blocks = new Set(Object.values(blockByGoal))
  const projected = new Map(entries.flatMap(entry => entry.goals.map(goal => [goal.id, goal] as const)))
  // The UI infers nodeKind from examData on older tasks. Only an explicit exam qualifies.
  const catalog = new Map(canonical.goals.map(goal => [goal.id, goal]))
  const structures: CompositionStructureNode[] = []
  const placed = new Set<string>()
  const pending = [...normalizeCompositionView(view).rootNodes]
  while (pending.length) {
    const node = pending.pop()!
    if (node.kind === 'structure') {
      structures.push(node)
      pending.push(...node.children)
    } else if (node.kind === 'goalEntry' && (node.projectionRole === undefined || node.projectionRole === 'target')) placed.add(node.goalId)
  }
  const checkBlock = (block: CompositionStructureNode) => {
    const seen = new Set<string>()
    const regular: string[] = []
    for (const child of block.children) {
      if (child.kind !== 'goalEntry' || seen.has(child.goalId)) return
      seen.add(child.goalId)
      if (child.projectionRole === 'prerequisiteOnly') continue
      if (child.projectionRole !== undefined && child.projectionRole !== 'target') return
      const goal = projected.get(child.goalId)
      if (!goal || !isTarget(goal)) return
      regular.push(child.goalId)
    }
    const exam = catalog.get(regular.pop() ?? '')
    if (!exam || !outside.has(exam.id) || exam.nodeKind !== 'exam' || exam.type === 'cluster' || exam.contains.length
      || exam.examData?.reviewStatus !== 'released' || !goalInCourse(exam, course)) return
    const taught = new Set(regular)
    // The exam may also build on a goal of another block that carries the tag of the course and that the course teaches.
    const ownCourse = (id: string) => {
      const goal = catalog.get(id)
      return !!goal && goal.type !== 'cluster' && !goal.contains.length && atomicGoalKind(goal) === 'ordinary' && goalInCourse(goal, course) && placed.has(id)
    }
    const covered = exam.examData.coveredGoalIds
    if (!covered || covered.length !== taught.size || new Set(covered).size !== taught.size
      || !covered.every(id => taught.has(id)) || !exam.requires.length || new Set(exam.requires).size !== exam.requires.length
      || !exam.requires.every(id => taught.has(id) || ownCourse(id))) return
    const admitted = new Set<string>()
    for (const id of taught) {
      const goal = catalog.get(id)
      if (!goal || goal.type === 'cluster' || goal.contains.length || atomicGoalKind(goal) !== 'ordinary') return
      if (goalInCourse(goal, course)) continue
      if (blockByGoal[id] !== block.id || goal.release?.courseLevel != null) return
      admitted.add(id)
    }
    if (exam.requires.some(id => admitted.has(id))) outside.delete(exam.id)
  }
  for (const block of structures) if (blocks.has(block.id)) checkBlock(block)
}

/**
 * The order in which a GK and an LK view merge, as the backend merges them for a learner who takes both: the
 * Leistungskurs first, then by view ID. The backend ranks the matching views of a combined course-profile request by
 * `CompositionViewService.matchCourseProfileScope` (LK 0, GK 1, then the view ID) and merges them in that order through
 * `CourseProfileCompositionViewMerger`, where a section placed under two parents keeps the parent of the first view.
 */
export function inProfileMergeOrder<T extends SourceView>(views: readonly T[]): T[] {
  const rank = (view: T) => scopeOf(view).courseProfile === 'LK' ? 0 : 1
  const id = (view: T) => String(view.viewId ?? '')
  return [...views].sort((a, b) => rank(a) - rank(b) || (id(a) < id(b) ? -1 : id(a) > id(b) ? 1 : 0))
}

/**
 * The units of one source view as the Cockpit projects it, after the given extension choice: on the learner's tree,
 * after the rule that a task belongs to the unit of what it examines, unless `taskPlacement` is `false`.
 */
export function projectSourceViewUnits(canonical: SkillLandscape, view: SourceView,
  options: SourceViewProjectionOptions | ((goal: UiGoal) => boolean) = {}): ViewUnitProjection {
  const resolved = typeof options === 'function' ? { isOrientation: options } : options
  return resolved.taskPlacement === false ? projectSourceViewUnitsBoth(canonical, view, resolved, false).authored
    : projectSourceViewUnitsBoth(canonical, view, resolved).learner
}

/**
 * Both readings of one source view: the authored view and the learner's tree after the rule. The learner's units keep
 * the level 1 findings of the authored view (the rule never hides a structure error); their levels 2 and 3 are read
 * after the rule. Without task placement the learner's reading is the authored tree with the course rule for tasks only.
 */
export function projectSourceViewUnitsBoth(canonical: SkillLandscape, view: SourceView,
  options: Omit<SourceViewProjectionOptions, 'taskPlacement'> = {}, taskPlacement = true): SourceViewUnitProjections {
  const { isOrientation = isOrientationGoal, graph } = options
  const materials = options.materials ?? repositoryUnitMaterials()
  const prepared = prepareLandscapeEntries([structuredClone(canonical)])
  const canonicalGoals = prepared.flatMap(entry => entry.goals)
  const entries = normalizeLearnerProjectedEntries(applyCompositionViewProjection(prepared, view))
  const viewId = String(view.viewId ?? '')
  const coverage = view.learningUnitCoverage === 'partial' || view.learningUnitCoverage === 'complete' ? view.learningUnitCoverage : undefined
  const scope = scopeOf(view)
  const course = options.courseProfile ?? scope.courseProfile
  const filters = [course, scope.jurisdiction, scope.durationModel].filter((value): value is string => !!value)
  const isTarget = (goal: UiGoal) => goalMatchesFilters(goal, filters)
  // The course rule for tasks (5 December 2026, `src/utils/courseTaskScope.ts`): in the learner's reading a task that the
  // learner's one course does not offer is no target, as the backend does not offer it; the authored reading keeps it.
  const taskCourse = courseOfTaskRule(canonical, course, scope.jurisdiction)
  const outsideCourse = tasksOutsideCourse(canonicalGoals, taskCourse)
  admitNationalClosingTasks(canonical, view, taskCourse, entries, isTarget, outsideCourse)
  const isLearnerTarget = (goal: UiGoal) => isTarget(goal) && !outsideCourse.has(goal.id)
  const project = (projected: typeof entries, targetTest = isTarget) => {
    const goals = new Map(projected.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
    const children = buildDirectChildrenMap(goals)
    // The roots of the projected tree: the root goals and every other goal the view places at its top level.
    const placedBelow = new Set([...children.values()].flat())
    const roots = [...goals.values()].filter(goal => goal.landscapeId === view.landscapeId && ((goal.tags ?? []).includes('root')
      || (!placedBelow.has(goal.id) && goal.extendedData?.compositionViewId === view.viewId))).map(goal => goal.id)
    // A single root structure that the runtime unwraps into the canonical root or a stage goal: the runtime marks that goal
    // itself (`compositionAnchorNodeId` with the node's authored facts), and the projection reads the mark.
    return projectViewLearningUnits({ goals, childrenOf: id => children.get(id) ?? [], roots, isOrientation, viewId,
      ...(coverage ? { coverage } : {}), isTarget: targetTest,
      materialOpening: goal => materials.find(material => isUnitMaterialSource(material, goal))?.unit.orientationGoalId })
  }
  const authored = project(entries)
  const unplaced = () => outsideCourse.size ? project(entries, isLearnerTarget) : authored
  if (!taskPlacement) return { authored, learner: unplaced() }
  const treeOptions: TaskUnitTreeOptions = { canonicalGoals, isTarget: isLearnerTarget, isOrientation, materials,
    ...(graph ? taskUnitGraphFacts(graph, String(view.landscapeId ?? '')) : {}) }
  const placed = placeTasksInLearnerTree(entries, treeOptions)
  const placement = placed.placements.get(viewId)
  if (!placement) return { authored, learner: unplaced() }
  const learner = project(placed.entries, isLearnerTarget)
  return { authored, learner: annotateTaskUnitPlacement({ ...learner,
    findings: [...authored.findings.filter(finding => finding.level === 1), ...learner.findings.filter(finding => finding.level > 1)] }, placement) }
}

/** A Gymnasium subject catalog, read as delivered without a view (the configuration `catalog:<subject>`). */
export interface SourceCatalogWithoutView {
  /** The subject: the folder of its views under the views root, else the catalog's title in lower case. */
  subject: string
  landscape: SkillLandscape
}

/** The units by rule of a catalog delivered without a view, before and after the task rule, with what rule 2 did. */
export interface CatalogUnitProjections extends SourceViewUnitProjections {
  rule: CatalogUnitsResult
}

/**
 * The units of a Gymnasium subject delivered without a view, as the Cockpit projects them (`useAppCore`): the catalog,
 * the Cockpit's phase filter, one place for every goal and cluster with the clusters marked as sections (rules 1 and 2
 * of `src/utils/catalogUnitsByRule.ts`), then the task rule (rule 3). The whole catalog is read: it is the superset of
 * the trees the backend delivers after the course filter and the Land's coverage. `authored` is the one-place tree
 * before the task rule. Undefined where the rule does not apply (no Gymnasium subject, or units of its own).
 */
export function projectCatalogUnitsWithoutView(canonical: SkillLandscape,
  options: Omit<SourceViewProjectionOptions, 'taskPlacement'> = {}): CatalogUnitProjections | undefined {
  const { isOrientation = isOrientationGoal, graph } = options
  const materials = options.materials ?? repositoryUnitMaterials()
  const prepared = prepareLandscapeEntries([structuredClone(canonical)])
  const canonicalGoals = prepared.flatMap(entry => entry.goals)
  // As the Cockpit reads it: legacy phase hints never prune a catalog delivered without a view.
  const { entries, catalogs } = placeCatalogUnitsByRule(normalizeLearnerProjectedEntries(prepared, entry => catalogUnitsApply(entry.meta)))
  const rule = catalogs.get(canonical.landscapeId)
  if (!rule) return undefined
  const project = (projected: typeof entries) =>
    projectCatalogUnits(new Map(projected.flatMap(entry => entry.goals).map(goal => [goal.id, goal])), canonical.landscapeId, { isOrientation })
  const authored = project(entries)
  const placed = placeTasksInLearnerTree(entries, { canonicalGoals, isOrientation, materials,
    ...(graph ? taskUnitGraphFacts(graph, canonical.landscapeId) : {}) })
  const placement = placed.placements.get(rule.viewId)
  if (!placement) return { authored, learner: authored, rule }
  const learner = project(placed.entries)
  return { authored, rule, learner: annotateTaskUnitPlacement({ ...learner,
    findings: [...authored.findings.filter(finding => finding.level === 1), ...learner.findings.filter(finding => finding.level > 1)] }, placement) }
}

/**
 * The atoms of a catalog that no root reaches through `contains` (review finding F7 of 3 December 2026). Delivered, such an
 * atom has no unit: the Personal Curriculum projection shows it among its foundations, a presentation folder that gives no
 * ownership, and the backend gives it no owner. The validator reports each as a level 2 finding (`noCatalogRoot`,
 * `CU-NO-ROOT`).
 */
export function catalogAtomsNoRootReaches(landscape: SkillLandscape): string[] {
  const byId = new Map(landscape.goals.map(goal => [goal.id, goal]))
  const reached = new Set<string>()
  const pending = landscape.goals.filter(goal => (goal.tags ?? []).includes('root')).map(goal => goal.id)
  while (pending.length) {
    const id = pending.pop()!
    if (reached.has(id)) continue
    reached.add(id)
    pending.push(...(byId.get(id)?.contains ?? []))
  }
  return landscape.goals.filter(goal => !goal.contains?.length && goal.type !== 'cluster' && !reached.has(goal.id)).map(goal => goal.id)
}

/** The configuration of one subject delivered without a view. */
export interface CatalogUnitConfiguration {
  label: string
  subject: string
  landscapeId: string
  viewId: string
  rule: CatalogUnitsResult
}

/** One validated configuration: a view (or merged pair) under one extension choice. */
export interface ViewUnitConfiguration {
  label: string
  viewIds: string[]
  selections: string[]
  projection: ViewUnitProjection
}

export type ViewUnitReportRule = ViewUnitFinding['rule'] | 'boardOrder' | 'noTask' | 'aboveEightGoals' | 'taskOutsideUnits' | 'R1' | 'R3'
  | 'unitValidator' | 'noCatalogRoot'

/** One finding of the report, with its level. */
export interface ViewUnitReportFinding {
  level: ViewUnitFindingLevel
  rule: ViewUnitReportRule
  /** The unit validator's code or the view rule's `CPV` code, where one names it. */
  code?: string
  /** The configuration (view or merged pair and stored choice); a family finding names its view. */
  configuration?: string
  viewId: string
  unitId?: string
  goalId?: string
  merged?: true
  message: string
}

export interface ViewUnitCheck {
  configurations: ViewUnitConfiguration[]
  /** The view rules per configuration and rule 4 across each family, each with its level. */
  viewFindings: ViewUnitFinding[]
  /** The unchanged unit validator per configuration. */
  unitFindings: Array<UnitFinding & { configuration: string }>
  results: Map<string, UnitValidationResult>
  /** Every finding with its level: the report of levels 2 and 3, and level 1 (the errors). */
  report: ViewUnitReportFinding[]
  /** The subjects read as delivered without a view (their configurations are among `configurations`). */
  catalogs: CatalogUnitConfiguration[]
}

/** The level of a finding of the unchanged unit validator on a view's units. */
export function unitFindingLevel(code: string): { level: ViewUnitFindingLevel; rule: ViewUnitReportRule } {
  if (code === 'LU-E2' || code === 'LU-E3' || code === 'LU-ORDER') return { level: 2, rule: 'boardOrder' }
  if (code === 'LU-R1') return { level: 3, rule: 'R1' }
  if (code === 'LU-R3') return { level: 3, rule: 'R3' }
  if (code === 'LU-R4-MULTIPLE') return { level: 1, rule: 'onePlace' }
  // Anything else on a projected view (a graph or hierarchy defect) is no measured level: it stays an error.
  return { level: 1, rule: 'unitValidator' }
}

/**
 * The measured level 2 findings of one configuration that need the goal kinds: a unit without any task in its
 * total scope, a unit above eight own ordinary goals, a task outside every unit, and a task in a unit without an
 * ordinary goal in its total scope. On the learner's tree (after the rule, `projection.taskPlacement`) the last is
 * only a task that stays without an examined goal or without a common section: a task that closes the unit above
 * or moved into its unit is in place.
 */
function unitShapeFindings(label: string, projection: ViewUnitProjection, graph: UnitGraph): ViewUnitReportFinding[] {
  const kind = (goalId: string) => {
    const key = `${projection.landscapeId}:${goalId}`
    return graph.has(key) ? graph.kind(key) : 'ordinary'
  }
  const byId = new Map(projection.units.map(unit => [unit.id, unit]))
  // The goals of a unit's total scope, its own and those of the units below it. A reader never trusts that a merged
  // or authored structure is a tree: the walk visits each unit once.
  const scopeOf = (id: string): string[] => {
    const goals: string[] = [], seen = new Set<string>(), pending = [id]
    while (pending.length) {
      const unit = byId.get(pending.pop()!)
      if (!unit || seen.has(unit.id)) continue
      seen.add(unit.id)
      goals.push(...unit.ownGoalIds)
      pending.push(...unit.childUnitIds)
    }
    return goals
  }
  const findings: ViewUnitReportFinding[] = []
  const placement = projection.taskPlacement
  const at = (rule: ViewUnitReportRule, unitId: string | undefined, message: string, goalId?: string): ViewUnitReportFinding =>
    ({ level: 2, rule, configuration: label, viewId: projection.viewId, ...(unitId ? { unitId } : {}), ...(goalId ? { goalId } : {}), message })
  for (const unit of projection.units) {
    const kinds = scopeOf(unit.id).map(kind)
    if (!kinds.includes('assessment')) findings.push(at('noTask', unit.id, `Unit ${unit.id} holds no task`))
    const ordinary = unit.ownGoalIds.filter(goalId => kind(goalId) === 'ordinary').length
    if (ordinary > UNIT_SIZE) findings.push(at('aboveEightGoals', unit.id, `Unit ${unit.id} owns ${ordinary} ordinary goals (more than ${UNIT_SIZE})`))
    if (placement) {
      for (const goalId of unit.ownGoalIds.filter(goalId => kind(goalId) === 'assessment')) {
        const rule = placement.tasks.get(goalId)?.rule
        if (rule === 'staysNoExaminedGoal') findings.push(at('taskOutsideUnits', unit.id,
          `Task ${goalId} lies in unit ${unit.id} and examines no ordinary goal of the learner's tree`, goalId))
        else if (rule === 'staysNoCommonUnit') findings.push(at('taskOutsideUnits', unit.id,
          `Task ${goalId} lies in unit ${unit.id} and examines goals under no common section`, goalId))
      }
    } else if (!kinds.includes('ordinary')) for (const goalId of unit.ownGoalIds.filter(goalId => kind(goalId) === 'assessment')) {
      findings.push(at('taskOutsideUnits', unit.id, `Task ${goalId} lies in unit ${unit.id}, which holds no ordinary goal`, goalId))
    }
  }
  for (const goalId of projection.goalIdsOutsideUnits.filter(goalId => kind(goalId) === 'assessment')) {
    findings.push(at('taskOutsideUnits', undefined, `Task ${goalId} lies outside every unit`, goalId))
  }
  return findings
}

/** The view rules of a merged pair, read from its merged units (opening, promise, English label). */
function mergedUnitFindings(projection: ViewUnitProjection): ViewUnitFinding[] {
  return projection.units.flatMap((unit): ViewUnitFinding[] => [
    ...(unit.openingGoalId === undefined && unit.ownGoalIds.length > 0 ? [{ rule: 'opening' as const, level: 3 as const, viewId: projection.viewId,
      unitId: unit.id, message: `Unit ${unit.id} has own goals but no opening (an own orientation goal as its first child)` }] : []),
    ...(!unit.declaration ? [{ rule: 'noPromise' as const, level: 3 as const, viewId: projection.viewId, unitId: unit.id,
      message: `Unit ${unit.id} has no learning promise (no learningUnit object)` }] : []),
    ...(!unit.declaration && !unit.labelEn ? [{ rule: 'noEnglishLabel' as const, level: 3 as const, viewId: projection.viewId, unitId: unit.id,
      message: `Unit ${unit.id} has no English label` }] : []),
  ])
}

/**
 * Every configuration of the views: each view and each merged pair of course profiles, under each stored
 * extension choice that changes the view (absent, `[]`, `"maximum"`).
 */
export function checkViewLearningUnits(views: readonly SourceView[], canonicalByLandscape: ReadonlyMap<string, SkillLandscape>,
  graph: UnitGraph, isOrientation?: (goal: UiGoal) => boolean,
  options: Omit<SourceViewProjectionOptions, 'isOrientation'> & { catalogs?: readonly SourceCatalogWithoutView[] } = {}): ViewUnitCheck {
  const { catalogs: catalogSources = [], ...viewOptions } = options
  const projectionOptions: SourceViewProjectionOptions = { ...viewOptions, ...(isOrientation ? { isOrientation } : {}) }
  const viewFindings: ViewUnitFinding[] = []
  const unitFindings: ViewUnitCheck['unitFindings'] = []
  const report: ViewUnitReportFinding[] = []
  const results = new Map<string, UnitValidationResult>()
  const configurations: ViewUnitConfiguration[] = []
  const projected = views.filter(view => canonicalByLandscape.has(String(view.landscapeId)))
  // Each view under each distinct choice, on the authored view and on the learner's tree (after the rule that a task
  // belongs to the unit of what it examines); a view without extensions is projected once.
  const bySelection = new Map<SourceView, Map<string, SourceViewUnitProjections>>()
  for (const view of projected) {
    const canonical = canonicalByLandscape.get(String(view.landscapeId))!
    const perSelection = new Map<string, SourceViewUnitProjections>()
    const bySource = new Map<SourceView, SourceViewUnitProjections>()
    for (const { key, value } of EXTENSION_SELECTIONS) {
      const selected = selectCompositionViewExtensions(view, value)
      const projections = bySource.get(selected) ?? projectSourceViewUnitsBoth(canonical, selected, { ...projectionOptions, graph })
      bySource.set(selected, projections)
      perSelection.set(key, projections)
    }
    bySelection.set(view, perSelection)
  }
  // Rule 4 on the authored views (every extension included); the format half covers every view of a family.
  const familyMembers: ViewUnitFamilyMember[] = views.map(view => {
    const rest = Object.entries(scopeOf(view)).filter(([key]) => key !== 'courseProfile').sort()
    return { viewId: String(view.viewId), landscapeId: String(view.landscapeId), jurisdiction: scopeOf(view).jurisdiction,
      ...(MERGED_PROFILES.has(scopeOf(view).courseProfile) ? { profileMergeKey: JSON.stringify(rest), courseProfile: scopeOf(view).courseProfile } : {}),
      viewFormatVersion: typeof view.viewFormatVersion === 'string' ? view.viewFormatVersion : undefined,
      ...(bySelection.has(view) ? { projection: bySelection.get(view)!.get('maximum')!.authored } : {}) }
  })
  for (const finding of compareViewUnitFamily(familyMembers)) {
    viewFindings.push(finding)
    report.push({ level: finding.level, rule: finding.rule, viewId: finding.viewId, ...(finding.unitId ? { unitId: finding.unitId } : {}),
      ...(finding.goalId ? { goalId: finding.goalId } : {}), ...(finding.merged ? { merged: true } : {}), message: finding.message })
  }

  const validate = (label: string, viewIds: string[], selections: string[], projection: ViewUnitProjection, ruleFindings: ViewUnitFinding[]) => {
    configurations.push({ label, viewIds, selections, projection })
    for (const finding of ruleFindings) {
      viewFindings.push({ ...finding, message: `${label}: ${finding.message}` })
      report.push({ level: finding.level, rule: finding.rule, configuration: label, viewId: finding.viewId,
        ...(finding.unitId ? { unitId: finding.unitId } : {}), ...(finding.goalId ? { goalId: finding.goalId } : {}),
        ...(finding.merged ? { merged: true as const } : {}), message: finding.message })
    }
    const landscapeId = projection.landscapeId || String(views.find(view => String(view.viewId) === viewIds[0])?.landscapeId ?? '')
    const course = viewUnitsAsCourse({ ...projection, landscapeId })
    const targets = [...projection.units.flatMap(unit => unit.ownGoalIds), ...projection.goalIdsOutsideUnits]
    // A course model projected from a view, never a raw catalog: the old-form list does not apply.
    const result = validateLearningUnits([{ ...course, goals: [] }], graph,
      { atomicGoalIds: new Map([[course.landscapeId, targets]]), viewProjection: true })
    results.set(label, result)
    const boards = new Set<string>()
    for (const finding of result.findings) {
      unitFindings.push({ ...finding, configuration: label })
      // In a merged pair a goal under two units, or a unit left empty, is the two views disagreeing (level 2).
      const level = viewIds.length > 1 && (finding.code === 'LU-R4-MULTIPLE' || finding.code === 'LU-EMPTY-SCOPE')
        ? { level: 2 as const, rule: 'family' as const } : unitFindingLevel(finding.code)
      // A board whose order cannot be built is one finding of its unit, however many goals the validator names.
      if (level.rule === 'boardOrder') {
        if (boards.has(finding.unitId ?? '')) continue
        boards.add(finding.unitId ?? '')
      }
      report.push({ ...level, code: finding.code, configuration: label, viewId: projection.viewId,
        ...(viewIds.length > 1 && level.rule === 'family' ? { merged: true as const } : {}), ...(finding.unitId ? { unitId: finding.unitId } : {}),
        ...(finding.goalId && level.rule !== 'boardOrder' ? { goalId: finding.goalId } : {}), message: finding.message })
    }
    report.push(...unitShapeFindings(label, { ...projection, landscapeId }, graph))
  }
  const signatureOf = (projection: ViewUnitProjection) => JSON.stringify([viewUnitsAsCourse(projection), projection.goalIdsOutsideUnits])
  const materials = projectionOptions.materials ?? repositoryUnitMaterials()
  const mergedTaskFacts = (projection: ViewUnitProjection, landscapeId: string): TaskUnitGraph => ({ ...taskUnitGraphFacts(graph, landscapeId),
    boundUnit: unitId => materialBindsUnit(materials, landscapeId, projection.viewId, unitId) })
  for (const view of projected) {
    // Equal units over an equal scope: a choice that changes the view's targets is validated on its own (R4).
    const distinct = new Map<string, { selections: string[]; projection: ViewUnitProjection }>()
    for (const [key, { learner: projection }] of bySelection.get(view)!) {
      const signature = signatureOf(projection)
      const known = distinct.get(signature)
      if (known) known.selections.push(key)
      else distinct.set(signature, { selections: [key], projection })
    }
    // The view rules of each choice (removing an extension can expose a second opening).
    for (const { selections, projection } of distinct.values()) {
      validate(`${String(view.viewId)}:${selections.join('+')}`, [String(view.viewId)], selections, projection, projection.findings)
    }
    // A view that names no course is also read by learners with a stored course: the backend filters by that course and
    // applies its course rule for tasks. Each such reading that takes a task out is validated on its own.
    if (scopeOf(view).courseProfile) continue
    const canonical = canonicalByLandscape.get(String(view.landscapeId))!
    for (const course of ['GK', 'LK']) {
      if (!courseOfTaskRule(canonical, course, scopeOf(view).jurisdiction)) continue
      const readings = new Map<string, { selections: string[]; projection: ViewUnitProjection }>()
      for (const { key, value } of EXTENSION_SELECTIONS) {
        const { learner: projection } = projectSourceViewUnitsBoth(canonical, selectCompositionViewExtensions(view, value),
          { ...projectionOptions, graph, courseProfile: course })
        const signature = signatureOf(projection)
        if (signature === signatureOf(bySelection.get(view)!.get(key)!.learner)) continue
        const known = readings.get(signature)
        if (known) known.selections.push(key)
        else readings.set(signature, { selections: [key], projection })
      }
      for (const { selections, projection } of readings.values()) {
        validate(`${String(view.viewId)}:${selections.join('+')}:stored ${course}`, [String(view.viewId)], selections, projection,
          projection.findings)
      }
    }
  }
  // Each merged pair of course profiles (equal scope but the profile), per choice. The pair keeps its label in the order
  // of the views; it merges in the backend's order (`inProfileMergeOrder`).
  for (let left = 0; left < projected.length; left++) for (let right = left + 1; right < projected.length; right++) {
    const a = projected[left], b = projected[right]
    const ma = familyMembers.find(member => member.viewId === String(a.viewId))!, mb = familyMembers.find(member => member.viewId === String(b.viewId))!
    if (ma.landscapeId !== mb.landscapeId || ma.jurisdiction !== mb.jurisdiction || !ma.profileMergeKey || ma.profileMergeKey !== mb.profileMergeKey
      || ma.courseProfile === mb.courseProfile) continue
    const distinct = new Map<string, { selections: string[]; projection: ViewUnitProjection }>()
    for (const { key } of EXTENSION_SELECTIONS) {
      const [first, second] = inProfileMergeOrder([a, b])
      const pa = bySelection.get(first)?.get(key)?.authored, pb = bySelection.get(second)?.get(key)?.authored
      if (!pa || !pb) continue
      // The rule reads the merged tree: a task may examine goals of both course profiles.
      const merged = mergeViewUnitProjections([pa, pb])
      const projection = placeTasksInViewUnits(merged, mergedTaskFacts(merged, pa.landscapeId || String(first.landscapeId)))
      const signature = signatureOf(projection)
      const known = distinct.get(signature)
      // The single views' findings are reported with their own configurations; the merge keeps only its own.
      if (known) known.selections.push(key)
      else distinct.set(signature, { selections: [key], projection: { ...projection,
        findings: projection.findings.filter(finding => finding.viewId === projection.viewId) } })
    }
    for (const { selections, projection } of distinct.values()) {
      validate(`${String(a.viewId)}+${String(b.viewId)}:${selections.join('+')}`, [String(a.viewId), String(b.viewId)], selections, projection,
        [...mergedUnitFindings(projection), ...projection.findings])
    }
  }
  // Each Gymnasium subject delivered without a view: its catalog clusters by rule, read like a view.
  const catalogs: CatalogUnitConfiguration[] = []
  for (const { subject, landscape } of catalogSources) {
    const projections = projectCatalogUnitsWithoutView(landscape, { ...projectionOptions, graph })
    if (!projections) continue
    const label = `catalog:${subject}`
    catalogs.push({ label, subject, landscapeId: landscape.landscapeId, viewId: projections.rule.viewId, rule: projections.rule })
    validate(label, [projections.rule.viewId], ['catalog'], projections.learner, projections.learner.findings)
    // An atom no root of the catalog reaches has no unit (level 2): delivered, it waits among the foundations.
    for (const goalId of catalogAtomsNoRootReaches(landscape)) {
      report.push({ level: 2, rule: 'noCatalogRoot', code: 'CU-NO-ROOT', configuration: label, viewId: projections.rule.viewId, goalId,
        message: `Goal ${goalId} lies under no cluster a root of the catalog reaches: delivered, it has no unit` })
    }
  }
  return { configurations, viewFindings, unitFindings, results, report, catalogs }
}
