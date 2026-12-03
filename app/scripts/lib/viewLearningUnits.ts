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
 */
import { isOrientationGoal, type UiGoal } from '../../src/goalTypes'
import { prepareLandscapeEntries } from '../../src/hooks/useLandscapes'
import type { SkillLandscape } from '../../src/landscapeTypes'
import type { MapPracticeMaterial } from '../../src/components/learningUnitMap/types'
import {
  EXTENSION_SELECTIONS, selectCompositionViewExtensions,
} from '../../src/utils/authoring/compositionViewLearningUnits'
import { applyCompositionViewProjection } from '../../src/utils/compositionViewRuntime'
import {
  compareViewUnitFamily, mergeViewUnitProjections, projectViewLearningUnits, viewUnitsAsCourse,
  type ViewUnitFamilyMember, type ViewUnitFinding, type ViewUnitFindingLevel, type ViewUnitProjection,
} from '../../src/utils/compositionViewUnits'
import { goalMatchesFilters } from '../../src/utils/goalFilters'
import { normalizeLearnerProjectedEntries } from '../../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../../src/utils/treeProjectionRuntime'
import { isUnitMaterialSource } from '../../src/utils/unitLearningMaterial'
import { validateLearningUnits, type UnitFinding, type UnitGraph, type UnitValidationResult } from './learningUnitContracts'

type SourceView = Record<string, unknown> & { viewId?: unknown; landscapeId?: unknown; scope?: unknown; viewFormatVersion?: unknown }
type SourceNode = Record<string, unknown> & { kind?: unknown; id?: unknown; goalId?: unknown; labelEn?: unknown; children?: unknown }

/** Units above this many own ordinary goals are a level 2 finding (the size of a unit of the linear algebra course). */
export const UNIT_SIZE = 8

export interface SourceViewProjectionOptions {
  /** Whether a goal is an orientation goal; default: the goal's own fields. */
  isOrientation?: (goal: UiGoal) => boolean
  /** Learning materials that bind a section's opening (`curricula/unit-learning-materials.json`). */
  materials?: readonly MapPracticeMaterial[]
}

/** A learner with both course profiles merges a GK and an LK view of equal scope; a stored `GK+LK` view is no partner. */
const MERGED_PROFILES = new Set(['GK', 'LK'])
const scopeOf = (view: SourceView): Record<string, string> =>
  view.scope && typeof view.scope === 'object' ? view.scope as Record<string, string> : {}
const nodesOf = (value: unknown): SourceNode[] => Array.isArray(value) ? value.filter((node): node is SourceNode =>
  !!node && typeof node === 'object' && !Array.isArray(node)) : []

/** The units of one source view as the Cockpit projects it, after the given extension choice. */
export function projectSourceViewUnits(canonical: SkillLandscape, view: SourceView,
  options: SourceViewProjectionOptions | ((goal: UiGoal) => boolean) = {}): ViewUnitProjection {
  const { isOrientation = isOrientationGoal, materials = [] } = typeof options === 'function' ? { isOrientation: options } : options
  const entries = normalizeLearnerProjectedEntries(applyCompositionViewProjection(prepareLandscapeEntries([structuredClone(canonical)]), view))
  const goals = new Map(entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const children = buildDirectChildrenMap(goals)
  const viewId = String(view.viewId ?? '')
  // The roots of the projected tree: the root goals and every other goal the view places at its top level.
  const placedBelow = new Set([...children.values()].flat())
  const roots = [...goals.values()].filter(goal => goal.landscapeId === view.landscapeId && ((goal.tags ?? []).includes('root')
    || (!placedBelow.has(goal.id) && goal.extendedData?.compositionViewId === view.viewId))).map(goal => goal.id)
  const coverage = view.learningUnitCoverage === 'partial' || view.learningUnitCoverage === 'complete' ? view.learningUnitCoverage : undefined
  // A single root structure may be unwrapped into the canonical root or a stage goal: that goal stands for the section.
  const anchors = new Map<string, { nodeId: string; labelEn?: string }>()
  const rootNodes = nodesOf(view.rootNodes)
  const root = rootNodes.length === 1 && rootNodes[0].kind === 'structure' ? rootNodes[0] : undefined
  if (root && !goals.has(`composition:${viewId}:structure:${String(root.id)}`)) {
    const parents = new Map<string, string>()
    for (const [parent, ids] of children) for (const id of ids) if (!parents.has(id)) parents.set(id, parent)
    const firstSection = nodesOf(root.children).find(node => node.kind === 'structure')
    const anchor = firstSection ? parents.get(`composition:${viewId}:structure:${String(firstSection.id)}`)
      : roots.length === 1 ? roots[0] : undefined
    if (anchor) anchors.set(anchor, { nodeId: String(root.id), ...(typeof root.labelEn === 'string' ? { labelEn: root.labelEn } : {}) })
  }
  const scope = scopeOf(view)
  const filters = [scope.courseProfile, scope.jurisdiction, scope.durationModel].filter((value): value is string => !!value)
  return projectViewLearningUnits({ goals, childrenOf: id => children.get(id) ?? [], roots, isOrientation, viewId,
    ...(coverage ? { coverage } : {}), anchors, isTarget: goal => goalMatchesFilters(goal, filters),
    materialOpening: goal => materials.find(material => isUnitMaterialSource(material, goal))?.unit.orientationGoalId })
}

/** One validated configuration: a view (or merged pair) under one extension choice. */
export interface ViewUnitConfiguration {
  label: string
  viewIds: string[]
  selections: string[]
  projection: ViewUnitProjection
}

export type ViewUnitReportRule = ViewUnitFinding['rule'] | 'boardOrder' | 'noTask' | 'aboveEightGoals' | 'taskOutsideUnits' | 'R1' | 'R3'
  | 'unitValidator'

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
 * total scope, a unit above eight own ordinary goals, a task whose unit holds no ordinary goal in its total
 * scope or that lies outside every unit.
 */
function unitShapeFindings(label: string, projection: ViewUnitProjection, graph: UnitGraph): ViewUnitReportFinding[] {
  const kind = (goalId: string) => {
    const key = `${projection.landscapeId}:${goalId}`
    return graph.has(key) ? graph.kind(key) : 'ordinary'
  }
  const byId = new Map(projection.units.map(unit => [unit.id, unit]))
  const scope = new Map<string, string[]>()
  const scopeOf = (id: string): string[] => {
    const known = scope.get(id)
    if (known) return known
    const unit = byId.get(id)!
    const value = [...unit.ownGoalIds, ...unit.childUnitIds.flatMap(scopeOf)]
    scope.set(id, value)
    return value
  }
  const findings: ViewUnitReportFinding[] = []
  const at = (rule: ViewUnitReportRule, unitId: string | undefined, message: string, goalId?: string): ViewUnitReportFinding =>
    ({ level: 2, rule, configuration: label, viewId: projection.viewId, ...(unitId ? { unitId } : {}), ...(goalId ? { goalId } : {}), message })
  for (const unit of projection.units) {
    const kinds = scopeOf(unit.id).map(kind)
    if (!kinds.includes('assessment')) findings.push(at('noTask', unit.id, `Unit ${unit.id} holds no task`))
    const ordinary = unit.ownGoalIds.filter(goalId => kind(goalId) === 'ordinary').length
    if (ordinary > UNIT_SIZE) findings.push(at('aboveEightGoals', unit.id, `Unit ${unit.id} owns ${ordinary} ordinary goals (more than ${UNIT_SIZE})`))
    if (!kinds.includes('ordinary')) for (const goalId of unit.ownGoalIds.filter(goalId => kind(goalId) === 'assessment')) {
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
  graph: UnitGraph, isOrientation?: (goal: UiGoal) => boolean, options: Omit<SourceViewProjectionOptions, 'isOrientation'> = {}): ViewUnitCheck {
  const projectionOptions: SourceViewProjectionOptions = { ...options, ...(isOrientation ? { isOrientation } : {}) }
  const viewFindings: ViewUnitFinding[] = []
  const unitFindings: ViewUnitCheck['unitFindings'] = []
  const report: ViewUnitReportFinding[] = []
  const results = new Map<string, UnitValidationResult>()
  const configurations: ViewUnitConfiguration[] = []
  const projected = views.filter(view => canonicalByLandscape.has(String(view.landscapeId)))
  // Each view under each distinct choice; a view without extensions is projected once.
  const bySelection = new Map<SourceView, Map<string, ViewUnitProjection>>()
  for (const view of projected) {
    const canonical = canonicalByLandscape.get(String(view.landscapeId))!
    const perSelection = new Map<string, ViewUnitProjection>()
    const bySource = new Map<SourceView, ViewUnitProjection>()
    for (const { key, value } of EXTENSION_SELECTIONS) {
      const selected = selectCompositionViewExtensions(view, value)
      const projection = bySource.get(selected) ?? projectSourceViewUnits(canonical, selected, projectionOptions)
      bySource.set(selected, projection)
      perSelection.set(key, projection)
    }
    bySelection.set(view, perSelection)
  }
  // Rule 4 on the authored views (every extension included); the format half covers every view of a family.
  const familyMembers: ViewUnitFamilyMember[] = views.map(view => {
    const rest = Object.entries(scopeOf(view)).filter(([key]) => key !== 'courseProfile').sort()
    return { viewId: String(view.viewId), landscapeId: String(view.landscapeId), jurisdiction: scopeOf(view).jurisdiction,
      ...(MERGED_PROFILES.has(scopeOf(view).courseProfile) ? { profileMergeKey: JSON.stringify(rest), courseProfile: scopeOf(view).courseProfile } : {}),
      viewFormatVersion: typeof view.viewFormatVersion === 'string' ? view.viewFormatVersion : undefined,
      ...(bySelection.has(view) ? { projection: bySelection.get(view)!.get('maximum')! } : {}) }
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
        ...(finding.unitId ? { unitId: finding.unitId } : {}), ...(finding.goalId ? { goalId: finding.goalId } : {}), message: finding.message })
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
  for (const view of projected) {
    // Equal units over an equal scope: a choice that changes the view's targets is validated on its own (R4).
    const distinct = new Map<string, { selections: string[]; projection: ViewUnitProjection }>()
    for (const [key, projection] of bySelection.get(view)!) {
      const signature = signatureOf(projection)
      const known = distinct.get(signature)
      if (known) known.selections.push(key)
      else distinct.set(signature, { selections: [key], projection })
    }
    // The view rules of each choice (removing an extension can expose a second opening).
    for (const { selections, projection } of distinct.values()) {
      validate(`${String(view.viewId)}:${selections.join('+')}`, [String(view.viewId)], selections, projection, projection.findings)
    }
  }
  // Each merged pair of course profiles (equal scope but the profile), per choice.
  for (let left = 0; left < projected.length; left++) for (let right = left + 1; right < projected.length; right++) {
    const a = projected[left], b = projected[right]
    const ma = familyMembers.find(member => member.viewId === String(a.viewId))!, mb = familyMembers.find(member => member.viewId === String(b.viewId))!
    if (ma.landscapeId !== mb.landscapeId || ma.jurisdiction !== mb.jurisdiction || !ma.profileMergeKey || ma.profileMergeKey !== mb.profileMergeKey
      || ma.courseProfile === mb.courseProfile) continue
    const distinct = new Map<string, { selections: string[]; projection: ViewUnitProjection }>()
    for (const { key } of EXTENSION_SELECTIONS) {
      const pa = bySelection.get(a)?.get(key), pb = bySelection.get(b)?.get(key)
      if (!pa || !pb) continue
      const projection = mergeViewUnitProjections([pa, pb])
      const signature = signatureOf(projection)
      const known = distinct.get(signature)
      if (known) known.selections.push(key)
      else distinct.set(signature, { selections: [key], projection: { ...projection, findings: [] } })
    }
    for (const { selections, projection } of distinct.values()) {
      validate(`${String(a.viewId)}+${String(b.viewId)}:${selections.join('+')}`, [String(a.viewId), String(b.viewId)], selections, projection,
        mergedUnitFindings(projection))
    }
  }
  return { configurations, viewFindings, unitFindings, results, report }
}
