// SPDX-License-Identifier: Apache-2.0
/**
 * Source side of learning units in views. Since 3 December 2026 every structure node that holds a
 * regular target is a learning unit, in every view format; in format 1.4 a node may carry one object,
 * `learningUnit: { promise, promiseEn, revision }`, which only adds authored facts, and the view root
 * may state `learningUnitCoverage`, which readers check against the derived value. Everything else
 * (label, parent unit, sibling order, own goals, opening) is read from the view, see
 * `compositionViewUnits.ts`.
 */
import { projectCompositionChildOrder, readCompositionChildOrder, type CompositionView, type CompositionViewNode } from './compositionViewAuthoring'

export const VIEW_UNITS_FORMAT_VERSION = '1.4'
export const VIEW_UNITS_SCHEMA = 'https://skillpilot.com/schemas/composition-view/v1.4/composition-view.schema.json'
export const EXTENSION_VIEW_FORMAT_VERSION = '1.3'

/** The declaration a structure node carries; label and labelEn stay on the node. */
export interface ViewLearningUnitDeclaration {
  promise: string
  promiseEn: string
  revision: string
}

export type LearningUnitCoverageStatement = 'partial' | 'complete'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

/** The declaration as authored, or undefined; the fields are checked by the view rules. */
export function readViewLearningUnit(node: unknown): ViewLearningUnitDeclaration | undefined {
  if (!isRecord(node) || !isRecord(node.learningUnit)) return undefined
  const { promise, promiseEn, revision } = node.learningUnit
  return { promise: String(promise ?? ''), promiseEn: String(promiseEn ?? ''), revision: String(revision ?? '') }
}

/**
 * Metadata a projected structure goal carries for the readers of its unit: the view's coverage
 * statement on every structure node of a view that states it; on every section its English label,
 * its authored first child (the opening is the first child as authored, which a projected tree may
 * not show when it is a preparation) and its preparation places where it has any; on a node with a
 * `learningUnit` object its declaration.
 */
export function readViewLearningUnitMetadata(view: CompositionView, node: CompositionViewNode): Record<string, unknown> {
  const coverage = view.learningUnitCoverage
  const extension = view.viewFormatVersion === VIEW_UNITS_FORMAT_VERSION && isRecord(node.extension) && typeof node.extension.id === 'string'
    ? { compositionExtensionId: node.extension.id } : {}
  const statement = { ...(coverage === 'partial' || coverage === 'complete' ? { compositionLearningUnitCoverage: coverage } : {}), ...extension }
  const first = Array.isArray(node.children) ? node.children[0] : undefined
  const preparations = unitPreparations(node)
  const declaration = readViewLearningUnit(node)
  return {
    ...(declaration ? { compositionLearningUnit: declaration } : {}),
    ...(typeof node.labelEn === 'string' ? { compositionLabelEn: node.labelEn } : {}),
    ...statement,
    compositionFirstChild: authoredChild(first),
    ...(declaration || preparations.length ? { compositionPreparationGoalIds: preparations } : {}),
  }
}

/** The preparation places of a section: prerequisite-only goal entries with acquisitionPlacement under it and under no deeper section. */
function unitPreparations(node: CompositionViewNode): string[] {
  const goals: string[] = []
  const visit = (children: unknown) => {
    for (const child of Array.isArray(children) ? children : []) {
      if (!isRecord(child)) continue
      if (child.kind === 'structure') continue
      else if (child.kind === 'goalEntry' && child.projectionRole === 'prerequisiteOnly' && child.acquisitionPlacement === true
        && typeof child.goalId === 'string') goals.push(child.goalId)
    }
  }
  visit(node.children)
  return goals
}

/** The authored identity of a node: its kind, and for a goal reference its goal and projection role. */
export interface AuthoredChild { kind: string; goalId?: string; projectionRole?: string; id?: string }
export function authoredChild(node: unknown): AuthoredChild | null {
  if (!isRecord(node)) return null
  return { kind: String(node.kind ?? ''), ...(typeof node.goalId === 'string' ? { goalId: node.goalId } : {}),
    ...(typeof node.projectionRole === 'string' ? { projectionRole: node.projectionRole } : {}),
    ...(typeof node.id === 'string' ? { id: node.id } : {}) }
}

/** The opening candidate of a declared node: its authored first child, when that names a goal as a target. */
export function openingCandidate(first: AuthoredChild | null | undefined): string | undefined {
  return first && (first.kind === 'goalEntry' || first.kind === 'canonicalSubtree') && first.projectionRole !== 'prerequisiteOnly'
    ? first.goalId : undefined
}

/** Whether a source view declares a learning unit on any structure node. */
export function viewDeclaresLearningUnits(view: unknown): boolean {
  if (!isRecord(view)) return false
  const visit = (nodes: unknown): boolean => Array.isArray(nodes) && nodes.some(node =>
    isRecord(node) && ('learningUnit' in node || visit(node.children)))
  return visit(view.rootNodes)
}

/** A stored extension choice (Personal Curriculum `extensionSelection`): absent, `[]` (Basis) or `"maximum"`. */
export type ExtensionSelection = undefined | readonly [] | 'maximum'
export const EXTENSION_SELECTIONS: ReadonlyArray<{ key: 'absent' | 'basis' | 'maximum'; value: ExtensionSelection }> = [
  { key: 'absent', value: undefined }, { key: 'basis', value: [] }, { key: 'maximum', value: 'maximum' },
]

const viewSupportsExtensions = (view: Record<string, unknown>) =>
  view.viewFormatVersion === EXTENSION_VIEW_FORMAT_VERSION || view.viewFormatVersion === VIEW_UNITS_FORMAT_VERSION

/**
 * The learner's view after the extension choice, as the backend filters it
 * (`CompositionViewExtensions.select`): an absent choice keeps the extensions marked
 * `previouslyRegular`, `[]` keeps none, `"maximum"` keeps all. A removed extension takes its
 * whole subtree; a parent's child order keeps its reachability through removed siblings.
 * The Hessian historical assessment record is not modelled here; the catalog gate refuses it.
 */
export function selectCompositionViewExtensions<V extends Record<string, unknown>>(view: V, selection: ExtensionSelection): V {
  if (!viewSupportsExtensions(view) || selection === 'maximum') return view
  if ('historicalAssessmentPlacements' in view) throw new Error('The unit projection does not model historicalAssessmentPlacements')
  const legacy = selection === undefined
  let changed = false
  const prune = (nodes: unknown): unknown[] => (Array.isArray(nodes) ? nodes : []).flatMap((node) => {
    if (!isRecord(node)) return [node]
    if (isRecord(node.extension) && !(legacy && node.extension.previouslyRegular === true)) {
      changed = true
      return []
    }
    if (node.kind !== 'structure') return [node]
    const originalChildren = Array.isArray(node.children) ? node.children : []
    const children = prune(originalChildren)
    if (children.length === 0 && originalChildren.length > 0) return []
    const copy: Record<string, unknown> = { ...node, children }
    if (node.childOrder !== undefined && children.length !== originalChildren.length) {
      const structureIds = (list: unknown[]) => list.filter(isRecord).filter(child => child.kind === 'structure').map(child => String(child.id))
      const declared = readCompositionChildOrder(node.childOrder, structureIds(originalChildren))!
      copy.childOrder = projectCompositionChildOrder(declared, structureIds(children))
    }
    return [copy]
  })
  const rootNodes = prune(view.rootNodes)
  return changed ? { ...view, rootNodes } : view
}

/**
 * The preparation places of each section: prerequisite-only goal entries with `acquisitionPlacement`
 * under the node and under no deeper section. Such a goal stands on the unit's board and counts there
 * for cards and focus once the prerequisite closure takes it in; it is no own goal of the unit.
 */
export function viewUnitPreparationPlacements(view: unknown): Map<string, string[]> {
  const placements = new Map<string, string[]>()
  const visit = (nodes: unknown, unit: string | undefined) => {
    for (const node of Array.isArray(nodes) ? nodes : []) {
      if (!isRecord(node)) continue
      if (node.kind === 'structure') {
        const section = typeof node.id === 'string' ? node.id : undefined
        if (section) placements.set(section, placements.get(section) ?? [])
        visit(node.children, section ?? unit)
      } else if (unit && node.kind === 'goalEntry' && node.projectionRole === 'prerequisiteOnly'
        && node.acquisitionPlacement === true && typeof node.goalId === 'string') {
        placements.set(unit, [...placements.get(unit) ?? [], node.goalId])
      }
    }
  }
  if (isRecord(view)) visit(view.rootNodes, undefined)
  return placements
}
