// SPDX-License-Identifier: Apache-2.0
/**
 * Learning units declared in source views (composition view 1.4) for the static checks: the view is
 * projected as the Cockpit projects it, its declared nodes become the course model of the unit
 * validator (`viewUnitsAsCourse`), and the unchanged validator runs per view, per merged pair of
 * course profiles and per stored extension selection. R4 counts the view's targets.
 */
import { isOrientationGoal, type UiGoal } from '../../src/goalTypes'
import { prepareLandscapeEntries } from '../../src/hooks/useLandscapes'
import type { SkillLandscape } from '../../src/landscapeTypes'
import {
  EXTENSION_SELECTIONS, VIEW_UNITS_FORMAT_VERSION, selectCompositionViewExtensions,
} from '../../src/utils/authoring/compositionViewLearningUnits'
import { applyCompositionViewProjection } from '../../src/utils/compositionViewRuntime'
import {
  compareViewUnitFamily, mergeViewUnitProjections, projectViewLearningUnits, viewUnitsAsCourse,
  type ViewUnitFamilyMember, type ViewUnitFinding, type ViewUnitProjection,
} from '../../src/utils/compositionViewUnits'
import { normalizeLearnerProjectedEntries } from '../../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../../src/utils/treeProjectionRuntime'
import { validateLearningUnits, type UnitFinding, type UnitGraph, type UnitValidationResult } from './learningUnitContracts'

type SourceView = Record<string, unknown> & { viewId?: unknown; landscapeId?: unknown; scope?: unknown; viewFormatVersion?: unknown }

/** The declared units of one source view as the Cockpit projects it, after the given extension choice. */
export function projectSourceViewUnits(canonical: SkillLandscape, view: SourceView,
  isOrientation: (goal: UiGoal) => boolean = isOrientationGoal): ViewUnitProjection {
  const entries = normalizeLearnerProjectedEntries(applyCompositionViewProjection(prepareLandscapeEntries([structuredClone(canonical)]), view))
  const goals = new Map(entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const children = buildDirectChildrenMap(goals)
  const viewId = String(view.viewId ?? '')
  const roots = [...goals.values()].filter(goal => goal.landscapeId === view.landscapeId && (goal.tags ?? []).includes('root')).map(goal => goal.id)
  const coverage = view.learningUnitCoverage === 'partial' || view.learningUnitCoverage === 'complete' ? view.learningUnitCoverage : undefined
  return projectViewLearningUnits({ goals, childrenOf: id => children.get(id) ?? [], roots, isOrientation, viewId,
    ...(coverage ? { coverage } : {}) })
}

const scopeOf = (view: SourceView): Record<string, string> =>
  view.scope && typeof view.scope === 'object' ? view.scope as Record<string, string> : {}

/** One validated configuration: a view (or merged pair) under one extension choice. */
export interface ViewUnitConfiguration {
  label: string
  viewIds: string[]
  selections: string[]
  projection: ViewUnitProjection
}

export interface ViewUnitCheck {
  configurations: ViewUnitConfiguration[]
  /** Rules 1 to 3 and the coverage statement per configuration, and rule 4 across each family. */
  viewFindings: ViewUnitFinding[]
  /** The unchanged unit validator per configuration. */
  unitFindings: Array<UnitFinding & { configuration: string }>
  results: Map<string, UnitValidationResult>
}

/**
 * Every configuration of the 1.4 views with declared units: each view and each merged pair of course
 * profiles, under each stored extension choice that changes the view (absent, `[]`, `"maximum"`).
 */
export function checkViewLearningUnits(views: readonly SourceView[], canonicalByLandscape: ReadonlyMap<string, SkillLandscape>,
  graph: UnitGraph, isOrientation?: (goal: UiGoal) => boolean): ViewUnitCheck {
  const viewFindings: ViewUnitFinding[] = []
  const unitFindings: ViewUnitCheck['unitFindings'] = []
  const results = new Map<string, UnitValidationResult>()
  const configurations: ViewUnitConfiguration[] = []
  // Every view of format 1.4, with or without declarations: its coverage statement reaches R4.
  const declaring = views.filter(view => view.viewFormatVersion === VIEW_UNITS_FORMAT_VERSION)
  // Rule 4 on the authored views; the format half covers every view of a family.
  const projectedAuthored = new Map<SourceView, ViewUnitProjection>()
  for (const view of declaring) {
    const canonical = canonicalByLandscape.get(String(view.landscapeId))
    if (canonical) projectedAuthored.set(view, projectSourceViewUnits(canonical, selectCompositionViewExtensions(view, 'maximum'), isOrientation))
  }
  const familyMembers: ViewUnitFamilyMember[] = views.map(view => {
    const rest = Object.entries(scopeOf(view)).filter(([key]) => key !== 'courseProfile').sort()
    return { viewId: String(view.viewId), landscapeId: String(view.landscapeId), jurisdiction: scopeOf(view).jurisdiction,
      ...(scopeOf(view).courseProfile ? { profileMergeKey: JSON.stringify(rest) } : {}),
      viewFormatVersion: typeof view.viewFormatVersion === 'string' ? view.viewFormatVersion : undefined,
      ...(projectedAuthored.has(view) ? { projection: projectedAuthored.get(view)! } : {}) }
  })
  viewFindings.push(...compareViewUnitFamily(familyMembers))

  const validate = (label: string, viewIds: string[], selections: string[], projection: ViewUnitProjection) => {
    configurations.push({ label, viewIds, selections, projection })
    viewFindings.push(...projection.findings.map(finding => ({ ...finding, message: `${label}: ${finding.message}` })))
    const course = viewUnitsAsCourse({ ...projection, landscapeId: projection.landscapeId || String(viewIds.length ? views.find(view => String(view.viewId) === viewIds[0])?.landscapeId ?? '' : '') })
    const targets = [...projection.units.flatMap(unit => unit.ownGoalIds), ...projection.goalIdsOutsideUnits]
    // A course model projected from a view, never a raw catalog: the old-form list does not apply.
    const result = validateLearningUnits([{ ...course, goals: [] }], graph,
      { atomicGoalIds: new Map([[course.landscapeId, targets]]), viewProjection: true })
    results.set(label, result)
    unitFindings.push(...result.findings.map(finding => ({ ...finding, configuration: label })))
  }
  // Each view under each distinct choice; equal projections are validated once.
  const bySelection = new Map<SourceView, Map<string, ViewUnitProjection>>()
  for (const view of declaring) {
    const canonical = canonicalByLandscape.get(String(view.landscapeId))
    if (!canonical) continue
    const distinct = new Map<string, { selections: string[]; projection: ViewUnitProjection }>()
    const perSelection = new Map<string, ViewUnitProjection>()
    for (const { key, value } of EXTENSION_SELECTIONS) {
      const projection = projectSourceViewUnits(canonical, selectCompositionViewExtensions(view, value), isOrientation)
      perSelection.set(key, projection)
      // Equal units over an equal scope: a choice that changes the view's targets is validated on its own (R4).
      const signature = JSON.stringify([viewUnitsAsCourse(projection), projection.goalIdsOutsideUnits])
      const known = distinct.get(signature)
      if (known) known.selections.push(key)
      else distinct.set(signature, { selections: [key], projection })
    }
    bySelection.set(view, perSelection)
    for (const { selections, projection } of distinct.values()) {
      validate(`${String(view.viewId)}:${selections.join('+')}`, [String(view.viewId)], selections, projection)
    }
  }
  // Each merged pair of course profiles (equal scope but the profile), per choice.
  for (let left = 0; left < declaring.length; left++) for (let right = left + 1; right < declaring.length; right++) {
    const a = declaring[left], b = declaring[right]
    const ma = familyMembers.find(member => member.viewId === String(a.viewId))!, mb = familyMembers.find(member => member.viewId === String(b.viewId))!
    if (ma.landscapeId !== mb.landscapeId || ma.jurisdiction !== mb.jurisdiction || !ma.profileMergeKey || ma.profileMergeKey !== mb.profileMergeKey) continue
    const distinct = new Map<string, { selections: string[]; projection: ViewUnitProjection }>()
    for (const { key } of EXTENSION_SELECTIONS) {
      const pa = bySelection.get(a)?.get(key), pb = bySelection.get(b)?.get(key)
      if (!pa || !pb) continue
      const projection = mergeViewUnitProjections([pa, pb])
      // Equal units over an equal scope: a choice that changes the view's targets is validated on its own (R4).
      const signature = JSON.stringify([viewUnitsAsCourse(projection), projection.goalIdsOutsideUnits])
      const known = distinct.get(signature)
      if (known) known.selections.push(key)
      else distinct.set(signature, { selections: [key], projection: { ...projection, findings: [] } })
    }
    for (const { selections, projection } of distinct.values()) {
      validate(`${String(a.viewId)}+${String(b.viewId)}:${selections.join('+')}`, [String(a.viewId), String(b.viewId)], selections, projection)
    }
  }
  return { configurations, viewFindings, unitFindings, results }
}
