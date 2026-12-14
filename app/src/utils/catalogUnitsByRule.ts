// SPDX-License-Identifier: Apache-2.0
/**
 * Units of a Gymnasium subject delivered without a view (Product Owner, 3 December 2026: every subject of the
 * Gymnasium belongs to phase 1; the rule decided by Claude under his blanket approval). Where the learner's Land and
 * stage have no composition view for a subject, the backend delivers the subject's catalog as its cluster tree
 * (`LearnerService`: `findLearnerScopeView` finds nothing, `addFilteredLandscapeGoalIds` adds every goal that passes the
 * subject's course filter and the Land's coverage). The catalog is then the structure:
 *
 *   1. Clusters are units. Every catalog cluster with a regular target below it is a learning unit, with no entry in
 *      the catalog, exactly as a section of a view is one: id and focus id the cluster's goal ID, label and English
 *      label its `title` and `titleEn`, parent the nearest cluster above, own goals the atomic goals directly under it,
 *      opening its own orientation goal as first child (a unit without one is valid), board order by `boardOrder.ts`.
 *   2. One place. A goal or cluster that the catalog places several times keeps one place: where one of its places lies
 *      below another, the lowest one; otherwise the first in catalog order (a depth-first walk from the subject's root
 *      in `contains` order). Its other places are not part of the learner's tree. So no target lies under two units,
 *      and unit coverage is complete by construction. A cluster those places leave without children holds no goal and
 *      is no unit; the Cockpit does not show it, as it does not show a section the task rule leaves without a goal (a
 *      display rule of the Cockpit only: the backend keeps such a cluster, and it stays addressable here). A focus on
 *      either displays the nearest shown cluster above (`shownCatalogClustersAbove`, decision R13 of the rework).
 *   3. Tasks. The rule that a task belongs to the unit of what it examines (`taskUnitPlacement.ts`) applies as reworked,
 *      the clusters being its sections: several moved tasks keep the order of the learner's tree before the rule (R5),
 *      their rank among the moved tasks is runtime-only (`MOVED_TASK_RANK`, R10). A unit that takes no moved task (R2: a
 *      declared unit, or one a learning material binds) does not occur here: the rule leaves out every catalog that
 *      declares units of its own, no Gymnasium cluster carries a learning unit, and no material binds a cluster by rule.
 *
 * This is no third unit model. The rule marks each cluster of the one-place tree as a section of a view by rule
 * (`compositionViewId` `catalog-units:<landscapeId>`, `compositionAnchorNodeId` its own goal ID, the mark the runtime
 * already sets on a canonical goal that stands for a view's unwrapped root), so the one projection of
 * `compositionViewUnits.ts` reads the units, the task rule moves the tasks, and the learner map and tree draw them. The
 * mark never changes an ID, `requires`, mastery or a stored field; a cluster keeps its focus ID.
 *
 * Where it applies: a Gymnasium subject catalog (framework `canonical-gymnasium-*`, not the overview root) that declares
 * no unit of its own, delivered without a view (the Cockpit: the view lookup answered "no view", HTTP 204). Not inside
 * a view (a catalog cluster below a section stays an ordinary group), not in a landscape whose clusters declare units
 * (the linear algebra course, `catalogLearningUnits.ts`), not to the `programUnits` of Mathematics and Physics.
 */
import type { UiGoal } from '../goalTypes'
import { isOrientationGoal } from '../goalTypes'
import type { LandscapeEntry } from '../hooks/useLandscapes'
import { declaresCatalogLearningUnits } from './catalogLearningUnits'
import { applyPersonalCurriculumProjection } from './compositionViewRuntime'
import { projectViewLearningUnits, type ViewUnitProjection } from './compositionViewUnits'
import { CANONICAL_GYMNASIUM_ROOT_ID, isRepositoryGymnasiumFramework } from './curriculumDisplay'
import { normalizeLearnerProjectedEntries } from './learnerTreeProjection'
import { placeTasksInLearnerTree, shownSectionsAbove, type TaskUnitTreeOptions } from './taskUnitPlacement'

/** The view ID of the units by rule of one catalog: `catalog-units:<landscapeId>`. */
export const CATALOG_UNITS_VIEW_PREFIX = 'catalog-units:'
export const catalogUnitsViewId = (landscapeId: string) => `${CATALOG_UNITS_VIEW_PREFIX}${landscapeId}`

type MarkedGoal = Pick<UiGoal, 'extendedData'> | undefined

/** A catalog cluster that the rule marks as a section of its subject's units by rule. */
export const isCatalogUnitByRule = (goal: MarkedGoal): boolean =>
  !!goal && typeof goal.extendedData?.compositionViewId === 'string'
  && goal.extendedData.compositionViewId.startsWith(CATALOG_UNITS_VIEW_PREFIX)
  && typeof goal.extendedData.compositionAnchorNodeId === 'string'

type CatalogMeta = { landscapeId?: unknown; frameworkId?: unknown; goals?: readonly { learningUnit?: unknown }[] | null }

/** Whether the rule applies to a landscape when it is delivered without a view: a Gymnasium subject without own units. */
export function catalogUnitsApply(meta: CatalogMeta | null | undefined): boolean {
  if (!meta || typeof meta.landscapeId !== 'string' || typeof meta.frameworkId !== 'string') return false
  return isRepositoryGymnasiumFramework(meta.frameworkId) && meta.frameworkId !== 'canonical-gymnasium-overview'
    && meta.landscapeId !== CANONICAL_GYMNASIUM_ROOT_ID && !declaresCatalogLearningUnits(meta)
}

/** A goal or cluster the catalog places more than once, and the place it keeps. */
export interface CatalogSecondPlace {
  goalId: string
  /** The parent whose place it keeps. */
  keptParentId: string
  /** The parents whose places are not part of the learner's tree, in catalog order. */
  droppedParentIds: string[]
  /** `lowest`: one place lies below the others; `first`: of places none of which lies below another, the first. */
  by: 'lowest' | 'first'
  cluster: boolean
}

export interface CatalogOnePlaceTree {
  /** Every node of the tree in catalog order (a depth-first walk from the roots in `contains` order). */
  order: string[]
  /** The children each node keeps, in `contains` order; a node absent here keeps its `contains`. */
  children: Map<string, string[]>
  secondPlaces: CatalogSecondPlace[]
  /** Clusters that the dropped places leave without children (bottom-up): no unit, not shown by the Cockpit. */
  emptiedClusterIds: string[]
  /** Per emptied cluster, the nearest cluster above it that keeps children (along the places kept); null: none. */
  shownAbove: Map<string, string | null>
}

/**
 * Rule 2 on a catalog tree: one place for every goal and cluster. `childrenOf` gives the children in `contains` order.
 * Pure; the parents of a node are compared on the delivered tree, before any place is dropped.
 */
export function catalogOnePlace(roots: readonly string[], childrenOf: (id: string) => readonly string[],
  isCluster: (id: string) => boolean = () => false): CatalogOnePlaceTree {
  const position = new Map<string, number>()
  const order: string[] = []
  const parents = new Map<string, string[]>()
  const onPath = new Set<string>()
  const walk = (id: string) => {
    if (position.has(id) || onPath.has(id)) return
    position.set(id, order.length)
    order.push(id)
    onPath.add(id)
    for (const child of new Set(childrenOf(id))) {
      if (onPath.has(child)) continue
      parents.set(child, [...parents.get(child) ?? [], id])
      walk(child)
    }
    onPath.delete(id)
  }
  roots.forEach(walk)
  // The ancestors of a node on the delivered tree (every place), memoized; a reader never trusts that it is acyclic.
  const ancestorsMemo = new Map<string, Set<string>>()
  const ancestors = (id: string, trail: ReadonlySet<string> = new Set()): Set<string> => {
    const known = ancestorsMemo.get(id)
    if (known) return known
    const result = new Set<string>()
    if (!trail.has(id)) {
      const next = new Set(trail).add(id)
      for (const parent of parents.get(id) ?? []) {
        result.add(parent)
        ancestors(parent, next).forEach(ancestor => result.add(ancestor))
      }
    }
    ancestorsMemo.set(id, result)
    return result
  }
  const secondPlaces: CatalogSecondPlace[] = []
  const dropped = new Map<string, Set<string>>()
  for (const id of order) {
    const places = [...new Set(parents.get(id) ?? [])].sort((left, right) => position.get(left)! - position.get(right)!)
    if (places.length < 2) continue
    // A place lies below another when its parent is a descendant of the other's parent: the higher one leaves.
    const lowest = places.filter(place => !places.some(other => other !== place && ancestors(other).has(place)))
    const kept = (lowest.length ? lowest : places)[0]
    const droppedParentIds = places.filter(place => place !== kept)
    for (const parent of droppedParentIds) dropped.set(parent, new Set([...dropped.get(parent) ?? [], id]))
    secondPlaces.push({ goalId: id, keptParentId: kept, droppedParentIds, by: lowest.length === 1 ? 'lowest' : 'first',
      cluster: childrenOf(id).length > 0 })
  }
  const children = new Map<string, string[]>()
  for (const [parent, leaving] of dropped) children.set(parent, [...new Set(childrenOf(parent))].filter(child => !leaving.has(child)))
  // A cluster the dropped places leave without children is not shown, nor its place, up the tree; nor is a cluster that
  // arrives without children (its goals filtered out of the learner's scope). It stays in the goal list, placed nowhere.
  const emptiedClusterIds: string[] = []
  const pending = [...order.filter(id => isCluster(id) && !childrenOf(id).length),
    ...[...children].filter(([, kept]) => kept.length === 0).map(([id]) => id)]
  while (pending.length) {
    const id = pending.shift()!
    if (emptiedClusterIds.includes(id) || roots.includes(id)) continue
    emptiedClusterIds.push(id)
    for (const parent of parents.get(id) ?? []) {
      const kept = children.get(parent) ?? [...new Set(childrenOf(parent))]
      if (!kept.includes(id)) continue
      const rest = kept.filter(child => child !== id)
      children.set(parent, rest)
      if (!rest.length) pending.push(parent)
    }
  }
  // A focus on an emptied cluster reads as the nearest cluster above that keeps children, along the places kept.
  const keptParent = new Map(secondPlaces.map(place => [place.goalId, place.keptParentId] as const))
  const emptiedSet = new Set(emptiedClusterIds)
  const shownAbove = new Map<string, string | null>()
  for (const id of emptiedClusterIds) {
    let above: string | null = null
    const seen = new Set<string>([id])
    for (let current = keptParent.get(id) ?? parents.get(id)?.[0]; current !== undefined && !seen.has(current);
      current = keptParent.get(current) ?? parents.get(current)?.[0]) {
      seen.add(current)
      if (!emptiedSet.has(current)) {
        above = current
        break
      }
    }
    shownAbove.set(id, above)
  }
  return { order, children, secondPlaces, emptiedClusterIds, shownAbove }
}

/** What the rule did with one catalog. */
export interface CatalogUnitsResult {
  landscapeId: string
  viewId: string
  rootIds: string[]
  /** The clusters of the one-place tree, marked as sections (a unit where one holds a regular target), in catalog order. */
  sectionIds: string[]
  secondPlaces: CatalogSecondPlace[]
  emptiedClusterIds: string[]
  /** Per emptied cluster, the nearest cluster above it that the Cockpit shows (before the task rule); null: none. */
  shownClusterAbove: Map<string, string | null>
}

export interface CatalogUnitsOptions {
  /** The landscapes delivered without a view; default: every entry the rule applies to. */
  landscapeIds?: Iterable<string>
}

const englishTitles = (meta: { goals?: readonly unknown[] | null } | undefined) => new Map((meta?.goals ?? []).flatMap(goal => {
  const raw = goal as { id?: unknown; titleEn?: unknown }
  return typeof raw.id === 'string' && typeof raw.titleEn === 'string' && raw.titleEn.trim() ? [[raw.id, raw.titleEn] as const] : []
}))

/**
 * Rules 1 and 2 on the learner's entries: each catalog delivered without a view keeps one place for every goal and
 * cluster, and its clusters carry the mark of a section by rule. Returns new entries; the input is unchanged. The task
 * rule (`placeTasksInLearnerTree`) then reads the marked clusters as sections.
 */
export function placeCatalogUnitsByRule<T extends { meta: CatalogMeta; goals: UiGoal[] }>(entries: readonly T[],
  options: CatalogUnitsOptions = {}): { entries: T[]; catalogs: Map<string, CatalogUnitsResult> } {
  const wanted = options.landscapeIds ? new Set(options.landscapeIds) : undefined
  const catalogs = new Map<string, CatalogUnitsResult>()
  const result = entries.map(entry => {
    const landscapeId = typeof entry.meta.landscapeId === 'string' ? entry.meta.landscapeId : ''
    if (!catalogUnitsApply(entry.meta) || (wanted && !wanted.has(landscapeId))) return entry
    const goals = new Map(entry.goals.map(goal => [goal.id, goal]))
    const childrenOf = (id: string) => (goals.get(id)?.contains ?? []).filter(child => goals.has(child))
    const rootIds = entry.goals.filter(goal => (goal.tags ?? []).includes('root')).map(goal => goal.id)
    if (!rootIds.length) return entry
    const tree = catalogOnePlace(rootIds, childrenOf, id => goals.get(id)?.type === 'cluster')
    const emptied = new Set(tree.emptiedClusterIds)
    const viewId = catalogUnitsViewId(landscapeId)
    const titlesEn = englishTitles(entry.meta as { goals?: readonly unknown[] | null })
    const inTree = new Set(tree.order.filter(id => !emptied.has(id)))
    const sectionIds = tree.order.filter(id => inTree.has(id) && childrenOf(id).length > 0)
    const sections = new Set(sectionIds)
    catalogs.set(landscapeId, { landscapeId, viewId, rootIds, sectionIds, secondPlaces: tree.secondPlaces, emptiedClusterIds: tree.emptiedClusterIds,
      shownClusterAbove: tree.shownAbove })
    return {
      ...entry,
      goals: entry.goals.map(goal => {
        const kept = tree.children.get(goal.id)
        if (!kept && !sections.has(goal.id)) return goal
        const titleEn = titlesEn.get(goal.id)
        return {
          ...goal,
          ...(kept ? { contains: kept } : {}),
          ...(sections.has(goal.id) ? { extendedData: { ...goal.extendedData, compositionViewId: viewId, compositionAnchorNodeId: goal.id,
            ...(titleEn ? { compositionLabelEn: titleEn } : {}) } } : {}),
        }
      }),
    }
  })
  return { entries: result, catalogs }
}

/**
 * The Cockpit's reading of a focus on a cluster or section it does not show (decision R13 of 3 December 2026): the
 * nearest shown section above. Joins the clusters rule 2 leaves without children (`shownClusterAbove`) with the sections
 * the task rule leaves without a goal (`shownSectionsAbove` of `taskUnitPlacement.ts`); a cluster whose cluster above
 * the task rule then empties reads further up. Display only: nothing stored changes.
 */
export function shownCatalogClustersAbove(catalogs: ReadonlyMap<string, CatalogUnitsResult>,
  shownSectionAbove: ReadonlyMap<string, string | null>): Map<string, string | null> {
  const result = new Map(shownSectionAbove)
  for (const catalog of catalogs.values()) {
    for (const [clusterId, first] of catalog.shownClusterAbove) {
      let above = first
      const seen = new Set<string>()
      while (above !== null && shownSectionAbove.has(above) && !seen.has(above)) {
        seen.add(above)
        above = shownSectionAbove.get(above) ?? null
      }
      result.set(clusterId, above)
    }
  }
  return result
}

/** The learner's entries after rules 1 and 2 (see `placeCatalogUnitsByRule`). */
export function applyCatalogUnitsByRule<T extends { meta: CatalogMeta; goals: UiGoal[] }>(entries: readonly T[], options: CatalogUnitsOptions = {}): T[] {
  return placeCatalogUnitsByRule(entries, options).entries
}

export interface CatalogUnitProjectionOptions {
  isOrientation?: (goal: UiGoal) => boolean
  /** Whether a leaf is a regular target; default: no preparation alias and no presentation folder. */
  isTarget?: (goal: UiGoal) => boolean
}

/** The units of one catalog by rule on a marked tree, read by the one projection of the views (`projectViewLearningUnits`). */
export function projectCatalogUnits(goals: ReadonlyMap<string, UiGoal>, landscapeId: string,
  options: CatalogUnitProjectionOptions = {}): ViewUnitProjection {
  const viewId = catalogUnitsViewId(landscapeId)
  const roots = [...goals.values()].filter(goal => goal.landscapeId === landscapeId && (goal.tags ?? []).includes('root')).map(goal => goal.id)
  return projectViewLearningUnits({ goals, roots, viewId, isOrientation: options.isOrientation ?? isOrientationGoal,
    childrenOf: id => (goals.get(id)?.contains ?? []).filter(child => goals.has(child)),
    isTarget: options.isTarget ?? (goal => !goal.preparationSource && !goal.personalCurriculumProjection?.presentationOnly) })
}

/**
 * The landscapes the Cockpit gives the learner without a view, the input of the rule: the learner selected the subject
 * (`selectedSubjectIds`: the curriculum itself or a subject the Personal Curriculum marks `selected`, as the backend reads
 * a view candidate), the view lookup answered "no view" (HTTP 204) for it, no view matched, and the rule applies (a
 * Gymnasium subject without units of its own). A subject that only supplies prerequisites of a selected one gets no
 * units: the backend brings in those prerequisites alone, and the Personal Curriculum projection shows them among the
 * foundations it cannot place. While the lookup loads or after it failed none qualifies: such a landscape stays omitted
 * (fail-closed).
 */
export function selectCatalogUnitLandscapeIds(entries: readonly { meta: CatalogMeta }[], noViewLandscapeIds: Iterable<string>,
  matchedViewsByLandscapeId: Readonly<Record<string, unknown>>, selectedSubjectIds: Iterable<string>): string[] {
  const noView = new Set(noViewLandscapeIds)
  const selected = new Set(selectedSubjectIds)
  return entries.map(entry => entry.meta).filter(meta => typeof meta.landscapeId === 'string' && noView.has(meta.landscapeId)
    && selected.has(meta.landscapeId) && !matchedViewsByLandscapeId[meta.landscapeId] && catalogUnitsApply(meta))
    .map(meta => meta.landscapeId as string)
}

/** Old English links and focus selections can address the structure now represented by the subject itself. */
export function anchoredSubjectSectionId(goal: UiGoal): string | undefined {
  if (isCatalogUnitByRule(goal) || !goal.tags?.includes('root')) return undefined
  const { compositionViewId, compositionAnchorNodeId } = goal.extendedData ?? {}
  return typeof compositionViewId === 'string' && typeof compositionAnchorNodeId === 'string'
    ? `composition:${compositionViewId}:structure:${compositionAnchorNodeId}` : undefined
}

/** The learner's tree after the last steps of the Cockpit (`placeLearnerTreeUnits`). */
export interface LearnerTreeUnits<T> {
  entries: T[]
  /** Per section or cluster the Cockpit does not show, the nearest shown one above (null: none). */
  shownSectionAbove: Map<string, string | null>
  /** What rules 1 and 2 did with each catalog delivered without a view. */
  catalogs: Map<string, CatalogUnitsResult>
}

/**
 * The last steps of the learner's tree in the Cockpit (`useAppCore`), after the views and the route: each catalog
 * delivered without a view keeps one place for every goal and cluster and takes its clusters as units (rules 1 and 2;
 * legacy phase hints never prune it, the Cockpit reads the tree the backend reads), the Personal Curriculum projection
 * places the backend's targets (what it cannot place goes to its presentation folder of foundations), and a task belongs
 * to the unit of what it examines (rule 3). One function, so that the goal tree, the learner map, the focus picker and
 * the checks read the same tree.
 */
export function placeLearnerTreeUnits(entries: LandscapeEntry[], options: { catalogUnitLandscapeIds: readonly string[]
  learnerSourceEntries: LandscapeEntry[]; language: string
  /** Outside the Vite build, pass the material bindings of the measured course revision. */
  materials?: TaskUnitTreeOptions['materials'] }): LearnerTreeUnits<LandscapeEntry> {
  const { catalogUnitLandscapeIds, learnerSourceEntries, language } = options
  const catalogUnits = placeCatalogUnitsByRule(normalizeLearnerProjectedEntries(entries,
    entry => catalogUnitLandscapeIds.includes(entry.meta.landscapeId)), { landscapeIds: catalogUnitLandscapeIds })
  const placed = placeTasksInLearnerTree(applyPersonalCurriculumProjection(catalogUnits.entries, learnerSourceEntries, language),
    { canonicalGoals: learnerSourceEntries.flatMap(entry => entry.goals), materials: options.materials })
  const shownSectionAbove = shownCatalogClustersAbove(catalogUnits.catalogs, shownSectionsAbove(placed))
  for (const entry of placed.entries) {
    const subject = entry.goals.find(goal => goal.tags?.includes('root'))
    if (!subject) continue
    const alias = anchoredSubjectSectionId(subject)
    if (alias) shownSectionAbove.set(alias, subject.id)
  }
  return { entries: placed.entries, catalogs: catalogUnits.catalogs, shownSectionAbove }
}
