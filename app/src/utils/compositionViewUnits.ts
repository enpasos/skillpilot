// SPDX-License-Identifier: Apache-2.0
/**
 * Learning units declared on structure nodes of a view (composition view 1.4), read from the
 * projected view tree. One projection serves the unit validator, the learner map, the goal tree
 * and the board-order report, so that their units cannot drift apart:
 *
 *   id, label, labelEn   the node's own
 *   parentUnitId         the nearest declared ancestor node
 *   order, after         the position among the declared siblings; the parent's `childOrder.after`
 *                        projected onto them (`compositionSiblingOrder`)
 *   own goals            the atomic targets under the node and under no deeper declared node;
 *                        undeclared nodes and clusters in between only group
 *   opening              the unit's one own orientation goal, the node's first child
 *
 * It also checks the view rules of the declaration: connected (rule 1), opening (rule 2), one place
 * (rule 3) and, across the views of a subject and Land, family (rule 4, `compareViewUnitFamily`).
 */
import type { ViewLearningUnitDeclaration, LearningUnitCoverageStatement } from './authoring/compositionViewLearningUnits'
import { compositionSiblingOrder } from './unitStudyOrder'
import type { UiGoal } from '../goalTypes'

export type ViewUnitRule = 'declaration' | 'connected' | 'opening' | 'onePlace' | 'coverage' | 'family'

/** The `CPV` code of each view rule in `validate:composition-views`. */
export const VIEW_UNIT_RULE_CODES: Record<ViewUnitRule, string> = {
  declaration: 'CPV-012', connected: 'CPV-013', opening: 'CPV-014', onePlace: 'CPV-015', coverage: 'CPV-016', family: 'CPV-017',
}

export interface ViewUnitFinding {
  rule: ViewUnitRule
  viewId: string
  unitId?: string
  goalId?: string
  message: string
}

/** One declared unit of a view, in the shape of a course unit (`programUnits` entry with its `own` placements). */
export interface ProjectedViewUnit {
  /** The node id, the unit's id. */
  id: string
  /** The projected structure goal: the unit's focus id in the learner's tree and map. */
  goalId: string
  viewId: string
  landscapeId: string
  label: string
  labelEn?: string
  declaration: ViewLearningUnitDeclaration
  parentUnitId?: string
  /** Place among the declared siblings, in tree order. */
  order: number
  /** Declared siblings this unit comes after (projected `childOrder.after`), as node ids. */
  after: string[]
  ownGoalIds: string[]
  openingGoalId?: string
  childUnitIds: string[]
}

export interface ViewUnitProjection {
  viewId: string
  landscapeId: string
  coverage?: LearningUnitCoverageStatement
  /** In tree order (pre-order), parents before their children. */
  units: ProjectedViewUnit[]
  /** Atomic targets that lie under no declared node. */
  goalIdsOutsideUnits: string[]
  /** Node ids of every structure node of the view, declared or not. */
  structureNodeIds: string[]
  findings: ViewUnitFinding[]
}

type TreeGoal = Pick<UiGoal, 'id' | 'title' | 'tags' | 'extendedData'> & Partial<Pick<UiGoal, 'type' | 'semanticKind' | 'landscapeId'>>

export interface ViewUnitTree<G extends TreeGoal = TreeGoal> {
  goals: ReadonlyMap<string, G>
  /** The visible children of a goal, in tree order. */
  childrenOf: (id: string) => readonly string[]
  roots: readonly string[]
  isOrientation: (goal: G) => boolean
  /** Whether a leaf is a target of the view; a preparation placed in the learner's tree is none. Default: every leaf. */
  isTarget?: (goal: G) => boolean
  /** Restrict to the structure goals of one view. */
  viewId?: string
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u
const REVISION = /^[0-9]{4}-[0-9]{2}-[0-9]{2}-v[1-9][0-9]*$/u
const text = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0

export const isViewStructureGoal = (goal: TreeGoal | undefined): goal is TreeGoal =>
  !!goal && (goal.tags ?? []).includes('synthetic:program-unit') && goal.extendedData?.syntheticStructureKind === 'compositionView'

/** The declaration a projected structure goal carries (view format 1.4), or undefined. */
export function viewLearningUnitOf(goal: TreeGoal | undefined): ViewLearningUnitDeclaration | undefined {
  if (!isViewStructureGoal(goal)) return undefined
  const declaration = goal.extendedData?.compositionLearningUnit
  return declaration && typeof declaration === 'object' ? declaration as ViewLearningUnitDeclaration : undefined
}

const nodeIdOf = (goal: TreeGoal) => String(goal.extendedData?.compositionNodeId ?? '')
const viewIdOf = (goal: TreeGoal) => String(goal.extendedData?.compositionViewId ?? '')

/** Declared units of one projected view tree, with the findings of rules 1 to 3 and of the coverage statement. */
export function projectViewLearningUnits<G extends TreeGoal>(tree: ViewUnitTree<G>): ViewUnitProjection {
  const { goals, childrenOf, isOrientation } = tree
  const isTarget = tree.isTarget ?? (() => true)
  const findings: ViewUnitFinding[] = []
  const units: ProjectedViewUnit[] = []
  const unitByGoal = new Map<string, ProjectedViewUnit>()
  const structureNodeIds: string[] = []
  const outside: string[] = []
  const ownerOf = new Map<string, string>()
  const treeParentOf = new Map<string, string | undefined>()
  let viewId = tree.viewId ?? '', landscapeId = '', coverage: LearningUnitCoverageStatement | undefined
  const report = (rule: ViewUnitRule, message: string, at: { unitId?: string; goalId?: string } = {}) =>
    findings.push({ rule, viewId, ...at, message })
  const inView = (goal: G) => !tree.viewId || viewIdOf(goal) === tree.viewId
  const onPath = new Set<string>()

  const visit = (id: string, unit: ProjectedViewUnit | undefined, treeParent: string | undefined) => {
    const goal = goals.get(id)
    if (!goal || onPath.has(id)) return
    const children = childrenOf(id).filter(child => goals.has(child))
    onPath.add(id)
    try { visitGoal(id, goal, children, unit, treeParent) } finally { onPath.delete(id) }
  }
  const visitGoal = (id: string, goal: G, children: readonly string[], unit: ProjectedViewUnit | undefined, treeParent: string | undefined) => {
    if (isViewStructureGoal(goal) && inView(goal)) {
      viewId ||= viewIdOf(goal)
      if (!structureNodeIds.includes(nodeIdOf(goal))) structureNodeIds.push(nodeIdOf(goal))
      const declaration = viewLearningUnitOf(goal)
      if (declaration) {
        if (unitByGoal.has(id)) return
        landscapeId ||= goal.landscapeId ?? ''
        const stated = goal.extendedData?.compositionLearningUnitCoverage
        if (stated === 'partial' || stated === 'complete') coverage ??= stated
        const nodeId = nodeIdOf(goal)
        const labelEn = goal.extendedData?.compositionLabelEn
        const declared: ProjectedViewUnit = { id: nodeId, goalId: id, viewId: viewIdOf(goal), landscapeId: goal.landscapeId ?? '',
          label: goal.title, ...(text(labelEn) ? { labelEn } : {}), declaration,
          ...(unit ? { parentUnitId: unit.id } : {}), order: 0, after: [], ownGoalIds: [], childUnitIds: [] }
        const problems = [
          ...(SLUG.test(nodeId) ? [] : ['its id is not a lowercase slug']),
          ...(text(labelEn) ? [] : ['labelEn is missing']),
          ...(['promise', 'promiseEn'] as const).filter(field => !text(declaration[field])).map(field => `${field} is missing`),
          ...(REVISION.test(declaration.revision) ? [] : ['revision is not YYYY-MM-DD-vN']),
        ]
        for (const problem of problems) report('declaration', `Declared node ${nodeId}: ${problem}`, { unitId: nodeId })
        // Rule 1: the parent of a declared node is declared, or the node is one of the topmost declared nodes.
        if (unit && treeParent !== unit.goalId) {
          report('connected', `Declared node ${nodeId} lies inside unit ${unit.id} under the undeclared node `
            + `${nodeIdOf(goals.get(treeParent!)!)}; the parent of a declared node is declared`, { unitId: nodeId })
        }
        unit?.childUnitIds.push(nodeId)
        treeParentOf.set(nodeId, treeParent)
        unitByGoal.set(id, declared)
        units.push(declared)
        for (const child of children) visit(child, declared, id)
        // Rule 2: at most one own orientation goal, as the first child, and one once the unit has another own goal.
        const openings = declared.ownGoalIds.filter(goalId => isOrientation(goals.get(goalId)!))
        if (openings.length > 1) {
          report('opening', `Unit ${nodeId} has ${openings.length} own orientation goals; it has at most one opening`, { unitId: nodeId })
        } else if (openings.length === 1 && children[0] !== openings[0]) {
          report('opening', `The opening ${openings[0]} of unit ${nodeId} is not its first child`, { unitId: nodeId, goalId: openings[0] })
        } else if (openings.length === 0 && declared.ownGoalIds.length > 0) {
          report('opening', `Unit ${nodeId} has own goals but no opening (an own orientation goal as its first child)`, { unitId: nodeId })
        } else if (openings.length === 1) declared.openingGoalId = openings[0]
        return
      }
    }
    if (children.length > 0 && !(goal.type === 'atomic')) {
      for (const child of children) visit(child, unit, isViewStructureGoal(goal) ? id : treeParent)
      return
    }
    if (isViewStructureGoal(goal) || !isTarget(goal)) return
    if (!unit) {
      outside.push(id)
      return
    }
    // Rule 3: a goal is a target under at most one declared node.
    const owner = ownerOf.get(id)
    if (owner !== undefined && owner !== unit.id) {
      report('onePlace', `Goal ${id} is a target under the declared nodes ${owner} and ${unit.id}`, { unitId: unit.id, goalId: id })
      return
    }
    if (owner === undefined) {
      ownerOf.set(id, unit.id)
      unit.ownGoalIds.push(id)
    }
  }
  for (const root of tree.roots) visit(root, undefined, undefined)

  // Order among the declared siblings: tree order, and the parent's childOrder projected onto them.
  const siblingsByParent = new Map<string | undefined, ProjectedViewUnit[]>()
  for (const unit of units) {
    const parent = treeParentOf.get(unit.id)
    siblingsByParent.set(parent, [...siblingsByParent.get(parent) ?? [], unit])
  }
  for (const [parent, siblings] of siblingsByParent) {
    siblings.forEach((unit, index) => { unit.order = index })
    const parentGoal = parent === undefined ? undefined : goals.get(parent)
    if (!parentGoal) continue
    let relations: { source: string; target: string }[] = []
    try {
      relations = compositionSiblingOrder(parentGoal, siblings.map(unit => goals.get(unit.goalId)!))
    } catch (error) {
      report('connected', `The child order of ${nodeIdOf(parentGoal)} cannot be read: ${error instanceof Error ? error.message : String(error)}`)
    }
    for (const { source, target } of relations) unitByGoal.get(target)?.after.push(unitByGoal.get(source)!.id)
  }
  // Rule 1, second half: the topmost declared nodes are siblings.
  const topParents = new Set(units.filter(unit => unit.parentUnitId === undefined).map(unit => treeParentOf.get(unit.id)))
  if (topParents.size > 1) {
    report('connected', `The topmost declared nodes lie under ${topParents.size} different nodes `
      + `(${[...topParents].map(id => id === undefined ? '(root)' : nodeIdOf(goals.get(id)!)).join(', ')}); they are siblings`)
  }
  // A view that states complete coverage leaves no atomic target outside its declared nodes.
  if (coverage === 'complete') {
    for (const goalId of outside) report('coverage', `Goal ${goalId} lies under no declared node although the view states learningUnitCoverage "complete"`, { goalId })
  }
  for (const unit of units) unit.ownGoalIds.sort()
  return { viewId, landscapeId, ...(coverage ? { coverage } : {}), units, goalIdsOutsideUnits: [...new Set(outside)].sort(),
    structureNodeIds, findings }
}

/** The members of a view family: the views of one subject and Land, compared by rule 4. */
export interface ViewUnitFamilyMember {
  viewId: string
  landscapeId: string
  jurisdiction?: string
  /** The view's scope without its course profile; two members with equal keys and different profiles are merged for one learner. */
  profileMergeKey?: string
  viewFormatVersion?: string
  projection?: ViewUnitProjection
}

const comparable = (unit: ProjectedViewUnit) => JSON.stringify({ label: unit.label, labelEn: unit.labelEn ?? null,
  declaration: unit.declaration, parentUnitId: unit.parentUnitId ?? null, openingGoalId: unit.openingGoalId ?? null,
  after: [...unit.after].sort() })

/**
 * Rule 4. The views of a subject and Land (`landscapeId`, `scope.jurisdiction`) carry one format once
 * one of them is 1.4. On node ids they share they agree on the declaration and labels, the declared
 * parent, the opening, the owning unit of every goal that is a target in both, and the order of the
 * declared siblings; own goals may differ by course profile. A view may leave a shared node
 * undeclared, unless the two views are merged for one learner (equal scope but the course profile).
 */
export function compareViewUnitFamily(members: readonly ViewUnitFamilyMember[]): ViewUnitFinding[] {
  const findings: ViewUnitFinding[] = []
  const families = new Map<string, ViewUnitFamilyMember[]>()
  for (const member of members) {
    const key = `${member.landscapeId}\u0000${member.jurisdiction ?? ''}`
    families.set(key, [...families.get(key) ?? [], member])
  }
  for (const family of families.values()) {
    if (!family.some(member => member.viewFormatVersion === '1.4')) continue
    for (const member of family) {
      if (member.viewFormatVersion !== '1.4') findings.push({ rule: 'family', viewId: member.viewId,
        message: `View ${member.viewId} has format ${member.viewFormatVersion ?? '1.0'}, but its family `
          + `(${member.landscapeId}, ${member.jurisdiction ?? 'no jurisdiction'}) carries format 1.4` })
    }
    const projected = family.filter(member => member.projection)
    for (let left = 0; left < projected.length; left++) for (let right = left + 1; right < projected.length; right++) {
      const a = projected[left], b = projected[right]
      const pa = a.projection!, pb = b.projection!
      const pair = `${a.viewId} / ${b.viewId}`
      const merged = a.profileMergeKey !== undefined && a.profileMergeKey === b.profileMergeKey
      const unitsA = new Map(pa.units.map(unit => [unit.id, unit])), unitsB = new Map(pb.units.map(unit => [unit.id, unit]))
      const nodesA = new Set(pa.structureNodeIds), nodesB = new Set(pb.structureNodeIds)
      for (const [id, unit] of unitsA) {
        const other = unitsB.get(id)
        if (other) {
          if (comparable(unit) !== comparable(other)) findings.push({ rule: 'family', viewId: b.viewId, unitId: id,
            message: `Unit ${id} differs between ${pair} in its declaration, labels, parent, opening or order` })
        } else if (nodesB.has(id) && merged) findings.push({ rule: 'family', viewId: b.viewId, unitId: id,
          message: `Node ${id} is declared in ${a.viewId} but not in ${b.viewId}, which are merged for one learner` })
      }
      for (const [id] of unitsB) if (!unitsA.has(id) && nodesA.has(id) && merged) findings.push({ rule: 'family', viewId: a.viewId, unitId: id,
        message: `Node ${id} is declared in ${b.viewId} but not in ${a.viewId}, which are merged for one learner` })
      const ownerA = new Map(pa.units.flatMap(unit => unit.ownGoalIds.map(goalId => [goalId, unit.id] as const)))
      for (const unit of pb.units) for (const goalId of unit.ownGoalIds) {
        const owner = ownerA.get(goalId)
        if (owner !== undefined && owner !== unit.id) findings.push({ rule: 'family', viewId: b.viewId, unitId: unit.id, goalId,
          message: `Goal ${goalId} belongs to unit ${owner} in ${a.viewId} and to unit ${unit.id} in ${b.viewId}` })
      }
    }
  }
  return findings
}

/**
 * The units a learner of two merged course profiles sees, from the two views' units (rule 4 holds):
 * every unit of either view, its own goals the union of both.
 */
export function mergeViewUnitProjections(projections: readonly ViewUnitProjection[]): ViewUnitProjection {
  const byId = new Map<string, ProjectedViewUnit>()
  const units: ProjectedViewUnit[] = []
  for (const projection of projections) for (const unit of projection.units) {
    const known = byId.get(unit.id)
    if (!known) {
      const copy = { ...unit, ownGoalIds: [...unit.ownGoalIds], childUnitIds: [...unit.childUnitIds], after: [...unit.after] }
      byId.set(unit.id, copy)
      units.push(copy)
      continue
    }
    known.ownGoalIds = [...new Set([...known.ownGoalIds, ...unit.ownGoalIds])].sort()
    known.childUnitIds = [...new Set([...known.childUnitIds, ...unit.childUnitIds])]
    known.after = [...new Set([...known.after, ...unit.after])]
  }
  // Places among siblings follow the first view, then the units only the later views have.
  const siblings = new Map<string | undefined, ProjectedViewUnit[]>()
  for (const unit of units) siblings.set(unit.parentUnitId, [...siblings.get(unit.parentUnitId) ?? [], unit])
  for (const group of siblings.values()) group.forEach((unit, index) => { unit.order = index })
  const owned = new Set(units.flatMap(unit => unit.ownGoalIds))
  const statements = projections.map(projection => projection.coverage)
  return {
    viewId: `merged:${projections.map(projection => projection.viewId).join('+')}`,
    landscapeId: projections[0]?.landscapeId ?? '',
    ...(statements.every(statement => statement === 'complete') ? { coverage: 'complete' as const }
      : statements.some(statement => statement) ? { coverage: 'partial' as const } : {}),
    units,
    goalIdsOutsideUnits: [...new Set(projections.flatMap(projection => projection.goalIdsOutsideUnits))].filter(id => !owned.has(id)).sort(),
    structureNodeIds: [...new Set(projections.flatMap(projection => projection.structureNodeIds))],
    findings: projections.flatMap(projection => projection.findings),
  }
}

/** The units of a view in the course model of the unit validator: `programUnits`, `goalPlacements`, `learningUnitCoverage`. */
export function viewUnitsAsCourse(projection: ViewUnitProjection) {
  return {
    landscapeId: projection.landscapeId,
    programUnits: projection.units.map(unit => ({
      id: unit.id, kind: 'learningUnit', label: unit.label, labelEn: unit.labelEn ?? '',
      promise: unit.declaration.promise, promiseEn: unit.declaration.promiseEn, revision: unit.declaration.revision,
      ...(unit.parentUnitId !== undefined ? { parentUnitId: unit.parentUnitId } : {}),
      order: unit.order, ...(unit.after.length ? { after: [...unit.after] } : {}),
    })),
    goalPlacements: projection.units.flatMap(unit => unit.ownGoalIds.map(goalId => ({ goalId, unitId: unit.id, relation: 'own' }))),
    learningUnitCoverage: projection.coverage ?? 'partial',
  }
}
