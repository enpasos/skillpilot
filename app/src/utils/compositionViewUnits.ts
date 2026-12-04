// SPDX-License-Identifier: Apache-2.0
/**
 * Learning units of a view, read from the projected view tree. Since 3 December 2026 every
 * structure node of a view that holds a regular target below it is a learning unit of the view's
 * course, in every view format; a `learningUnit` object on the node (view format 1.4) only adds
 * authored facts (promise, revision). One projection serves the unit validator, the learner map,
 * the goal tree and the board-order report, so that their units cannot drift apart:
 *
 *   id, label, labelEn   the node's own
 *   parentUnitId         the nearest section above
 *   order, after         the position among the sibling units; the parent's `childOrder.after`
 *                        projected onto them (`compositionSiblingOrder`)
 *   own goals            the atomic targets under the node and under no deeper section; catalog
 *                        clusters in between only group
 *   opening              the unit's one own orientation goal as its first child, or the one a
 *                        learning material binds; a unit without opening is a valid unit
 *
 * Findings carry a level (Product Owner, 3 December 2026): 1 structure (a target under two units, a
 * malformed declaration, a false coverage statement) is an error; 2 blunders and 3 course level are
 * measured, never a reason to refuse a view. Across the views of a subject and Land, family (rule 4,
 * `compareViewUnitFamily`) is a level 2 finding.
 *
 * The projection reads the tree it is given. The learner's tree has gone through the rule that a task belongs to
 * the unit of what it examines (`taskUnitPlacement.ts`, 3 December 2026): a moved task is an own goal of its unit,
 * a task that closes the unit above stays in its labelled group and is named in that unit's `closingTaskIds`, and
 * a section left without goals is no unit. Where the projection was read through the rule, `taskPlacement` holds
 * its decisions.
 */
import { openingCandidate, type AuthoredChild, type ViewLearningUnitDeclaration, type LearningUnitCoverageStatement } from './authoring/compositionViewLearningUnits'
import { compositionSiblingOrder } from './unitStudyOrder'
import type { UiGoal } from '../goalTypes'
import type { TaskUnitPlacement } from './taskUnitPlacement'

export type ViewUnitRule = 'declaration' | 'connected' | 'opening' | 'onePlace' | 'coverage' | 'family' | 'noEnglishLabel' | 'noPromise'

/** The `CPV` code of each view rule in `validate:composition-views`. */
export const VIEW_UNIT_RULE_CODES: Record<ViewUnitRule, string> = {
  declaration: 'CPV-012', connected: 'CPV-013', opening: 'CPV-014', onePlace: 'CPV-015', coverage: 'CPV-016', family: 'CPV-017',
  noEnglishLabel: 'CPV-018', noPromise: 'CPV-019',
}

/** 1 structure (an error), 2 blunders, 3 course level (both measured, never a refusal). */
export type ViewUnitFindingLevel = 1 | 2 | 3

/** The level of each view rule. `connected` is left only for a child order that cannot be read. */
export const VIEW_UNIT_RULE_LEVELS: Record<ViewUnitRule, ViewUnitFindingLevel> = {
  declaration: 1, onePlace: 1, coverage: 1, connected: 2, family: 2, opening: 3, noEnglishLabel: 3, noPromise: 3,
}

export interface ViewUnitFinding {
  rule: ViewUnitRule
  level: ViewUnitFindingLevel
  viewId: string
  unitId?: string
  goalId?: string
  /** A family finding about two views merged for one learner (equal scope but the course profile). */
  merged?: true
  message: string
}

/** One unit of a view, in the shape of a course unit (`programUnits` entry with its `own` placements). */
export interface ProjectedViewUnit {
  /** The node id, the unit's id. */
  id: string
  /** The projected structure goal: the unit's focus id in the learner's tree and map (the canonical root that stands for an unwrapped root). */
  goalId: string
  viewId: string
  landscapeId: string
  label: string
  labelEn?: string
  /** The authored facts of a `learningUnit` object (view format 1.4); absent on every other section. */
  declaration?: ViewLearningUnitDeclaration
  parentUnitId?: string
  /** Place among the sibling units, in tree order. */
  order: number
  /** Sibling units this unit comes after (projected `childOrder.after`), as node ids. */
  after: string[]
  ownGoalIds: string[]
  openingGoalId?: string
  /** Its own orientation goals, where it has any: the opening, or the several that leave it without one. */
  orientationGoalIds?: string[]
  childUnitIds: string[]
  /** The structure nodes above the unit, outermost first, an extension written as `<node>#<extension>`. */
  ancestry: string[]
  /** The unit's own extension, where the node itself is elective. */
  extensionId?: string
  /** Its preparation places (prerequisite-only acquisition places under it and under no deeper section). */
  preparationGoalIds: string[]
  /** The tasks of a labelled group below the unit that close it (the rule of 3 December 2026), where it has any. */
  closingTaskIds?: string[]
}

export interface ViewUnitProjection {
  viewId: string
  landscapeId: string
  /** Derived: `complete` when every atomic target lies in a unit, else `partial`. */
  coverage: LearningUnitCoverageStatement
  /** The view's own statement, where it states one (checked: a false `complete` is a level 1 finding). */
  statedCoverage?: LearningUnitCoverageStatement
  /** In tree order (pre-order), parents before their children. */
  units: ProjectedViewUnit[]
  /** Atomic targets that lie under no section. */
  goalIdsOutsideUnits: string[]
  /**
   * The atomic targets in the order in which the tree lists them (depth first in document order, each at its first
   * place; inside a catalog subtree the order of `contains`). Several moved tasks keep this order
   * (`taskUnitPlacement.ts`). A merged pair lists the first view's order, then what only a later view adds, as the
   * merged view lists its children. Absent where no tree is read.
   */
  targetOrder?: string[]
  /** Node ids of every structure node of the view. */
  structureNodeIds: string[]
  /** Kept for its readers: no section only groups any more, so it is empty. */
  groupingGoalIds: string[]
  /** The structure nodes above every atomic target, outermost first (node ids). */
  targetNodeIds: Record<string, string[]>
  /** The catalog clusters between every atomic target and its nearest section, outermost first (goal ids). */
  targetClusterIds: Record<string, string[]>
  findings: ViewUnitFinding[]
  /** The decisions of the rule that a task belongs to the unit of what it examines, where the projection reads the learner's tree. */
  taskPlacement?: TaskUnitPlacement
}

type TreeGoal = Pick<UiGoal, 'id' | 'title' | 'tags' | 'extendedData'>
  & Partial<Pick<UiGoal, 'type' | 'semanticKind' | 'landscapeId' | 'personalCurriculumProjection'>>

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
  /** The view's own coverage statement; without it, the statement its structure goals carry. */
  coverage?: LearningUnitCoverageStatement
  /** The opening a learning material binds to a section (`curricula/unit-learning-materials.json`), where one does. */
  materialOpening?: (goal: G) => string | undefined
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

const nodeIdOf = (goal: TreeGoal) => String(goal.extendedData?.compositionNodeId ?? goal.extendedData?.compositionAnchorNodeId ?? '')
/** A canonical goal that stands for the view's unwrapped root structure: the runtime marks it where it unwraps the node. */
const isMarkedAnchor = (goal: TreeGoal) => typeof goal.extendedData?.compositionAnchorNodeId === 'string'
const viewIdOf = (goal: TreeGoal) => String(goal.extendedData?.compositionViewId ?? '')

/** The units of one projected view tree: every section that holds a target, with the findings of its levels. */
export function projectViewLearningUnits<G extends TreeGoal>(tree: ViewUnitTree<G>): ViewUnitProjection {
  const { goals, childrenOf, isOrientation } = tree
  const isTarget = tree.isTarget ?? (() => true)
  const findings: ViewUnitFinding[] = []
  let units: ProjectedViewUnit[] = []
  const unitByGoal = new Map<string, ProjectedViewUnit>()
  const structureNodeIds: string[] = []
  const outside: string[] = []
  const ownerOf = new Map<string, string>()
  const treeParentOf = new Map<string, string | undefined>()
  let viewId = tree.viewId ?? '', landscapeId = ''
  let stated: LearningUnitCoverageStatement | undefined = tree.coverage
  const report = (rule: ViewUnitRule, message: string, at: { unitId?: string; goalId?: string } = {}) =>
    findings.push({ rule, level: VIEW_UNIT_RULE_LEVELS[rule], viewId, ...at, message })
  const inView = (goal: G) => !tree.viewId || viewIdOf(goal) === tree.viewId
  /** The section a goal stands for: a structure goal of the view, or the goal the runtime marks for its unwrapped root. */
  const sectionOf = (goal: G): { nodeId: string; labelEn?: string } | undefined => {
    if (!(isViewStructureGoal(goal) || isMarkedAnchor(goal)) || !inView(goal)) return undefined
    const labelEn = goal.extendedData?.compositionLabelEn
    return { nodeId: nodeIdOf(goal), ...(text(labelEn) ? { labelEn } : {}) }
  }
  const onPath = new Set<string>()
  // The structure nodes of the view above the goal being visited, an elective one as `<node>#<extension>`.
  const path: string[] = []
  // The catalog clusters between the goal being visited and its nearest section.
  const clusters: string[] = []
  const targetNodeIds: Record<string, string[]> = {}
  const targetClusterIds: Record<string, string[]> = {}
  const targetOrder: string[] = []
  const listed = new Set<string>()
  const pathEntry = (goal: G, nodeId: string) => {
    const extension = goal.extendedData?.compositionExtensionId
    return typeof extension === 'string' ? `${nodeId}#${extension}` : nodeId
  }

  const visit = (id: string, unit: ProjectedViewUnit | undefined, treeParent: string | undefined) => {
    const goal = goals.get(id)
    if (!goal || onPath.has(id)) return
    onPath.add(id)
    try {
      visitGoal(id, goal, childrenOf(id).filter(child => goals.has(child)), unit, treeParent)
    } finally {
      onPath.delete(id)
    }
  }
  const visitGoal = (id: string, goal: G, children: readonly string[], unit: ProjectedViewUnit | undefined, treeParent: string | undefined) => {
    // A presentation folder (the Personal Curriculum's foundations, `personalCurriculumProjection.presentationOnly`) gives
    // no ownership: a goal that waits there has no unit, and the map shows it among the foundations (review finding F7).
    if (goal.personalCurriculumProjection?.presentationOnly) return
    const section = sectionOf(goal)
    if (section) {
      viewId ||= viewIdOf(goal)
      landscapeId ||= goal.landscapeId ?? ''
      const statement = goal.extendedData?.compositionLearningUnitCoverage
      if (statement === 'partial' || statement === 'complete') stated ??= statement
      const nodeId = section.nodeId
      if (!structureNodeIds.includes(nodeId)) structureNodeIds.push(nodeId)
      if (unitByGoal.has(id)) return
      const declaration = viewLearningUnitOf(goal)
      const own: ProjectedViewUnit = { id: nodeId, goalId: id, viewId: viewIdOf(goal) || viewId, landscapeId: goal.landscapeId ?? '',
        label: goal.title, ...(section.labelEn ? { labelEn: section.labelEn } : {}), ...(declaration ? { declaration } : {}),
        ...(unit ? { parentUnitId: unit.id } : {}), order: 0, after: [], ownGoalIds: [], childUnitIds: [], ancestry: [...path],
        ...(typeof goal.extendedData?.compositionExtensionId === 'string' ? { extensionId: goal.extendedData.compositionExtensionId } : {}),
        preparationGoalIds: Array.isArray(goal.extendedData?.compositionPreparationGoalIds)
          ? (goal.extendedData.compositionPreparationGoalIds as string[]).slice().sort() : [] }
      if (declaration) {
        const problems = [
          ...(SLUG.test(nodeId) ? [] : ['its id is not a lowercase slug']),
          ...(text(section.labelEn) ? [] : ['labelEn is missing']),
          ...(['promise', 'promiseEn'] as const).filter(field => !text(declaration[field])).map(field => `${field} is missing`),
          ...(REVISION.test(declaration.revision) ? [] : ['revision is not YYYY-MM-DD-vN']),
        ]
        for (const problem of problems) report('declaration', `Declared node ${nodeId}: ${problem}`, { unitId: nodeId })
      }
      unit?.childUnitIds.push(nodeId)
      treeParentOf.set(nodeId, treeParent)
      unitByGoal.set(id, own)
      units.push(own)
      path.push(pathEntry(goal, nodeId))
      const outer = clusters.splice(0)
      try {
        for (const child of children) visit(child, own, id)
      } finally {
        path.pop()
        clusters.push(...outer)
      }
      return
    }
    if (children.length > 0 && !(goal.type === 'atomic')) {
      clusters.push(id)
      try {
        for (const child of children) visit(child, unit, treeParent)
      } finally {
        clusters.pop()
      }
      return
    }
    // A catalog cluster left without children here (its atoms sit elsewhere in the view or are not offered)
    // groups nothing in this place and is no target.
    if (goal.type === 'cluster' || isViewStructureGoal(goal) || !isTarget(goal)) return
    if (!listed.has(id)) {
      listed.add(id)
      targetOrder.push(id)
    }
    targetNodeIds[id] ??= path.map(entry => entry.split('#')[0])
    targetClusterIds[id] ??= [...clusters]
    if (!unit) {
      outside.push(id)
      return
    }
    // Rule 3 (level 1): a goal is a target under at most one unit.
    const owner = ownerOf.get(id)
    if (owner !== undefined && owner !== unit.id) {
      report('onePlace', `Goal ${id} is a target under the units ${owner} and ${unit.id}`, { unitId: unit.id, goalId: id })
      return
    }
    if (owner === undefined) {
      ownerOf.set(id, unit.id)
      unit.ownGoalIds.push(id)
    }
  }
  for (const root of tree.roots) visit(root, undefined, undefined)

  // A section is a unit when it holds a target below it; sections without one leave no unit.
  // Bottom-up over the list in tree order (a unit after its parent), so no walk can follow a cycle.
  const kept = new Set<string>()
  for (const unit of [...units].reverse()) {
    if (unit.ownGoalIds.length > 0 || unit.childUnitIds.some(child => kept.has(child))) kept.add(unit.id)
  }
  units = units.filter(unit => kept.has(unit.id))
  for (const unit of units) unit.childUnitIds = unit.childUnitIds.filter(child => kept.has(child))

  // Rule 2 (level 3): one own orientation goal as the first child as authored, or the opening a learning
  // material binds; a unit with own goals and no opening is a valid unit with a finding.
  for (const unit of units) {
    const goal = goals.get(unit.goalId)!
    const openings = unit.ownGoalIds.filter(goalId => isOrientation(goals.get(goalId)!))
    const authored = goal.extendedData?.compositionFirstChild as AuthoredChild | null | undefined
    const candidate = authored === undefined ? childrenOf(unit.goalId).find(child => goals.has(child)) : openingCandidate(authored)
    const material = tree.materialOpening?.(goal)
    if (openings.length) unit.orientationGoalIds = openings
    if (openings.length === 1 && candidate === openings[0]) unit.openingGoalId = openings[0]
    else if (material !== undefined && unit.ownGoalIds.includes(material)) unit.openingGoalId = material
    else if (openings.length > 1) {
      report('opening', `Unit ${unit.id} has ${openings.length} own orientation goals; it has at most one opening`, { unitId: unit.id })
    } else if (openings.length === 1) {
      report('opening', `The opening ${openings[0]} of unit ${unit.id} is not its first child`, { unitId: unit.id, goalId: openings[0] })
    } else if (unit.ownGoalIds.length > 0) {
      report('opening', `Unit ${unit.id} has own goals but no opening (an own orientation goal as its first child)`, { unitId: unit.id })
    }
    // Level 3: the authored facts a unit of the linear algebra course carries.
    if (!unit.declaration) report('noPromise', `Unit ${unit.id} has no learning promise (no learningUnit object)`, { unitId: unit.id })
    if (!unit.labelEn && !unit.declaration) report('noEnglishLabel', `Unit ${unit.id} has no English label`, { unitId: unit.id })
  }

  // Order among the sibling units: tree order, and the parent's childOrder projected onto them.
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
    const byGoal = new Map(siblings.map(unit => [unit.goalId, unit]))
    for (const { source, target } of relations) {
      const later = byGoal.get(target), earlier = byGoal.get(source)
      if (later && earlier) later.after.push(earlier.id)
    }
  }
  const coverage: LearningUnitCoverageStatement = outside.length ? 'partial' : 'complete'
  // A view that states complete coverage leaves no atomic target outside its units (level 1: a false statement).
  if (stated === 'complete') {
    for (const goalId of new Set(outside)) report('coverage', `Goal ${goalId} lies under no section although the view states learningUnitCoverage "complete"`, { goalId })
  }
  for (const unit of units) unit.ownGoalIds.sort()
  return { viewId, landscapeId, coverage, ...(stated ? { statedCoverage: stated } : {}), units,
    goalIdsOutsideUnits: [...new Set(outside)].sort(), targetOrder, structureNodeIds, groupingGoalIds: [], targetNodeIds, targetClusterIds, findings }
}

/** The members of a view family: the views of one subject and Land, compared by rule 4. */
export interface ViewUnitFamilyMember {
  viewId: string
  landscapeId: string
  jurisdiction?: string
  /** The view's scope without its course profile; two members with equal keys and different profiles are merged for one learner. */
  profileMergeKey?: string
  courseProfile?: string
  viewFormatVersion?: string
  projection?: ViewUnitProjection
}

/**
 * Whether a unit shared by two views agrees: its label, parent, opening and order; its English label and its
 * declaration only where both views carry one (a missing one is a level 3 finding of its own view).
 */
const agrees = (unit: ProjectedViewUnit, other: ProjectedViewUnit) => {
  const both = { labelEn: !!unit.labelEn && !!other.labelEn, declaration: !!unit.declaration && !!other.declaration }
  const facts = (item: ProjectedViewUnit) => JSON.stringify({ label: item.label, ...(both.labelEn ? { labelEn: item.labelEn } : {}),
    ...(both.declaration ? { declaration: item.declaration } : {}), parentUnitId: item.parentUnitId ?? null,
    openingGoalId: item.openingGoalId ?? null, after: [...item.after].sort() })
  return facts(unit) === facts(other)
}

/** The targets of a unit's total scope: its own goals and those of its descendant units. */
const subtreeTargets = (projection: ViewUnitProjection, unitId: string): Set<string> => {
  const byId = new Map(projection.units.map(unit => [unit.id, unit]))
  const result = new Set<string>()
  // A reader never trusts that a structure is a tree: each unit is visited once.
  const seen = new Set<string>()
  const pending = [unitId]
  while (pending.length) {
    const unit = byId.get(pending.pop()!)
    if (!unit || seen.has(unit.id)) continue
    seen.add(unit.id)
    unit.ownGoalIds.forEach(goalId => result.add(goalId))
    unit.preparationGoalIds.forEach(goalId => result.add(goalId))
    pending.push(...unit.childUnitIds)
  }
  return result
}

/** The owner of every target of a view: its unit, or null for a target outside every section. */
const ownersOf = (projection: ViewUnitProjection) => new Map<string, string | null>([
  ...projection.goalIdsOutsideUnits.map(goalId => [goalId, null] as const),
  ...projection.units.flatMap(unit => unit.ownGoalIds.map(goalId => [goalId, unit.id] as const)),
])

/**
 * Rule 4, a level 2 finding since 3 December 2026 (never a refusal). The views of a subject and Land
 * (`landscapeId`, `scope.jurisdiction`) carry one format once one of them is 1.4. On node ids they share
 * they agree on the declaration and labels, the parent unit, the opening, the order of the sibling units
 * (their `after` and their relative place) and the owner of every goal that is a target in both, an owner
 * outside every unit included; own goals may differ by course profile. Two views merged for one learner
 * (equal scope but the course profile) differ in none of this (`merged`). Every section is a unit, so the
 * stand-in of an undeclared node (a goal outside every unit in one view, in that node's unit in the other)
 * occurs only where a section holds no target in one view.
 */
export function compareViewUnitFamily(members: readonly ViewUnitFamilyMember[]): ViewUnitFinding[] {
  const findings: ViewUnitFinding[] = []
  const families = new Map<string, ViewUnitFamilyMember[]>()
  for (const member of members) {
    const key = `${member.landscapeId}\u0000${member.jurisdiction ?? ''}`
    families.set(key, [...families.get(key) ?? [], member])
  }
  for (const family of families.values()) {
    if (family.some(member => member.viewFormatVersion === '1.4')) for (const member of family) {
      if (member.viewFormatVersion !== '1.4') findings.push({ rule: 'family', level: 2, viewId: member.viewId,
        message: `View ${member.viewId} has format ${member.viewFormatVersion ?? '1.0'}, but its family `
          + `(${member.landscapeId}, ${member.jurisdiction ?? 'no jurisdiction'}) carries format 1.4` })
    }
    const projected = family.filter(member => member.projection)
    for (let left = 0; left < projected.length; left++) for (let right = left + 1; right < projected.length; right++) {
      const a = projected[left], b = projected[right]
      const pa = a.projection!, pb = b.projection!
      const pair = `${a.viewId} / ${b.viewId}`
      const merged = a.profileMergeKey !== undefined && a.profileMergeKey === b.profileMergeKey && a.courseProfile !== b.courseProfile
      const unitsA = new Map(pa.units.map(unit => [unit.id, unit])), unitsB = new Map(pb.units.map(unit => [unit.id, unit]))
      for (const [id, unit] of unitsA) {
        const other = unitsB.get(id)
        if (other) {
          if (!agrees(unit, other)) findings.push({ rule: 'family', level: 2, viewId: b.viewId, unitId: id,
            message: `Unit ${id} differs between ${pair} in its declaration, labels, parent, opening or order` })
        }
      }
      // The relative place of two shared declared siblings agrees.
      for (const [id, unit] of unitsA) for (const [otherId, sibling] of unitsA) {
        if (id >= otherId || unit.parentUnitId !== sibling.parentUnitId) continue
        const x = unitsB.get(id), y = unitsB.get(otherId)
        if (!x || !y || x.parentUnitId !== y.parentUnitId || x.parentUnitId !== unit.parentUnitId) continue
        if (Math.sign(unit.order - sibling.order) !== Math.sign(x.order - y.order)) findings.push({ rule: 'family', level: 2, viewId: b.viewId,
          unitId: id, message: `Units ${id} and ${otherId} stand in a different order in ${pair}` })
      }
      // Two views merged for one learner place a shared unit alike: the same structure nodes above it, the same
      // extensions on them, and its own extension equal, or elective in one view and regular in the other with
      // nothing in the elective placement that the regular one lacks (else that content would enter the base).
      if (merged) for (const [id, unit] of unitsA) {
        const other = unitsB.get(id)
        if (!other) continue
        if (unit.ancestry.join('/') !== other.ancestry.join('/')) findings.push({ rule: 'family', level: 2, merged: true, viewId: b.viewId, unitId: id,
          message: `Unit ${id} lies under ${unit.ancestry.join(' / ') || 'the root'} in ${a.viewId} and under `
            + `${other.ancestry.join(' / ') || 'the root'} in ${b.viewId}, which are merged for one learner` })
        if (unit.extensionId && other.extensionId && unit.extensionId !== other.extensionId) findings.push({ rule: 'family', level: 2, merged: true,
          viewId: b.viewId, unitId: id, message: `Unit ${id} is extension ${unit.extensionId} in ${a.viewId} and ${other.extensionId} in ${b.viewId}` })
        if (!unit.extensionId === !other.extensionId) continue
        const [elective, regular] = unit.extensionId ? [pa, pb] : [pb, pa]
        const extra = [...subtreeTargets(elective, id)].filter(goalId => !subtreeTargets(regular, id).has(goalId))
        if (extra.length) findings.push({ rule: 'family', level: 2, merged: true, viewId: b.viewId, unitId: id,
          message: `Unit ${id} is elective in ${elective.viewId} and regular in ${regular.viewId}, but its elective placement `
            + `also holds ${extra.join(', ')}, which the merged base would then take in` })
      }
      // The owner of every shared target agrees, an owner outside every unit included. Only a view that is not merged
      // may leave a node undeclared (a stand-in): a goal it holds under that very node may belong to its unit elsewhere.
      const ownerA = ownersOf(pa), ownerB = ownersOf(pb)
      for (const [goalId, owner] of ownerB) {
        if (!ownerA.has(goalId)) continue
        const other = ownerA.get(goalId)!
        if (other === owner) continue
        const standInFor = (unit: string | null, units: Map<string, ProjectedViewUnit>, projection: ViewUnitProjection) =>
          unit !== null && !units.has(unit) && (projection.targetNodeIds[goalId] ?? []).includes(unit)
        const standIn = !merged && ((other === null && standInFor(owner, unitsA, pa)) || (owner === null && standInFor(other, unitsB, pb)))
        if (standIn) continue
        findings.push({ rule: 'family', level: 2, ...(merged ? { merged: true as const } : {}), viewId: b.viewId, ...(owner ? { unitId: owner } : {}), goalId,
          message: `Goal ${goalId} belongs to ${other === null ? 'no unit' : `unit ${other}`} in ${a.viewId} and to `
            + `${owner === null ? 'no unit' : `unit ${owner}`} in ${b.viewId}` })
      }
    }
  }
  return findings
}

/**
 * The units a learner of two merged course profiles sees, from the two views' units: every unit of either view,
 * its own goals the union of both. A goal that is a regular target of a unit in one view and a preparation there in
 * the other is a regular target of the merged unit, as the backend's merger decides
 * (`CourseProfileCompositionViewMerger.applyTargetDominantProjectionRole`). Where rule 4 is broken the merged units
 * stay a usable tree: each unit keeps the parent of the first view that carries it, and a unit whose parent differs
 * is a level 2 `family` finding.
 */
export function mergeViewUnitProjections(projections: readonly ViewUnitProjection[]): ViewUnitProjection {
  const viewId = `merged:${projections.map(projection => projection.viewId).join('+')}`
  const byId = new Map<string, ProjectedViewUnit>()
  const firstViewOf = new Map<string, string>()
  const units: ProjectedViewUnit[] = []
  const familyFindings: ViewUnitFinding[] = []
  // Per merged unit the goals that are a regular target in some view: a preparation of the other view does not win.
  const regularIn = new Map<string, Set<string>>()
  for (const projection of projections) for (const unit of projection.units) {
    const preparations = new Set(unit.preparationGoalIds)
    const regular = regularIn.get(unit.id) ?? new Set<string>()
    unit.ownGoalIds.filter(goalId => !preparations.has(goalId)).forEach(goalId => regular.add(goalId))
    regularIn.set(unit.id, regular)
    const known = byId.get(unit.id)
    if (!known) {
      const copy = { ...unit, ownGoalIds: [...unit.ownGoalIds], childUnitIds: [], after: [...unit.after],
        ...(unit.orientationGoalIds ? { orientationGoalIds: [...unit.orientationGoalIds] } : {}),
        ancestry: [...unit.ancestry], preparationGoalIds: [...unit.preparationGoalIds] }
      byId.set(unit.id, copy)
      firstViewOf.set(unit.id, projection.viewId)
      units.push(copy)
      continue
    }
    if ((known.parentUnitId ?? null) !== (unit.parentUnitId ?? null)) {
      const parent = (id: string | undefined) => id === undefined ? 'no parent unit' : `the parent ${id}`
      familyFindings.push({ rule: 'family', level: 2, merged: true, viewId, unitId: unit.id,
        message: `Unit ${unit.id} has ${parent(known.parentUnitId)} in ${firstViewOf.get(unit.id)} and ${parent(unit.parentUnitId)} in `
          + `${projection.viewId}, which are merged for one learner; the merged units keep ${parent(known.parentUnitId)}` })
    }
    known.ownGoalIds = [...new Set([...known.ownGoalIds, ...unit.ownGoalIds])].sort()
    // The merged unit holds the own orientation goals of both views: two different ones leave it without an opening,
    // whichever view merges first.
    const orientations = [...new Set([...known.orientationGoalIds ?? [], ...unit.orientationGoalIds ?? []])].sort()
    if (orientations.length) known.orientationGoalIds = orientations
    if (orientations.length > 1) delete known.openingGoalId
    known.preparationGoalIds = [...new Set([...known.preparationGoalIds, ...unit.preparationGoalIds])].sort()
    known.after = [...new Set([...known.after, ...unit.after])]
  }
  for (const unit of units) unit.preparationGoalIds = unit.preparationGoalIds.filter(goalId => !regularIn.get(unit.id)!.has(goalId))
  // Every unit has exactly one parent: its parent in the first view that carries it. That parent is a unit of the same
  // view, so the first view that carries the parent is that view or an earlier one, and within one view a parent lies
  // one level higher. Along a chain of parents the pair (index of the first view, depth in it) therefore falls strictly:
  // no chain returns to its start, and the merged units form a forest by construction. Children, places among the
  // siblings, `after` and the ancestry are derived from that one parent, never united from both views.
  const siblings = new Map<string | undefined, ProjectedViewUnit[]>()
  for (const unit of units) siblings.set(unit.parentUnitId, [...siblings.get(unit.parentUnitId) ?? [], unit])
  // Places among siblings follow the first view, then the units only the later views have.
  for (const group of siblings.values()) group.forEach((unit, index) => { unit.order = index })
  for (const unit of units) {
    unit.childUnitIds = (siblings.get(unit.id) ?? []).map(child => child.id)
    const peers = new Set((siblings.get(unit.parentUnitId) ?? []).map(peer => peer.id))
    unit.after = unit.after.filter(id => id !== unit.id && peers.has(id))
  }
  // The list itself is in tree order (a unit before its children, siblings in their places), as for one view. The walk
  // visits each unit once even if a parent chain were cyclic; a unit it cannot reach keeps its place at the end.
  const inTreeOrder: ProjectedViewUnit[] = []
  const placed = new Set<string>()
  const pending = [...(siblings.get(undefined) ?? [])].reverse()
  while (pending.length) {
    const unit = pending.pop()!
    if (placed.has(unit.id)) continue
    placed.add(unit.id)
    inTreeOrder.push(unit)
    pending.push(...[...(siblings.get(unit.id) ?? [])].reverse())
  }
  for (const unit of units) if (!placed.has(unit.id)) inTreeOrder.push(unit)
  // The ancestry continues the parent's merged ancestry with the structure nodes between parent and unit in the unit's view.
  for (const unit of inTreeOrder) {
    const parent = unit.parentUnitId === undefined ? undefined : byId.get(unit.parentUnitId)
    if (!parent || !placed.has(parent.id)) continue
    const at = unit.ancestry.findIndex(entry => entry.split('#')[0] === parent.id)
    unit.ancestry = [...parent.ancestry, ...at >= 0 ? unit.ancestry.slice(at) : [parent.id]]
  }
  units.splice(0, units.length, ...inTreeOrder)
  const owned = new Set(units.flatMap(unit => unit.ownGoalIds))
  const statements = projections.map(projection => projection.statedCoverage)
  const outside = [...new Set(projections.flatMap(projection => projection.goalIdsOutsideUnits))].filter(id => !owned.has(id)).sort()
  const targetOrder = mergedTargetOrder(projections, units, outside)
  return {
    viewId,
    landscapeId: projections[0]?.landscapeId ?? '',
    coverage: outside.length ? 'partial' : 'complete',
    ...(statements.every(statement => statement === 'complete') ? { statedCoverage: 'complete' as const }
      : statements.some(statement => statement) ? { statedCoverage: 'partial' as const } : {}),
    units,
    goalIdsOutsideUnits: outside,
    ...(targetOrder ? { targetOrder } : {}),
    structureNodeIds: [...new Set(projections.flatMap(projection => projection.structureNodeIds))],
    groupingGoalIds: [...new Set(projections.flatMap(projection => projection.groupingGoalIds))],
    targetNodeIds: Object.assign({}, ...projections.map(projection => projection.targetNodeIds)) as Record<string, string[]>,
    targetClusterIds: Object.assign({}, ...projections.map(projection => projection.targetClusterIds)) as Record<string, string[]>,
    findings: [...projections.flatMap(projection => projection.findings), ...familyFindings],
  }
}

/**
 * The order of the merged tree's targets, depth first, as the backend's merger lists the children of a merged section:
 * the first view's children in its order, then the children only a later view has, in that view's order. A section's
 * place among its siblings is the place of its first target in that view (a view lists a section's targets together).
 * Undefined when a view carries no order.
 */
function mergedTargetOrder(projections: readonly ViewUnitProjection[], units: readonly ProjectedViewUnit[], outside: readonly string[]) {
  if (projections.some(projection => !projection.targetOrder)) return undefined
  type Slot = { kind: 'goal' | 'unit'; id: string; key: [number, number] }
  const views = projections.map(projection => {
    const rank = new Map(projection.targetOrder!.map((goalId, index) => [goalId, index] as const))
    const unitById = new Map(projection.units.map(unit => [unit.id, unit]))
    // The rank of a section: its first target in this view (bottom-up, children after their parent in the list).
    const first = new Map<string, number>()
    for (const unit of [...projection.units].reverse()) {
      first.set(unit.id, Math.min(Number.MAX_SAFE_INTEGER, ...unit.ownGoalIds.map(goalId => rank.get(goalId) ?? Number.MAX_SAFE_INTEGER),
        ...unit.childUnitIds.map(child => first.get(child) ?? Number.MAX_SAFE_INTEGER)))
    }
    return { rank, unitById, first, outside: new Set(projection.goalIdsOutsideUnits) }
  })
  const keyOf = (find: (view: typeof views[number]) => number | undefined): [number, number] => {
    for (const [index, view] of views.entries()) {
      const value = find(view)
      if (value !== undefined) return [index, value]
    }
    return [views.length, Number.MAX_SAFE_INTEGER]
  }
  const slotsOf = (unit: ProjectedViewUnit | undefined): Slot[] => {
    const goals = unit ? unit.ownGoalIds : outside
    const children = unit ? unit.childUnitIds : units.filter(candidate => candidate.parentUnitId === undefined).map(candidate => candidate.id)
    return [
      ...goals.map((goalId): Slot => ({ kind: 'goal', id: goalId, key: keyOf(view => (unit ? view.unitById.get(unit.id)?.ownGoalIds.includes(goalId)
        : view.outside.has(goalId)) ? view.rank.get(goalId) : undefined) })),
      ...children.map((childId): Slot => ({ kind: 'unit', id: childId, key: keyOf(view => view.unitById.has(childId)
        && (view.unitById.get(childId)!.parentUnitId ?? null) === (unit?.id ?? null) ? view.first.get(childId) : undefined) })),
    ].sort((left, right) => left.key[0] - right.key[0] || left.key[1] - right.key[1] || (left.id < right.id ? -1 : left.id > right.id ? 1 : 0))
  }
  const byId = new Map(units.map(unit => [unit.id, unit]))
  const order: string[] = [], listed = new Set<string>(), visited = new Set<string>()
  const visit = (unit: ProjectedViewUnit | undefined) => {
    for (const slot of slotsOf(unit)) {
      if (slot.kind === 'goal') {
        if (!listed.has(slot.id)) {
          listed.add(slot.id)
          order.push(slot.id)
        }
      } else if (!visited.has(slot.id) && byId.has(slot.id)) {
        visited.add(slot.id)
        visit(byId.get(slot.id))
      }
    }
  }
  visit(undefined)
  return order
}

/**
 * The units of a view in the course model of the unit validator: `programUnits`, `goalPlacements`,
 * `learningUnitCoverage` (the derived value). A section without a `learningUnit` object carries no
 * promise and no revision; the validator reads such a model with `viewProjection` and leaves these
 * fields to the view rules (level 3).
 */
export function viewUnitsAsCourse(projection: ViewUnitProjection) {
  return {
    landscapeId: projection.landscapeId,
    programUnits: projection.units.map(unit => ({
      id: unit.id, kind: 'learningUnit', label: unit.label, ...(unit.labelEn ? { labelEn: unit.labelEn } : {}),
      ...(unit.declaration ? { promise: unit.declaration.promise, promiseEn: unit.declaration.promiseEn, revision: unit.declaration.revision } : {}),
      ...(unit.parentUnitId !== undefined ? { parentUnitId: unit.parentUnitId } : {}),
      order: unit.order, ...(unit.after.length ? { after: [...unit.after] } : {}),
    })),
    goalPlacements: projection.units.flatMap(unit => unit.ownGoalIds.map(goalId => ({ goalId, unitId: unit.id, relation: 'own' }))),
    learningUnitCoverage: projection.coverage,
  }
}
