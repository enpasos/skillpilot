// SPDX-License-Identifier: Apache-2.0
/**
 * Learning units declared on the catalog clusters of a course landscape (Product Owner, 1 December 2026;
 * docs/dev/course-units-on-clusters-concept-2026-12-01.md). A cluster becomes a unit through one object,
 * as a structure node of a composition view 1.4 does:
 *
 *   { "id": "…", "type": "cluster", "title": "Was die Elimination zeigt", "titleEn": "What elimination reveals",
 *     "learningUnit": { "promise": "…", "promiseEn": "…", "revision": "2026-11-30-v1", "after": ["…"] } }
 *
 * Everything else is read from the catalog, in the shape of a course unit (`programUnits` entry with its
 * `own` placements), so that the unit validator, the learner map, the goal tree and the goal book read one
 * course model (`catalogUnitsAsCourse`, as `viewUnitsAsCourse` does for views):
 *
 *   id                   the cluster's goal ID, for focus and card scope alike
 *   label, labelEn       the cluster's `title` and `titleEn`
 *   parentUnitId         the nearest enclosing cluster with `learningUnit`
 *   order, after         the position among the declared siblings in `contains` order; the declared `after`
 *                        (goal IDs of sibling units, order only, B9)
 *   own goals            the atomic goals under the cluster and under no deeper declared cluster, in `contains`
 *                        order (never sorted by ID)
 *   opening              the unit's one own orientation goal, its first child (a building block may have none)
 *
 * It also checks the rules of the declaration: the object itself, connected (a declared cluster has at most one
 * parent in its landscape; inside a unit its parent is declared, and the topmost declared clusters are siblings),
 * opening (a folder, a unit with child units, opens with its one own orientation goal as its first child),
 * building block (a unit without child units has one closing task that examines exactly its at most
 * `BUILDING_BLOCK_MAX_GOALS` learning goals, `examData.coveredGoalIds`) and one place (every path from a declared
 * cluster to a goal reaches the same owning unit). A present empty `after` is refused by the unit validator (`LU-ORDER`).
 */
import { isOrientationGoal } from '../goalTypes'
import type { GoalPlacement, ProgramUnit } from '../landscapeTypes'
import { atomicGoalKind } from './taskUnitPlacement'

export interface CatalogLearningUnitDeclaration {
  promise: string
  promiseEn: string
  /** Dated revision of the unit definition, `YYYY-MM-DD-vN`. */
  revision: string
  /** Goal IDs of the sibling unit clusters this unit comes after (B9: order only); absent declares no order. */
  after?: string[]
}

export type CatalogUnitRule = 'declaration' | 'connected' | 'opening' | 'buildingBlock' | 'onePlace' | 'bothForms'

/** The most learning goals (own ordinary goals) a building block holds besides its closing task. */
export const BUILDING_BLOCK_MAX_GOALS = 8

export interface CatalogUnitFinding {
  rule: CatalogUnitRule
  landscapeId: string
  unitId?: string
  goalId?: string
  message: string
}

/** One unit declared on a catalog cluster, in the shape of a course unit. */
export interface ProjectedCatalogUnit {
  /** The cluster's goal ID: the unit's only ID. */
  id: string
  label: string
  labelEn?: string
  declaration: CatalogLearningUnitDeclaration
  parentUnitId?: string
  /** Place among the declared siblings, in `contains` order. */
  order: number
  /** As declared; absent when the cluster declares no order. */
  after?: unknown
  /** In `contains` order. */
  ownGoalIds: string[]
  openingGoalId?: string
  childUnitIds: string[]
}

export interface CatalogUnitProjection {
  landscapeId: string
  /** In tree order (pre-order), parents before their children. */
  units: ProjectedCatalogUnit[]
  /** Atomic goals that lie under no declared cluster. */
  goalIdsOutsideUnits: string[]
  findings: CatalogUnitFinding[]
}

type CatalogGoal = {
  id: string
  title?: unknown
  titleEn?: unknown
  type?: unknown
  contains?: readonly unknown[] | null
  semanticKind?: unknown
  nodeKind?: unknown
  tags?: readonly unknown[] | null
  examData?: { coveredGoalIds?: unknown } | null
  extendedData?: Record<string, unknown> | null
  learningUnit?: unknown
}

export interface CatalogUnitLandscape {
  landscapeId: string
  goals?: readonly CatalogGoal[] | null
}

const DECLARATION_FIELDS = new Set(['promise', 'promiseEn', 'revision', 'after'])
const REVISION = /^[0-9]{4}-[0-9]{2}-[0-9]{2}-v[1-9][0-9]*$/u
const text = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0
const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

/** Whether any goal of the landscape carries a `learningUnit` declaration. */
export function declaresCatalogLearningUnits(landscape: { goals?: readonly { learningUnit?: unknown }[] | null } | null | undefined): boolean {
  return Array.isArray(landscape?.goals) && landscape.goals.some(goal => isObject(goal) && goal.learningUnit !== undefined && goal.learningUnit !== null)
}

const orientation = (goal: CatalogGoal): boolean => isOrientationGoal({
  semanticKind: typeof goal.semanticKind === 'string' ? goal.semanticKind as never : undefined,
  tags: Array.isArray(goal.tags) ? goal.tags.filter((tag): tag is string => typeof tag === 'string') : [],
})
/** The kind of an atomic goal, as the unit validator and the backend read it. */
const kindOf = (goal: CatalogGoal) => atomicGoalKind({
  nodeKind: typeof goal.nodeKind === 'string' ? goal.nodeKind as never : undefined,
  semanticKind: typeof goal.semanticKind === 'string' ? goal.semanticKind as never : undefined,
  examData: goal.examData as never,
  extendedData: goal.extendedData ?? undefined,
  tags: Array.isArray(goal.tags) ? goal.tags.filter((tag): tag is string => typeof tag === 'string') : [],
})

/** The units declared on the clusters of one landscape, with the findings of the declaration rules. */
export function projectCatalogLearningUnits(landscape: CatalogUnitLandscape): CatalogUnitProjection {
  const landscapeId = landscape.landscapeId
  const findings: CatalogUnitFinding[] = []
  const report = (rule: CatalogUnitRule, message: string, at: { unitId?: string; goalId?: string } = {}) =>
    findings.push({ rule, landscapeId, ...at, message })
  const goals = new Map<string, CatalogGoal>()
  for (const goal of Array.isArray(landscape.goals) ? landscape.goals : []) {
    if (isObject(goal) && typeof goal.id === 'string' && !goals.has(goal.id)) goals.set(goal.id, goal as CatalogGoal)
  }
  if (![...goals.values()].some(goal => goal.learningUnit !== undefined && goal.learningUnit !== null)) {
    return { landscapeId, units: [], goalIdsOutsideUnits: [], findings }
  }
  const resolve = (ref: unknown): string | undefined => {
    if (typeof ref !== 'string') return undefined
    if (goals.has(ref)) return ref
    const local = ref.slice(ref.indexOf(':') + 1)
    return ref.includes(':') && goals.has(local) ? local : undefined
  }
  const childrenOf = new Map<string, string[]>()
  const parentsOf = new Map<string, string[]>()
  for (const [id, goal] of goals) {
    const children = (Array.isArray(goal.contains) ? goal.contains : []).map(resolve).filter((child): child is string => child !== undefined)
    childrenOf.set(id, children)
    for (const child of children) parentsOf.set(child, [...parentsOf.get(child) ?? [], id])
  }

  // The declaration object and its cluster.
  const declarations = new Map<string, CatalogLearningUnitDeclaration>()
  for (const [id, goal] of goals) {
    if (goal.learningUnit === undefined || goal.learningUnit === null) continue
    const value = goal.learningUnit
    if (!isObject(value)) {
      report('declaration', `Goal ${id}: learningUnit is not an object`, { unitId: id })
      continue
    }
    if (!childrenOf.get(id)!.length) {
      report('declaration', `Goal ${id} declares learningUnit but is no cluster of landscape ${landscapeId}`, { unitId: id })
      continue
    }
    for (const field of Object.keys(value).filter(field => !DECLARATION_FIELDS.has(field)).sort()) {
      report('declaration', `Unit ${id}: field learningUnit.${field} is not part of the declaration`, { unitId: id })
    }
    const parents = parentsOf.get(id) ?? []
    if (parents.length > 1) {
      // Rule connected: a cluster in two `contains` cannot be a unit; its goals would have two parents.
      report('connected', `Unit ${id} lies in the contains of ${parents.length} goals (${parents.join(', ')}); `
        + 'a declared cluster has at most one parent in its landscape', { unitId: id })
      continue
    }
    declarations.set(id, {
      promise: typeof value.promise === 'string' ? value.promise : '',
      promiseEn: typeof value.promiseEn === 'string' ? value.promiseEn : '',
      revision: typeof value.revision === 'string' ? value.revision : '',
      ...(value.after !== undefined ? { after: value.after as string[] } : {}),
    })
    const problems = [
      ...(['promise', 'promiseEn'] as const).filter(field => !text(value[field])).map(field => `learningUnit.${field} is missing`),
      ...(typeof value.revision === 'string' && REVISION.test(value.revision) ? [] : ['learningUnit.revision is not YYYY-MM-DD-vN']),
    ]
    for (const problem of problems) report('declaration', `Unit ${id}: ${problem}`, { unitId: id })
  }

  const units: ProjectedCatalogUnit[] = []
  const unitById = new Map<string, ProjectedCatalogUnit>()
  const treeParentOf = new Map<string, string | undefined>()
  const ownerOf = new Map<string, string>()
  const reachedOutside = new Set<string>()
  const visited = new Set<string>()
  const onPath = new Set<string>()
  const visit = (id: string, unit: ProjectedCatalogUnit | undefined, treeParent: string | undefined) => {
    const goal = goals.get(id)
    if (!goal || onPath.has(id)) return
    const key = `${id}\u0000${unit?.id ?? ''}`
    if (visited.has(key)) return
    visited.add(key)
    onPath.add(id)
    try {
      const children = childrenOf.get(id)!
      const declaration = declarations.get(id)
      if (declaration) {
        const known = unitById.get(id)
        if (known) {
          // A declared cluster reached again on another path: rule one place holds for units too.
          if (known.parentUnitId !== unit?.id) {
            report('onePlace', `Unit ${id} lies under ${known.parentUnitId ?? 'no unit'} and under ${unit?.id ?? 'no unit'}`, { unitId: id })
          }
          return
        }
        const labelEn = goal.titleEn
        const declared: ProjectedCatalogUnit = { id, label: text(goal.title) ? goal.title : '', ...(text(labelEn) ? { labelEn } : {}),
          declaration, ...(unit ? { parentUnitId: unit.id } : {}), order: 0,
          ...(declaration.after !== undefined ? { after: declaration.after } : {}), ownGoalIds: [], childUnitIds: [] }
        // Rule connected, as for views: inside a unit the parent of a declared cluster is declared.
        if (unit && treeParent !== unit.id) {
          report('connected', `Unit ${id} lies inside unit ${unit.id} under the undeclared cluster ${treeParent}; `
            + 'the parent of a declared cluster is declared', { unitId: id })
        }
        unit?.childUnitIds.push(id)
        treeParentOf.set(id, treeParent)
        unitById.set(id, declared)
        units.push(declared)
        for (const child of children) visit(child, declared, id)
        // Rule opening (view format 1.4): at most one own orientation goal, as the first child, and one in a folder
        // (a unit with child units).
        const openings = declared.ownGoalIds.filter(goalId => orientation(goals.get(goalId)!))
        if (openings.length > 1) {
          report('opening', `Unit ${id} has ${openings.length} own orientation goals; it has at most one opening`, { unitId: id })
        } else if (openings.length === 1 && children[0] !== openings[0]) {
          report('opening', `The opening ${openings[0]} of unit ${id} is not its first child`, { unitId: id, goalId: openings[0] })
        } else if (openings.length === 0 && declared.childUnitIds.length > 0) {
          report('opening', `Unit ${id} has child units but no opening (an own orientation goal as its first child)`, { unitId: id })
        } else if (openings.length === 1) declared.openingGoalId = openings[0]
        // Rule building block, in place of the opening for a unit without child units: one closing task that
        // examines exactly the unit's learning goals, of which it has at most BUILDING_BLOCK_MAX_GOALS.
        if (declared.childUnitIds.length === 0) {
          const ofKind = (kind: string) => declared.ownGoalIds.filter(goalId => kindOf(goals.get(goalId)!) === kind)
          const tasks = ofKind('assessment'), learningGoals = ofKind('ordinary')
          if (learningGoals.length > BUILDING_BLOCK_MAX_GOALS) {
            report('buildingBlock', `Building block ${id} has ${learningGoals.length} learning goals; it has at most ${BUILDING_BLOCK_MAX_GOALS}`,
              { unitId: id })
          }
          if (tasks.length !== 1) {
            report('buildingBlock', `Building block ${id} has ${tasks.length} own closing tasks; it has exactly one`, { unitId: id })
          } else {
            const declaredCoverage = goals.get(tasks[0])!.examData?.coveredGoalIds ?? []
            const covered = Array.isArray(declaredCoverage) ? declaredCoverage.map(ref => resolve(ref) ?? String(ref)) : []
            const missing = learningGoals.filter(goalId => !covered.includes(goalId))
            const beyond = [...new Set(covered.filter(goalId => !learningGoals.includes(goalId)))]
            if (!Array.isArray(declaredCoverage) || missing.length || beyond.length) {
              report('buildingBlock', `The closing task ${tasks[0]} of building block ${id} does not examine exactly its learning goals `
                + `(examData.coveredGoalIds)${missing.length ? `; missing ${missing.join(', ')}` : ''}${beyond.length ? `; beyond them ${beyond.join(', ')}` : ''}`
                + `${Array.isArray(declaredCoverage) ? '' : '; coveredGoalIds is not a list'}`, { unitId: id, goalId: tasks[0] })
            }
          }
        }
        return
      }
      if (children.length > 0) {
        for (const child of children) visit(child, unit, id)
        return
      }
      if (!unit) {
        reachedOutside.add(id)
        return
      }
      // Rule one place: every path from a declared cluster to a goal reaches the same owning unit.
      const owner = ownerOf.get(id)
      if (owner !== undefined && owner !== unit.id) {
        report('onePlace', `Goal ${id} is an own goal of the units ${owner} and ${unit.id}`, { unitId: unit.id, goalId: id })
        return
      }
      if (owner === undefined) {
        ownerOf.set(id, unit.id)
        unit.ownGoalIds.push(id)
      }
    } finally {
      onPath.delete(id)
    }
  }
  const roots = [...goals.keys()].filter(id => !(parentsOf.get(id)?.length))
  for (const root of roots) visit(root, undefined, undefined)

  // Order among the declared siblings: their place in `contains` order.
  const siblings = new Map<string | undefined, ProjectedCatalogUnit[]>()
  for (const unit of units) siblings.set(unit.parentUnitId, [...siblings.get(unit.parentUnitId) ?? [], unit])
  for (const group of siblings.values()) group.forEach((unit, index) => { unit.order = index })
  // Rule connected, second half: the topmost declared clusters are siblings.
  const topParents = new Set(units.filter(unit => unit.parentUnitId === undefined).map(unit => treeParentOf.get(unit.id)))
  if (topParents.size > 1) {
    report('connected', `The topmost declared clusters lie under ${topParents.size} different goals `
      + `(${[...topParents].map(id => id ?? '(root)').join(', ')}); they are siblings`)
  }
  return { landscapeId, units, goalIdsOutsideUnits: [...reachedOutside].filter(id => !ownerOf.has(id)), findings }
}

/** The units of a catalog in the course model of the unit validator: `programUnits` and `own` `goalPlacements`. */
export function catalogUnitsAsCourse(projection: CatalogUnitProjection): { programUnits: ProgramUnit[]; goalPlacements: GoalPlacement[] } {
  return {
    programUnits: projection.units.map(unit => ({
      // A missing English title stays missing: readers fall back to the label, and the validator reports it.
      id: unit.id, kind: 'learningUnit' as const, label: unit.label, ...(unit.labelEn !== undefined ? { labelEn: unit.labelEn } : {}),
      promise: unit.declaration.promise, promiseEn: unit.declaration.promiseEn, revision: unit.declaration.revision,
      ...(unit.parentUnitId !== undefined ? { parentUnitId: unit.parentUnitId } : {}),
      order: unit.order, ...(unit.after !== undefined ? { after: unit.after as string[] } : {}),
    })),
    goalPlacements: projection.units.flatMap(unit => unit.ownGoalIds.map(goalId => ({ goalId, unitId: unit.id, relation: 'own' as const }))),
  }
}

type CourseModelSource = CatalogUnitLandscape & { programUnits?: readonly unknown[] | null; goalPlacements?: readonly unknown[] | null }

/** The course model of a landscape in either form, as every reader reads it. */
export interface CourseModel {
  programUnits: unknown[]
  goalPlacements: unknown[]
  /** The units declared on clusters, when the landscape declares any. */
  catalogUnits?: CatalogUnitProjection
  /**
   * The landscape declares units on its clusters and also carries a learning unit or an `own` placement of the old
   * form. The old learning-unit layer is then left out of the model, as the backend leaves it out; the unit validator
   * refuses the landscape.
   */
  mixedForms: boolean
}

/**
 * The course model of a landscape: the old form as authored, or, where the landscape declares a unit on a cluster,
 * the authored placement layer without its learning units and `own` placements (calendar units and their
 * placements stay) plus the units read from the clusters. The Cockpit, the tools and the unit validator read this
 * one model, and the backend reads the same (`DeclaredCourseUnits`).
 */
export function courseModelOf(landscape: CourseModelSource): CourseModel {
  const authoredUnits = Array.isArray(landscape.programUnits) ? [...landscape.programUnits] : []
  const authoredPlacements = Array.isArray(landscape.goalPlacements) ? [...landscape.goalPlacements] : []
  if (!declaresCatalogLearningUnits(landscape)) return { programUnits: authoredUnits, goalPlacements: authoredPlacements, mixedForms: false }
  const isOldUnit = (unit: unknown) => isObject(unit) && unit.kind === 'learningUnit'
  const oldUnitIds = new Set(authoredUnits.filter(isOldUnit).map(unit => (unit as { id?: unknown }).id))
  const isOldPlacement = (placement: unknown) => isObject(placement)
    && (placement.relation === 'own' || oldUnitIds.has(placement.unitId))
  const catalogUnits = projectCatalogLearningUnits(landscape)
  const course = catalogUnitsAsCourse(catalogUnits)
  return {
    programUnits: [...authoredUnits.filter(unit => !isOldUnit(unit)), ...course.programUnits],
    goalPlacements: [...authoredPlacements.filter(placement => !isOldPlacement(placement)), ...course.goalPlacements],
    catalogUnits,
    mixedForms: authoredUnits.some(isOldUnit) || authoredPlacements.some(isOldPlacement),
  }
}

/**
 * The landscape with the course model of `courseModelOf` as its `programUnits` and `goalPlacements`. A landscape
 * without a declaration on a cluster is returned unchanged.
 */
export function withCatalogLearningUnits<L extends CourseModelSource>(landscape: L): L {
  if (!declaresCatalogLearningUnits(landscape)) return landscape
  const model = courseModelOf(landscape)
  return { ...landscape, programUnits: model.programUnits, goalPlacements: model.goalPlacements }
}
