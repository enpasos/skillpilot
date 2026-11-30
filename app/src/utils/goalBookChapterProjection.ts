import type { GoalPlacement, GoalPlacementContext, ProgramUnit } from '../landscapeTypes'
import { deriveBoardOrder, type BoardOrderNode } from './boardOrder'
import { checkSiblingOrderDeclarations, declaresEveryAtomInOneLearningUnit, deriveLearningUnitHierarchy } from './learningUnitHierarchy'
import {
  normalizeCanonicalLandscape,
  resolveCanonicalNodeType,
  type CanonicalAuthoringGoal,
  type CanonicalAuthoringLandscape,
} from './authoring/canonicalAuthoring'
import {
  compileCompositionView,
  normalizeCompositionView,
  type CompiledCompositionPreviewNode,
  type CompositionView,
  type CompositionViewFinding,
  type CompositionViewNode,
} from './authoring/compositionViewAuthoring'

export const GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION = '1.0.0' as const

export interface GoalBookNavigationGraphGoal {
  id: string
  title: string
  contains: string[]
  type: 'atomic' | 'cluster'
  tags?: string[]
  semanticKind?: string
}

export interface GoalBookNavigationGoalGraph {
  schemaVersion: typeof GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION
  landscapeId: string
  title: string
  goals: GoalBookNavigationGraphGoal[]
  digest: string
}

export interface GoalBookChapterProjectionChapter {
  chapterId: string
  label: string
  parentChapterId: string | null
  order: number
  treeOrder: number
}

export interface GoalBookChapterProjectionPlacement {
  goalId: string
  breadcrumbs: string[]
  chapterIds: string[]
  navigationOrder: number
  treeOrder: number
}

export interface GoalBookChapterProjection {
  schemaVersion: typeof GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION
  viewId: string
  landscapeId: string
  title?: string
  scope: GoalPlacementContext
  chapters: GoalBookChapterProjectionChapter[]
  placements: GoalBookChapterProjectionPlacement[]
}

export interface GoalBookChapterProjectionCompileResult {
  projection: GoalBookChapterProjection | null
  findings: CompositionViewFinding[]
}

const projectionFinding = (
  code: string,
  message: string,
  goalId?: string,
): CompositionViewFinding => ({
  code,
  severity: 'error',
  message,
  ...(goalId ? { goalId } : {}),
})

const collectExplicitMissingPrerequisiteIds = (
  nodes: CompositionViewNode[],
  goalById: ReadonlyMap<string, CanonicalAuthoringGoal>,
): Set<string> => {
  const rolesByGoalId = new Map<string, Set<'target' | 'prerequisiteOnly'>>()
  const visit = (node: CompositionViewNode) => {
    if (node.kind === 'structure') {
      node.children.forEach(visit)
      return
    }
    if (node.kind === 'landscapeEntry' || goalById.has(node.goalId)) return
    const roles = rolesByGoalId.get(node.goalId) ?? new Set()
    roles.add(node.projectionRole === 'prerequisiteOnly' ? 'prerequisiteOnly' : 'target')
    rolesByGoalId.set(node.goalId, roles)
  }
  nodes.forEach(visit)

  return new Set([...rolesByGoalId]
    .filter(([, roles]) => roles.size === 1 && roles.has('prerequisiteOnly'))
    .map(([goalId]) => goalId))
}

const withExplicitExternalPrerequisiteStubs = (
  view: CompositionView,
  landscape: CanonicalAuthoringLandscape,
): CanonicalAuthoringLandscape => {
  const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal] as const))
  const prerequisiteIds = collectExplicitMissingPrerequisiteIds(view.rootNodes, goalById)
  if (prerequisiteIds.size === 0) return landscape

  return normalizeCanonicalLandscape({
    ...landscape,
    goals: [
      ...landscape.goals,
      ...[...prerequisiteIds].sort().map((goalId) => ({
        id: goalId,
        title: goalId,
        contains: [],
        requires: [],
        type: 'atomic',
        tags: ['goal-book-external-prerequisite-stub'],
      })),
    ],
  })
}

/**
 * Compiles the same authored Composition View used by the Cockpit into the
 * smaller, read-only chapter projection consumed by a learning-goal book.
 *
 * `includedGoalIds` is the authoritative book membership boundary. It keeps
 * prerequisite-only and non-book goals out of the projection without
 * rewriting the authored tree. Missing references are tolerated only when
 * every direct reference explicitly marks that goal `prerequisiteOnly`; this
 * supports cross-landscape prerequisites without publishing foreign goals as
 * navigation targets.
 */
export const compileGoalBookChapterProjection = (
  rawView: unknown,
  rawGoalGraph: Omit<GoalBookNavigationGoalGraph, 'digest'> | CanonicalAuthoringLandscape,
  includedGoalIds?: ReadonlySet<string>,
): GoalBookChapterProjectionCompileResult => {
  const view = normalizeCompositionView(rawView)
  const normalizedGoalGraph = normalizeCanonicalLandscape(rawGoalGraph)
  // The BookModel's authoritative membership set already limits this
  // projection to curricularAtomic pages. Strip the published semantic-kind
  // annotation before invoking the general authoring compiler so an explicitly
  // excluded curricularArea goalEntry does not invalidate an otherwise valid
  // book projection merely because it is absent from `includedGoalIds`.
  const baseLandscape = normalizeCanonicalLandscape({
    ...normalizedGoalGraph,
    goals: normalizedGoalGraph.goals.map((goal) => {
      const { semanticKind: _semanticKind, ...withoutSemanticKind } = goal
      void _semanticKind
      return withoutSemanticKind
    }),
  })
  const landscape = withExplicitExternalPrerequisiteStubs(view, baseLandscape)
  const compilation = compileCompositionView(view, baseLandscape, landscape)
  const findings = [...compilation.findings]

  if (findings.some(({ severity }) => severity === 'error')) {
    return { projection: null, findings }
  }

  const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal] as const))
  const chapterDrafts: Array<Omit<GoalBookChapterProjectionChapter, 'order'>> = []
  const chapterById = new Map<string, Omit<GoalBookChapterProjectionChapter, 'order'>>()
  const placements: GoalBookChapterProjectionPlacement[] = []
  let nextTreeOrder = 0

  const enterChapter = (
    chapterId: string,
    label: string,
    parentChapterId: string | null,
  ) => {
    if (chapterById.has(chapterId)) {
      findings.push(projectionFinding(
        'GBP-002',
        `Die kompilierte Kapitelsicht enthält die Kapitel-ID ${chapterId} mehrfach.`,
      ))
      return
    }
    const chapter = { chapterId, label, parentChapterId, treeOrder: nextTreeOrder }
    nextTreeOrder += 1
    chapterById.set(chapterId, chapter)
    chapterDrafts.push(chapter)
  }

  const visit = (
    node: CompiledCompositionPreviewNode,
    breadcrumbs: string[],
    chapterIds: string[],
  ) => {
    if (node.kind === 'structure') {
      enterChapter(node.runtimeId, node.label, chapterIds.at(-1) ?? null)
      node.children.forEach((child) => visit(
        child,
        [...breadcrumbs, node.label],
        [...chapterIds, node.runtimeId],
      ))
      return
    }

    const goalId = node.sourceGoalId
    const goal = goalId ? goalById.get(goalId) : undefined
    if (!goalId || !goal) {
      findings.push(projectionFinding(
        'GBP-003',
        `Der kompilierte Knoten ${node.runtimeId} hat kein auflösbares kanonisches Ziel.`,
        goalId,
      ))
      return
    }

    if (resolveCanonicalNodeType(goal) === 'atomic') {
      if (!includedGoalIds || includedGoalIds.has(goalId)) {
        if (chapterIds.length === 0) {
          findings.push(projectionFinding(
            'GBP-004',
            `Das Lernziel ${goalId} liegt außerhalb eines Kapitels.`,
            goalId,
          ))
          return
        }
        placements.push({
          goalId,
          breadcrumbs,
          chapterIds,
          navigationOrder: placements.length,
          treeOrder: nextTreeOrder,
        })
        nextTreeOrder += 1
      }
      return
    }

    const chapterId = `goal:${goalId}`
    enterChapter(chapterId, node.label, chapterIds.at(-1) ?? null)
    node.children.forEach((child) => visit(
      child,
      [...breadcrumbs, node.label],
      [...chapterIds, chapterId],
    ))
  }

  compilation.compiledRootNodes.forEach((root) => visit(root, [], []))

  const seenGoalIds = new Set<string>()
  placements.forEach(({ goalId }) => {
    if (seenGoalIds.has(goalId)) {
      findings.push(projectionFinding(
        'GBP-005',
        `Das Lernziel ${goalId} erscheint mehrfach in der Kapitelsicht.`,
        goalId,
      ))
    }
    seenGoalIds.add(goalId)
  })
  if (placements.length === 0) {
    findings.push(projectionFinding('GBP-001', 'Die Kapitelsicht enthält keine Lernziele.'))
  }

  if (findings.some(({ severity }) => severity === 'error')) {
    return { projection: null, findings }
  }

  const activeChapterIds = new Set(placements.flatMap(({ chapterIds }) => chapterIds))
  const activeTreeOrders = [
    ...chapterDrafts
      .filter(({ chapterId }) => activeChapterIds.has(chapterId))
      .map(({ treeOrder }) => treeOrder),
    ...placements.map(({ treeOrder }) => treeOrder),
  ].sort((left, right) => left - right)
  const normalizedTreeOrder = new Map(activeTreeOrders.map((treeOrder, index) => [treeOrder, index]))
  const chapters = chapterDrafts
    .filter(({ chapterId }) => activeChapterIds.has(chapterId))
    .map((chapter, order) => ({
      ...chapter,
      order,
      treeOrder: normalizedTreeOrder.get(chapter.treeOrder)!,
    }))
  const normalizedPlacements = placements.map((placement) => ({
    ...placement,
    treeOrder: normalizedTreeOrder.get(placement.treeOrder)!,
  }))

  return {
    projection: {
      schemaVersion: GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION,
      viewId: view.viewId,
      landscapeId: view.landscapeId,
      ...(typeof view.title === 'string' && view.title.trim() !== ''
        ? { title: view.title.trim() }
        : {}),
      scope: { ...view.scope },
      chapters,
      placements: normalizedPlacements,
    },
    findings,
  }
}


// ---------------------------------------------------------------------------
// Second chapter source: the declared learning units of a course.
// ---------------------------------------------------------------------------

export const GOAL_BOOK_UNIT_CHAPTER_SOURCE = 'declared-learning-units-v1' as const

export interface GoalBookUnitCourseGoal {
  id: string
  title: string
  type: 'atomic' | 'cluster'
  requires: readonly string[]
  semanticKind: string
  /** As authored; a composition view's structure node disqualifies the course (the learner map's test). */
  tags?: readonly string[]
  extendedData?: Record<string, unknown>
}

export interface GoalBookUnitCourseInput {
  landscapeId: string
  title: string
  /** Chapter labels and promises in this language (`labelEn`/`promiseEn` for English). */
  language: 'de' | 'en'
  goals: readonly GoalBookUnitCourseGoal[]
  programUnits: readonly ProgramUnit[]
  goalPlacements: readonly GoalPlacement[]
  learningUnitCoverage?: 'partial' | 'complete'
  /** Goals that get a page; the other own goals of a unit get none (its opening introduces its chapter). */
  pageGoalIds: ReadonlySet<string>
}

export interface GoalBookUnitChapterIntroduction {
  promise: string
  /** The unit's own opening: its only own orientation goal, if it has one. */
  openingGoalId: string | null
}

export interface GoalBookUnitChapterProjectionChapter extends GoalBookChapterProjectionChapter {
  unitId: string
  introduction: GoalBookUnitChapterIntroduction
}

export interface GoalBookUnitChapterProjection {
  schemaVersion: typeof GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION
  source: typeof GOAL_BOOK_UNIT_CHAPTER_SOURCE
  landscapeId: string
  title: string
  chapters: GoalBookUnitChapterProjectionChapter[]
  placements: GoalBookChapterProjectionPlacement[]
}

export interface GoalBookUnitChapterProjectionCompileResult {
  projection: GoalBookUnitChapterProjection | null
  findings: CompositionViewFinding[]
}

/** In-chapter order: the goals in `ids` after their prerequisites among them, otherwise in placement order. */
const orderWithinUnit = (
  ids: readonly string[],
  requiresOf: (id: string) => readonly string[],
): string[] => {
  const members = new Set(ids)
  const prerequisites = new Map(ids.map((id) => [id, requiresOf(id).filter((other) => members.has(other) && other !== id)]))
  const ordered: string[] = []
  const done = new Set<string>()
  while (ordered.length < ids.length) {
    const next = ids.find((id) => !done.has(id) && prerequisites.get(id)!.every((other) => done.has(other)))
    // A cycle keeps placement order here; the page-order check below refuses it.
    if (next === undefined) return [...ordered, ...ids.filter((id) => !done.has(id))]
    ordered.push(next)
    done.add(next)
  }
  return ordered
}

/**
 * Compiles the declared learning units of a course into the chapters of its goal book.
 *
 * Only a course whose data declares every atomic goal in exactly one learning unit
 * qualifies (the learner map's test), and it must declare its units consistently: each
 * parent a declared learning unit, no cycle, an integer `order` distinct among siblings,
 * at most one own opening per unit, a declared `after` that names an earlier sibling. Anything
 * else fails closed. Each unit becomes a
 * chapter at its depth, siblings in `order`. Inside a chapter: the unit's own page goals
 * that a child unit requires (with their own prerequisites), then the child units, then
 * the remaining own page goals (integrating goals, assessments), each group ordered by
 * its prerequisites and otherwise by placement. The walk is depth first, so a chapter's
 * pages are contiguous; the result is refused if any page would come before a page it
 * requires, or if the page order is no linear extension of the order of a unit's board
 * (Graph Definition §11.5: declared order, lifted demand, the opening rule and the closing rule).
 */
export const compileGoalBookUnitChapterProjection = (
  input: GoalBookUnitCourseInput,
): GoalBookUnitChapterProjectionCompileResult => {
  const findings: CompositionViewFinding[] = []
  const refuse = (code: string, message: string, goalId?: string) => {
    findings.push(projectionFinding(code, message, goalId))
  }
  const goalById = new Map(input.goals.map((goal) => [goal.id, goal]))
  if (!declaresEveryAtomInOneLearningUnit({
    goals: input.goals,
    meta: {
      programUnits: input.programUnits,
      goalPlacements: input.goalPlacements,
      learningUnitCoverage: input.learningUnitCoverage,
    },
  })) {
    refuse('GBU-001', `Landscape ${input.landscapeId} does not declare every atomic goal in exactly one learning unit.`)
    return { projection: null, findings }
  }

  const units = input.programUnits.filter((unit) => unit.kind === 'learningUnit')
  const unitById = new Map<string, ProgramUnit>()
  for (const unit of units) {
    if (unitById.has(unit.id)) refuse('GBU-002', `Learning unit ${unit.id} is declared more than once.`)
    unitById.set(unit.id, unit)
  }
  for (const unit of units) {
    if (unit.parentUnitId !== undefined && !unitById.has(unit.parentUnitId)) {
      refuse('GBU-002', `Learning unit ${unit.id} names ${unit.parentUnitId} as parent, which is no declared learning unit.`)
    }
  }
  const ownGoalIds = new Map(units.map((unit) => [unit.id, input.goalPlacements
    .filter((placement) => placement.relation === 'own' && placement.unitId === unit.id)
    .map(({ goalId }) => goalId)]))
  const hierarchy = deriveLearningUnitHierarchy(units.map((unit) => ({
    key: unit.id,
    ...(unit.parentUnitId !== undefined ? { parentKey: unit.parentUnitId } : {}),
    goalIds: ownGoalIds.get(unit.id) ?? [],
    ...(unit.order !== undefined ? { order: unit.order } : {}),
  })))
  if (hierarchy.cyclic.length > 0) {
    refuse('GBU-003', `Learning units ${hierarchy.cyclic.join(', ')} name themselves or each other as parent.`)
  }
  const siblingGroups = [undefined, ...units.map(({ id }) => id)].map((key) => hierarchy.orderedChildren(key))
  for (const siblings of siblingGroups) {
    const orders = siblings.map((id) => unitById.get(id)?.order)
    if (orders.some((order) => !Number.isInteger(order)) || new Set(orders).size !== orders.length) {
      refuse('GBU-004', `Sibling learning units ${siblings.join(', ')} must each declare a distinct integer order.`)
    }
  }
  // Declared sibling order (`after`, an order only), by the rules the unit validator applies.
  for (const unit of units) {
    if (unit.after !== undefined && (!Array.isArray(unit.after) || unit.after.length === 0
      || unit.after.some((id) => typeof id !== 'string' || !id.trim()))) {
      refuse('GBU-010', `Learning unit ${unit.id}: after is a non-empty list of the IDs of sibling units.`)
    }
  }
  const siblingOrder = checkSiblingOrderDeclarations(units.map((unit) => ({
    id: unit.id,
    group: hierarchy.parentOf.get(unit.id) ?? '',
    ...(unit.order !== undefined ? { order: unit.order } : {}),
    ...(Array.isArray(unit.after) ? { after: unit.after } : {}),
  })))
  for (const { unitId, afterId, message } of siblingOrder.problems) {
    refuse('GBU-010', `Learning unit ${unitId} after ${afterId}: ${message}.`)
  }
  const openingOf = new Map<string, string | null>()
  for (const unit of units) {
    const openings = (ownGoalIds.get(unit.id) ?? []).filter((id) => goalById.get(id)?.semanticKind === 'orientation')
    if (openings.length > 1) refuse('GBU-005', `Learning unit ${unit.id} has ${openings.length} own openings.`)
    openingOf.set(unit.id, openings[0] ?? null)
  }
  if (findings.length > 0) return { projection: null, findings }

  const requiresOf = (id: string) => goalById.get(id)?.requires ?? []
  const label = (unit: ProgramUnit) => (input.language === 'en' ? unit.labelEn ?? unit.label : unit.label)
  const promise = (unit: ProgramUnit) => (input.language === 'en' ? unit.promiseEn ?? unit.promise : unit.promise)
  const chapterDrafts: Array<Omit<GoalBookUnitChapterProjectionChapter, 'order'>> = []
  const placements: GoalBookChapterProjectionPlacement[] = []
  let nextTreeOrder = 0

  const place = (goalId: string, breadcrumbs: string[], chapterIds: string[]) => {
    placements.push({ goalId, breadcrumbs, chapterIds, navigationOrder: placements.length, treeOrder: nextTreeOrder })
    nextTreeOrder += 1
  }
  const visit = (unitId: string, parentBreadcrumbs: string[], parentChapterIds: string[]) => {
    const unit = unitById.get(unitId)!
    const chapterId = `unit:${unitId}`
    const unitLabel = label(unit).trim()
    const unitPromise = (promise(unit) ?? '').trim()
    if (!unitPromise) refuse('GBU-006', `Learning unit ${unitId} has no promise to introduce its chapter.`)
    chapterDrafts.push({
      chapterId,
      unitId,
      label: unitLabel,
      parentChapterId: parentChapterIds.at(-1) ?? null,
      treeOrder: nextTreeOrder,
      introduction: { promise: unitPromise, openingGoalId: openingOf.get(unitId) ?? null },
    })
    nextTreeOrder += 1
    const breadcrumbs = [...parentBreadcrumbs, unitLabel]
    const chapterIds = [...parentChapterIds, chapterId]
    const children = hierarchy.orderedChildren(unitId)
    const own = (ownGoalIds.get(unitId) ?? []).filter((id) => input.pageGoalIds.has(id))
    const ownSet = new Set(own)
    // Own goals a child unit requires come before the children, with their own prerequisites.
    const early = new Set<string>()
    const pending = children.flatMap((child) => hierarchy.scopeGoalIds(child)).flatMap(requiresOf)
      .filter((id) => ownSet.has(id))
    while (pending.length > 0) {
      const id = pending.pop()!
      if (early.has(id)) continue
      early.add(id)
      pending.push(...requiresOf(id).filter((other) => ownSet.has(other)))
    }
    orderWithinUnit(own.filter((id) => early.has(id)), requiresOf).forEach((id) => place(id, breadcrumbs, chapterIds))
    children.forEach((child) => visit(child, breadcrumbs, chapterIds))
    orderWithinUnit(own.filter((id) => !early.has(id)), requiresOf).forEach((id) => place(id, breadcrumbs, chapterIds))
  }
  hierarchy.orderedChildren().forEach((root) => visit(root, [], []))

  const pageNumberOf = new Map(placements.map(({ goalId }, index) => [goalId, index]))
  for (const goalId of input.pageGoalIds) {
    if (!pageNumberOf.has(goalId)) refuse('GBU-007', `Page goal ${goalId} is owned by no learning unit.`, goalId)
  }
  for (const { goalId } of placements) {
    for (const prerequisiteId of requiresOf(goalId)) {
      const prerequisitePosition = pageNumberOf.get(prerequisiteId)
      if (prerequisitePosition !== undefined && prerequisitePosition >= pageNumberOf.get(goalId)!) {
        refuse('GBU-008', `Goal ${goalId} would come before its prerequisite ${prerequisiteId}.`, goalId)
      }
    }
  }
  if (placements.length === 0) refuse('GBU-009', `Landscape ${input.landscapeId} has no page goals in its learning units.`)
  // The order of every board (declared order, lifted demand, opening first, closing goals after every
  // child unit; `deriveBoardOrder`) holds for the pages: where one node of a board precedes another, all
  // its pages come before the other's.
  // A node without a page (an opening, a deck) still passes its place on to the nodes around it.
  const pagesOf = (goalIds: readonly string[]) => {
    const pages = goalIds.flatMap((id) => pageNumberOf.get(id) ?? [])
    return pages.length > 0 ? { first: Math.min(...pages), last: Math.max(...pages) } : null
  }
  for (const boardId of [undefined, ...units.map(({ id }) => id)]) {
    const nodes: BoardOrderNode[] = [
      ...hierarchy.orderedChildren(boardId).map((child) => ({ id: `unit:${child}`, goalIds: hierarchy.scopeGoalIds(child) })),
      ...(boardId === undefined ? [] : ownGoalIds.get(boardId) ?? []).map((id) => ({ id })),
    ]
    const opening = boardId === undefined ? null : openingOf.get(boardId) ?? null
    const order = deriveBoardOrder({
      nodes,
      after: siblingOrder.edges.filter(({ unit }) => hierarchy.parentOf.get(unit) === boardId)
        .map(({ unit, after }) => ({ unit: `unit:${unit}`, after: `unit:${after}` })),
      requiresOf,
      ...(opening !== null ? { openingId: opening } : {}),
    })
    const board = boardId === undefined ? 'the top-level learning units' : `learning unit ${boardId}`
    for (const cycle of order.cycles) {
      const witness = cycle.witness ? ` (${cycle.witness.goalId} requires ${cycle.witness.requiredGoalId})` : ''
      refuse('GBU-011', `The order on the board of ${board} has a cycle ${[...cycle.nodes, cycle.nodes[0]].join(' -> ')}${witness}.`,
        cycle.witness?.goalId)
    }
    if (order.cycles.length > 0) continue
    const pages = new Map(nodes.map((node) => [node.id, pagesOf(node.goalIds ?? [node.id])]))
    for (const [earlier, following] of order.following) {
      const before = pages.get(earlier)
      if (!before) continue
      for (const later of following) {
        const after = pages.get(later)
        if (after && before.last >= after.first) {
          refuse('GBU-011', `On the board of ${board} ${later} comes after ${earlier}, but its pages do not all follow.`)
        }
      }
    }
  }
  if (findings.length > 0) return { projection: null, findings }

  // Every unit keeps its chapter, also one without a page of its own: its introduction is printed.
  return {
    projection: {
      schemaVersion: GOAL_BOOK_CHAPTER_PROJECTION_SCHEMA_VERSION,
      source: GOAL_BOOK_UNIT_CHAPTER_SOURCE,
      landscapeId: input.landscapeId,
      title: input.title,
      chapters: chapterDrafts.map((chapter, order) => ({ ...chapter, order })),
      placements,
    },
    findings,
  }
}
