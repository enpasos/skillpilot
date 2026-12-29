import { isOrientationGoal, type UiGoal } from '../../goalTypes'
import { deriveBoardOrder } from '../boardOrder'
import { deriveLearningUnitHierarchy } from '../learningUnitHierarchy'
import { getAudienceGoalTitle } from '../treeProjectionRuntime'
import { createLearnerRequirementResolver, learnerMapEntryKind, learnerMapRootId,
  type LearnerMapProjectionInput } from './learnerMapProjection'
import type { LearningMapEntry, LearningMapFixture, LearningMapRelation, LearningMapRequirement } from '../../components/learningUnitMap/types'

/** Several tree nodes with one key are one unit: one map node holding the union of their content. */
export interface LearnerMapUnitIdentity {
  key: string
  label?: string
  /** A tree node shown as a unit that is no learning unit (a section without any regular target). */
  presentationGroup?: true
  /** A section that a learning material binds: its board keeps the material's opening and guided study order. */
  materialBound?: true
  /** A learning unit of a view section (every section with a regular target, 3 December 2026): its board
   * starts at this own opening. */
  openingGoalId?: string
  /** A section unit's board draws exactly its modelled order (Graph Definition §11.5, `deriveBoardOrder`),
   * as the board of a course unit does; where that order has a cycle the board keeps the tree's order. */
  boardOrder?: true
  /** An undeclared section unit (no `learningUnit` object): in the map and tree it presents a single atomic
   * goal it would merely wrap directly, like a presentation group (Product Owner, 21 November 2026). It stays
   * a learning unit in the model. */
  presentsSingleGoalDirectly?: true
  /** The keys of its child units in their order, when it has any. */
  childUnitKeys?: readonly string[]
}

/** Declared order between two units: `unit` lies after `after`. */
export interface LearnerMapUnitOrder {
  unit: string
  after: string
  /** A pair of the display chain between neighbouring sections without a `childOrder`: it applies only where
   * the board of this unit key (their parent) draws no modelled order, because it has none or it has a cycle. */
  legacyOn?: string
}

/** A unit declared by its own goals (a learning unit of contract 1.2), not by a tree node. */
export interface LearnerMapMemberUnit {
  key: string
  label: string
  /** Its big question in the language of the map. */
  question?: string
  /** Its own goals; a unit with child units also holds the goals of its descendants. */
  goalIds: readonly string[]
  /** Its entry names coverage reviews of its own assessments (concept B2). */
  withAssessments?: boolean
  /** Key of the member unit that contains it (contract 1.2 `parentUnitId`). */
  parentKey?: string
  /** Its place among its sibling units (contract 1.2 `order`); without it the present tree order holds. */
  order?: number
  /** A unit of a course that declares every atomic goal in exactly one learning unit: its board draws
   * exactly its modelled order (Graph Definition §11.5, `deriveBoardOrder`). */
  boardOrder?: boolean
}

export interface LearnerUnitMapProjectionInput extends LearnerMapProjectionInput {
  /** Tree node ID to unit identity. Every other cluster is removed for display. */
  units: ReadonlyMap<string, LearnerMapUnitIdentity>
  after?: readonly LearnerMapUnitOrder[]
  memberUnits?: readonly LearnerMapMemberUnit[]
}

export type LearnerUnitMapFindingKind =
  /** An `after` names a key that no unit declares. */
  | 'unknownUnit'
  /** An `after` names a declared unit that holds no goal of this map. */
  | 'absentUnit'
  | 'selfAfter'
  /** The two units of an `after` are not children of the same unit. */
  | 'afterNotSiblings'
  /** An `after` would contradict earlier accepted `after` (a cycle among children). */
  | 'contradictoryAfter'
  /** An `after` already follows from the other `after` among the same children (rule E4). */
  | 'redundantAfter'
  /** Tree nodes with one unit key lie under different units; the first place wins. */
  | 'unitInTwoPlaces'
  /** A tree node lies inside a unit with its own key; its content stays in that unit. */
  | 'nestedUnitKey'
  /** One goal lies under two different units; the first place wins. */
  | 'goalInTwoPlaces'
  /** The own goals of a member unit lie under different units; it is not shown. */
  | 'memberUnitSplit'
  /** No own goal of a member unit is in this map. */
  | 'memberUnitAbsent'
  /** Member units name themselves or each other as parent; each of them stands where its own goals lie. */
  | 'memberUnitCycle'

export interface LearnerUnitMapFinding {
  kind: LearnerUnitMapFindingKind
  message: string
  unitKeys?: string[]
  goalIds?: string[]
}

export interface LearnerUnitMapFixture extends LearningMapFixture {
  findings: LearnerUnitMapFinding[]
  /** Landscape IDs of the subjects of the map's goals, in order of first appearance. */
  subjectIds: string[]
  /** Map entry ID of every unit key shown in the map. */
  unitEntryIds: Record<string, string>
  /** Own opening of each declared unit's board (exactly one own orientation goal), for its guided entry. */
  unitOpeningIds?: Record<string, string>
}

const UNIT_ID_PREFIX = '__unit__:'

/**
 * The subject whose course teaches the goal in this section. A course can teach whole blocks of another subject; there
 * the goal belongs to the course. A preparation from another subject keeps its own.
 */
const teachingSubject = (goal: UiGoal, section: UiGoal | undefined) => {
  const shared = section?.extendedData?.compositionSharedGoalIds
  return Array.isArray(shared) && shared.includes(goal.id) ? section!.landscapeId : goal.landscapeId
}

/**
 * The learner's graph cleaned of every cluster that is not a unit (concept
 * §3.4): units and atomic goals remain, and each unit contains exactly its
 * children. Arrows connect only the children of one unit. Nothing is stored;
 * bad declarations become findings, never exceptions.
 *
 * A section unit whose board order has a cycle (`deriveBoardOrder`, LU-E2) keeps the tree's order: its board
 * is built again as a plain unit with the display chain of its child sections, and only its opening is kept
 * for the guided entry.
 */
export function buildLearnerUnitMapProjection(input: LearnerUnitMapProjectionInput): LearnerUnitMapFixture {
  const first = projectLearnerUnitMap(input)
  if (!first.cycleBoardIds.size) return first.fixture
  const units = new Map([...input.units].map(([id, identity]) => [id, first.cycleBoardIds.has(id)
    ? { key: identity.key, ...(identity.label !== undefined ? { label: identity.label } : {}) } : identity]))
  const { fixture } = projectLearnerUnitMap({ ...input, units })
  for (const id of first.cycleBoardIds) {
    const opening = input.units.get(id)?.openingGoalId
    if (opening !== undefined && fixture.entries[id]?.children?.includes(opening)) (fixture.unitOpeningIds ??= {})[id] = opening
  }
  return fixture
}

function projectLearnerUnitMap(input: LearnerUnitMapProjectionInput): { fixture: LearnerUnitMapFixture; cycleBoardIds: Set<string> } {
  const { rootGoals, goalIndexAll, canonicalGoalIndexAll = goalIndexAll, visibleGoalIds, visibleChildrenByParent,
    useRawGoalTitles = true, units, memberUnits = [] } = input
  // The display chain of a board that draws its modelled order does not apply.
  const boardOrderKeys = new Set([...units.values()].filter(identity => identity.boardOrder).map(identity => identity.key))
  const after = (input.after ?? []).filter(order => order.legacyOn === undefined || !boardOrderKeys.has(order.legacyOn))
  const cycleBoardIds = new Set<string>()
  const rootId = learnerMapRootId(goalIndexAll)
  const findings: LearnerUnitMapFinding[] = []
  const reported = new Set<string>()
  const report = (finding: LearnerUnitMapFinding, onceKey?: string) => {
    if (onceKey) {
      if (reported.has(onceKey)) return
      reported.add(onceKey)
    }
    findings.push(finding)
  }
  const entries: Record<string, LearningMapEntry> = Object.create(null)
  entries[rootId] = { id: rootId, title: 'Meine Lernziele', description: '', kind: 'cluster',
    requires: [], children: [], position: { x: 0, y: 0 } }
  const parentOf = new Map<string, string>()
  const childSet = new Map<string, Set<string>>([[rootId, new Set()]])
  const addChild = (parentId: string, childId: string) => {
    const set = childSet.get(parentId) ?? new Set<string>()
    childSet.set(parentId, set)
    if (set.has(childId)) return
    set.add(childId)
    entries[parentId].children!.push(childId)
    parentOf.set(childId, parentId)
  }
  const visibleChildren = (id: string) => [...(visibleChildrenByParent.get(id) ?? [])]
    .filter(child => visibleGoalIds.has(child) && goalIndexAll.has(child))
  const visibleRoots = rootGoals.filter(goal => visibleGoalIds.has(goal.id) && goalIndexAll.has(goal.id))

  // A key with several reachable tree nodes becomes one synthetic map node.
  const reachable = new Set<string>()
  const reach = (id: string) => {
    if (reachable.has(id)) return
    reachable.add(id)
    visibleChildren(id).forEach(reach)
  }
  visibleRoots.forEach(goal => reach(goal.id))
  const nodesByKey = new Map<string, string[]>()
  for (const [nodeId, identity] of units) {
    if (!reachable.has(nodeId)) continue
    const nodes = nodesByKey.get(identity.key) ?? []
    nodes.push(nodeId)
    nodesByKey.set(identity.key, nodes)
  }
  const usedIds = new Set<string>([...goalIndexAll.keys(), rootId])
  const syntheticUnitId = (key: string) => {
    let id = `${UNIT_ID_PREFIX}${key}`
    while (usedIds.has(id)) id += '_'
    usedIds.add(id)
    return id
  }
  const unitEntryIdByKey = new Map<string, string>()
  const unitKeyByEntryId = new Map<string, string>()
  const memberUnitEntryIds = new Set<string>()
  const treeParentOf = new Map<string, string | undefined>()
  const audienceTitle = (goal: UiGoal, treeParentId?: string) => useRawGoalTitles ? goal.title
    : getAudienceGoalTitle(goal, treeParentId ? goalIndexAll.get(treeParentId) : undefined)
  const unitEntry = (nodeId: string, identity: LearnerMapUnitIdentity, treeParentId?: string): string => {
    const existing = unitEntryIdByKey.get(identity.key)
    if (existing) return existing
    const nodes = nodesByKey.get(identity.key) ?? [nodeId]
    const goal = goalIndexAll.get(nodeId)!
    const id = nodes.length === 1 ? nodeId : syntheticUnitId(identity.key)
    entries[id] = { id, title: identity.label ?? audienceTitle(goal, treeParentId),
      sourceSections: nodes.length === 1 && treeParentId ? goalIndexAll.get(treeParentId)?.childNavigationSources?.get(nodeId) : undefined,
      presentationGroup: nodes.length === 1 ? identity.presentationGroup : undefined,
      ...(nodes.length === 1 && identity.presentsSingleGoalDirectly ? { presentsSingleGoalDirectly: true as const } : {}),
      description: nodes.length === 1 ? goal.description : '', kind: 'unit', unitType: 'unit', children: [], requires: [], position: { x: 0, y: 0 } }
    childSet.set(id, new Set())
    unitEntryIdByKey.set(identity.key, id)
    unitKeyByEntryId.set(id, identity.key)
    return id
  }
  const isAncestorOrSelf = (candidate: string, id: string) => {
    for (let current: string | undefined = id; current; current = parentOf.get(current)) if (current === candidate) return true
    return false
  }

  const preparationIds: string[] = []
  let preparationTitle: string | undefined
  const aliasOwner = new Map<string, string>()
  const displacedSources = new Set<string>()
  // Whole blocks that two courses teach: the goal stands on a board of each. `parentOf` keeps its first place.
  const furtherPlaces = new Map<string, { boardId: string; subject: string }[]>()
  const courseIds = new Set<string>()
  const placeLeaf = (id: string, parentId: string, treeParentId?: string) => {
    const section = treeParentId ? goalIndexAll.get(treeParentId) : undefined
    const sources = section?.childNavigationSources?.get(id) ?? []
    const goal = goalIndexAll.get(id)!
    const subject = teachingSubject(goal, section)
    if (subject && (!section || section.landscapeId === subject)) courseIds.add(subject)
    const existing = parentOf.get(id)
    if (existing !== undefined) {
      const known = entries[id].subjects!
      if (existing !== parentId && subject && !known.includes(subject)) {
        known.push(subject)
        furtherPlaces.set(id, [...furtherPlaces.get(id) ?? [], { boardId: parentId, subject }])
        childSet.get(parentId)!.add(id)
        entries[parentId].children!.push(id)
      } else if (existing !== parentId && !furtherPlaces.get(id)?.some(place => place.boardId === parentId)) {
        for (const source of sources) displacedSources.add(source.id)
        report({ kind: 'goalInTwoPlaces', goalIds: [id],
          message: `Goal ${id} lies under two units; it stays in its first place.` }, `goal:${id}`)
      }
      return
    }
    const sourceSections = goal.preparationSource && goal.preparationSource.id !== treeParentId
      ? [goal.preparationSource, ...sources] : sources
    entries[id] = { id, title: audienceTitle(goal, treeParentId), description: goal.description,
      sourceSections: sourceSections.length ? sourceSections : undefined,
      kind: learnerMapEntryKind(goal, canonicalGoalIndexAll.get(id), 0), children: [], requires: [],
      position: { x: 0, y: 0 }, subjects: subject ? [subject] : [] }
    treeParentOf.set(id, treeParentId)
    addChild(parentId, id)
  }
  const walked = new Set<string>()
  const onPath = new Set<string>()
  const walk = (nodeId: string, parentId: string, treeParentId?: string) => {
    const goal = goalIndexAll.get(nodeId)
    if (!goal || onPath.has(nodeId)) return
    const children = visibleChildren(nodeId)
    // Goals that the prerequisite closure adds from outside the plan wait for
    // their place as preparation; their synthetic cluster is no map node.
    if (goal.personalCurriculumProjection?.presentationOnly) {
      preparationTitle ??= audienceTitle(goal)
      for (const child of children) if (!preparationIds.includes(child)) preparationIds.push(child)
      return
    }
    if (learnerMapEntryKind(goal, canonicalGoalIndexAll.get(nodeId), children.length) !== 'cluster') {
      placeLeaf(nodeId, parentId, treeParentId)
      return
    }
    // A displayed cluster without visible children (a goalEntry or an explicit
    // empty cluster) stays one leaf: its hidden atoms are context, not targets.
    if (!children.length) {
      placeLeaf(nodeId, parentId, treeParentId)
      return
    }
    let next = parentId
    const identity = units.get(nodeId)
    if (identity) {
      const id = unitEntry(nodeId, identity, treeParentId)
      if (isAncestorOrSelf(id, parentId)) {
        report({ kind: 'nestedUnitKey', unitKeys: [identity.key],
          message: `Tree node ${nodeId} lies inside unit ${identity.key} with its own key.` }, `nested:${nodeId}`)
      } else {
        const existing = parentOf.get(id)
        if (existing === undefined) addChild(parentId, id)
        else if (existing !== parentId) report({ kind: 'unitInTwoPlaces', unitKeys: [identity.key],
          message: `Unit ${identity.key} lies under two different units; it stays in its first place.` }, `unit:${identity.key}`)
        next = id
      }
      if (next !== nodeId) aliasOwner.set(nodeId, next)
    } else if (!aliasOwner.has(nodeId)) aliasOwner.set(nodeId, parentId)
    const walkKey = `${nodeId}\u0000${next}`
    if (walked.has(walkKey)) return
    walked.add(walkKey)
    onPath.add(nodeId)
    for (const child of children) walk(child, next, nodeId)
    onPath.delete(nodeId)
  }
  for (const root of visibleRoots) walk(root.id, rootId)

  // Units without any goal of this map are not shown.
  const held = new Map<string, boolean>()
  const holdsGoal = (id: string): boolean => {
    const entry = entries[id]
    if (entry.kind !== 'unit') return true
    // The entries form a tree by construction (a unit is never placed below itself); each is still visited once.
    if (held.has(id)) return held.get(id)!
    held.set(id, false)
    entry.children = entry.children!.filter(holdsGoal)
    held.set(id, entry.children.length > 0)
    return held.get(id)!
  }
  entries[rootId].children = entries[rootId].children!.filter(holdsGoal)
  for (const [key, id] of [...unitEntryIdByKey]) {
    if (!entries[id].children!.length) {
      delete entries[id]
      unitEntryIdByKey.delete(key)
      unitKeyByEntryId.delete(id)
    }
  }

  const contextGoalTitles: Record<string, string> = Object.create(null)
  const resolver = createLearnerRequirementResolver(goalIndexAll, canonicalGoalIndexAll, id => {
    contextGoalTitles[id] ??= entries[id]?.title ?? goalIndexAll.get(id)?.title ?? resolver.canonicalGoal(id)?.title ?? id
  })
  const leafDependents = (id: string) => resolver.isCanonicalCluster(id) ? [...new Set([id, ...resolver.atoms(id)])] : [id]

  // Nested member units (contract 1.2 `parentUnitId`): a unit holds its own goals and those
  // of its descendants. Parents are placed first, so that each child unit is carved out of
  // its parent's board, at any depth. A cycle of parent declarations, a self-parent
  // included, nests nothing.
  const hierarchy = deriveLearningUnitHierarchy(memberUnits)
  if (hierarchy.cyclic.length) report({ kind: 'memberUnitCycle', unitKeys: [...hierarchy.cyclic],
    message: `Units ${hierarchy.cyclic.join(', ')} name themselves or each other as parent; they are not nested.` })
  const ownGoalsByKey = new Map<string, readonly string[]>()
  for (const unit of memberUnits) if (!ownGoalsByKey.has(unit.key)) ownGoalsByKey.set(unit.key, unit.goalIds)
  const placementOrder = memberUnits.map((unit, index) => ({ unit, index, depth: hierarchy.depthOf(unit.key) }))
    .sort((left, right) => left.depth - right.depth || left.index - right.index).map(({ unit }) => unit)
  const declaredOrder = new Map<string, number>()
  /** A unit's own opening, by the backend's rule: exactly one own orientation goal on its board. */
  const ownOpening = (key: string, boardId: string) => {
    const own = new Set(ownGoalsByKey.get(key) ?? [])
    const openings = (entries[boardId].children ?? []).filter(id => own.has(id) && isOrientationGoal(canonicalGoalIndexAll.get(id)))
    return openings.length === 1 ? openings[0] : undefined
  }
  const unitOpeningIds: Record<string, string> = Object.create(null)

  // Member units: shown only where all their present goals share one parent.
  for (const unit of placementOrder) {
    const present = [...new Set(hierarchy.scopeGoalIds(unit.key))]
      .filter(id => entries[id] && entries[id].kind !== 'unit' && parentOf.has(id))
    if (!present.length) {
      report({ kind: 'memberUnitAbsent', unitKeys: [unit.key], message: `No own goal of unit ${unit.key} is in this map.` })
      continue
    }
    if (unitEntryIdByKey.has(unit.key)) {
      report({ kind: 'unitInTwoPlaces', unitKeys: [unit.key], message: `Unit key ${unit.key} is already declared by a tree node.` })
      continue
    }
    const parents = [...new Set(present.map(id => parentOf.get(id)!))]
    if (parents.length > 1) {
      report({ kind: 'memberUnitSplit', unitKeys: [unit.key], goalIds: present,
        message: `The own goals of unit ${unit.key} lie under ${parents.length} different units.` })
      continue
    }
    const parentId = parents[0]
    const section = goalIndexAll.get(parentId)
    const firstChild = section?.extendedData?.compositionNodeId ? visibleChildren(parentId)[0] : undefined
    if (firstChild && present.includes(firstChild) && isOrientationGoal(canonicalGoalIndexAll.get(firstChild))) {
      // This view section starts with the declared unit's own opening. Keep its
      // visible children on that board, including section goals outside 'own'.
      const board = entries[parentId]
      board.orientationGoalId = firstChild
      board.presentationGroup = undefined
      delete board.presentsSingleGoalDirectly
      if (unit.withAssessments) board.unitType = 'unitWithAssessments'
      unitEntryIdByKey.set(unit.key, parentId)
      continue
    }
    const id = syntheticUnitId(unit.key)
    entries[id] = { id, title: unit.label, description: '', kind: 'unit', unitType: unit.withAssessments ? 'unitWithAssessments' : 'unit',
      ...(unit.boardOrder ? { courseLevel: !hierarchy.childrenOf.get(unit.key)?.length ? 'block' as const
        : unit.parentKey === undefined ? 'course' as const : 'part' as const } : {}),
      // Only the course itself states what it offers in place of a question.
      ...(unit.boardOrder && unit.parentKey !== undefined && unit.question ? { question: unit.question } : {}),
      children: [], requires: [], position: { x: 0, y: 0 } }
    childSet.set(id, new Set())
    const siblings = entries[parentId].children!
    const firstIndex = Math.min(...present.map(goalId => siblings.indexOf(goalId)))
    entries[parentId].children = siblings.filter(goalId => !present.includes(goalId))
    entries[parentId].children!.splice(Math.min(firstIndex, entries[parentId].children!.length), 0, id)
    childSet.set(parentId, new Set(entries[parentId].children))
    parentOf.set(id, parentId)
    // A parent's board keeps the tree order of the goals it takes over from the board above.
    const moved = hierarchy.childrenOf.has(unit.key)
      ? [...present].sort((left, right) => siblings.indexOf(left) - siblings.indexOf(right)) : present
    for (const goalId of moved) addChild(id, goalId)
    unitEntryIdByKey.set(unit.key, id)
    unitKeyByEntryId.set(id, unit.key)
    memberUnitEntryIds.add(id)
    if (unit.order !== undefined) declaredOrder.set(id, unit.order)
    // A removed cluster whose shown goals all moved onto this board leads there,
    // so that selecting it in the tree opens the unit instead of the board above.
    for (const [alias, owner] of aliasOwner) {
      if (owner !== parentId || entries[alias] || !resolver.isCanonicalCluster(alias)) continue
      const shown = resolver.atoms(alias).filter(atom => entries[atom])
      if (shown.length && shown.every(atom => present.includes(atom))) aliasOwner.set(alias, id)
    }
  }
  // Containment decides between clusters with equal shown goals: a cluster that encloses another
  // with the same goals stands for the enclosing unit when that unit holds exactly these goals.
  const shownAtoms = new Map<string, string>()
  const shownKey = (alias: string) => {
    let key = shownAtoms.get(alias)
    if (key === undefined) {
      key = resolver.atoms(alias).filter(atom => entries[atom]).sort().join('\u0000')
      shownAtoms.set(alias, key)
    }
    return key
  }
  const goalsBelow = (id: string): string[] => entries[id].children?.length ? entries[id].children!.flatMap(goalsBelow) : [id]
  const equalInnerDepth = (alias: string, seen: ReadonlySet<string> = new Set()): number => Math.max(0,
    ...visibleChildren(alias).filter(child => !seen.has(child) && !entries[child] && aliasOwner.has(child)
      && resolver.isCanonicalCluster(child) && shownKey(child) === shownKey(alias))
      .map(child => 1 + equalInnerDepth(child, new Set([...seen, alias]))))
  for (const [alias, owner] of aliasOwner) {
    if (!memberUnitEntryIds.has(owner) || entries[alias] || !resolver.isCanonicalCluster(alias)) continue
    let board = owner
    for (let steps = equalInnerDepth(alias); steps > 0; steps--) {
      const parent = parentOf.get(board)
      if (!parent || !memberUnitEntryIds.has(parent) || goalsBelow(parent).sort().join('\u0000') !== shownKey(alias)) break
      board = parent
    }
    aliasOwner.set(alias, board)
  }
  // Sibling member units that declare an `order` take their slots in that order; the others keep their place.
  for (const board of new Set([...declaredOrder.keys()].map(id => parentOf.get(id)!))) {
    const children = entries[board].children!
    const slots = children.flatMap((id, index) => declaredOrder.has(id) ? [index] : [])
    const ordered = slots.map(index => children[index]).sort((left, right) => declaredOrder.get(left)! - declaredOrder.get(right)!)
    slots.forEach((slot, index) => { children[slot] = ordered[index] })
    entries[board].declaredChildOrder = true
  }
  // Every member unit names its own opening for the unit's guided entry; a parent's board starts
  // there, then shows its child units in their order, then its other goals in their present order.
  for (const [key, id] of unitEntryIdByKey) {
    if (!memberUnitEntryIds.has(id)) continue
    const opening = ownOpening(key, id)
    if (opening !== undefined) unitOpeningIds[id] = opening
    const childIds = new Set((hierarchy.childrenOf.get(key) ?? []).flatMap(child => {
      const childId = unitEntryIdByKey.get(child)
      return childId !== undefined && parentOf.get(childId) === id ? [childId] : []
    }))
    if (!childIds.size) continue
    const board = entries[id]
    board.children = [...opening !== undefined ? [opening] : [], ...board.children!.filter(child => childIds.has(child)),
      ...board.children!.filter(child => child !== opening && !childIds.has(child))]
    board.declaredChildOrder = true
    if (opening !== undefined) board.orientationGoalId = opening
  }

  // The units of view sections (every section with a regular target) keep their tree entry and get the course's
  // board rule: their own opening first, then their child units in their order, then their other goals.
  const declaredTreeUnitIds = new Set<string>()
  for (const [nodeId, identity] of units) {
    if (!identity.boardOrder && identity.openingGoalId === undefined) continue
    const id = unitEntryIdByKey.get(identity.key)
    if (id === undefined || !entries[id] || (nodesByKey.get(identity.key)?.length ?? 1) !== 1 || id !== nodeId) continue
    if (identity.boardOrder) declaredTreeUnitIds.add(id)
    const board = entries[id]
    const opening = identity.openingGoalId !== undefined && board.children!.includes(identity.openingGoalId) ? identity.openingGoalId : undefined
    if (opening !== undefined) {
      board.orientationGoalId = opening
      unitOpeningIds[id] = opening
    }
    const childIds = (identity.childUnitKeys ?? []).flatMap(key => {
      const childId = unitEntryIdByKey.get(key)
      return childId !== undefined && parentOf.get(childId) === id ? [childId] : []
    })
    if (!childIds.length) continue
    const childSetOf = new Set(childIds)
    board.children = [...opening !== undefined ? [opening] : [], ...childIds,
      ...board.children!.filter(child => child !== opening && !childSetOf.has(child))]
    board.declaredChildOrder = true
  }

  // Declared order: accepted only between children of one unit, without cycles.
  const knownKeys = new Set([...[...units.values()].map(identity => identity.key), ...memberUnits.map(unit => unit.key)])
  const orderEdges = new Map<string, Map<string, Set<string>>>() // parent -> earlier -> later
  const later = (parentId: string, id: string) => orderEdges.get(parentId)?.get(id) ?? new Set<string>()
  /** Whether `a` lies after `b` among the children of `parentId`, directly or through further children. */
  const liesAfter = (parentId: string, a: string, b: string): boolean => {
    const seen = new Set<string>([b])
    const stack = [b]
    while (stack.length) {
      for (const next of later(parentId, stack.pop()!)) {
        if (next === a) return true
        if (!seen.has(next)) { seen.add(next); stack.push(next) }
      }
    }
    return false
  }
  const acceptedPairs: Array<{ parentId: string; earlier: string; later: string; keys: [string, string] }> = []
  const seenPairs = new Set<string>()
  for (const order of after) {
    const pairKey = `${order.unit}\u0000${order.after}`
    if (seenPairs.has(pairKey)) continue
    seenPairs.add(pairKey)
    if (order.unit === order.after) {
      report({ kind: 'selfAfter', unitKeys: [order.unit], message: `Unit ${order.unit} is declared after itself.` })
      continue
    }
    const missing = [order.unit, order.after].filter(key => !unitEntryIdByKey.has(key))
    if (missing.length) {
      for (const key of missing) report(knownKeys.has(key)
        ? { kind: 'absentUnit', unitKeys: [key], message: `Unit ${key} holds no goal of this map; its order is not applied.` }
        : { kind: 'unknownUnit', unitKeys: [key], message: `No unit declares the key ${key}; its order is not applied.` }, `${knownKeys.has(key) ? 'absent' : 'unknown'}:${key}`)
      continue
    }
    const laterId = unitEntryIdByKey.get(order.unit)!
    const earlierId = unitEntryIdByKey.get(order.after)!
    const parentId = parentOf.get(laterId)!
    if (parentOf.get(earlierId) !== parentId) {
      report({ kind: 'afterNotSiblings', unitKeys: [order.unit, order.after],
        message: `${order.unit} after ${order.after} is not applied: the two units are not children of the same unit.` })
      continue
    }
    if (liesAfter(parentId, earlierId, laterId)) {
      report({ kind: 'contradictoryAfter', unitKeys: [order.unit, order.after],
        message: `${order.unit} after ${order.after} is not applied: ${order.after} already lies after ${order.unit}.` })
      continue
    }
    const edges = orderEdges.get(parentId) ?? new Map<string, Set<string>>()
    orderEdges.set(parentId, edges)
    const set = edges.get(earlierId) ?? new Set<string>()
    edges.set(earlierId, set)
    set.add(laterId)
    acceptedPairs.push({ parentId, earlier: earlierId, later: laterId, keys: [order.unit, order.after] })
  }

  // Preparation: descend from the root into the unique earliest child unit that
  // needs the goal (directly or through other preparation goals).
  const preparation = preparationIds.filter(id => !parentOf.has(id) && goalIndexAll.has(id))
  if (preparation.length) {
    const preparationSet = new Set(preparation)
    const placed = Object.values(entries).filter(entry => entry.id !== rootId && entry.kind !== 'unit').map(entry => entry.id)
    const neededBy = new Map<string, Set<string>>()
    for (const id of [...placed, ...preparation]) for (const dependent of leafDependents(id)) {
      for (const requirement of resolver.directRequirementContext(dependent)) for (const source of requirement.sourceGoalIds) {
        const set = neededBy.get(source) ?? new Set<string>()
        neededBy.set(source, set)
        set.add(id)
      }
    }
    const pathOf = (id: string) => {
      const path = [id]
      for (let current = parentOf.get(id); current; current = parentOf.get(current)) path.unshift(current)
      return path
    }
    const isTreeUnit = (id: string) => entries[id]?.kind === 'unit' && !memberUnitEntryIds.has(id)
    for (const id of preparation) {
      const dependents = new Set<string>()
      const seen = new Set([id])
      const queue = [id]
      while (queue.length) {
        for (const consumer of neededBy.get(queue.shift()!) ?? []) {
          if (seen.has(consumer)) continue
          seen.add(consumer)
          if (preparationSet.has(consumer)) queue.push(consumer)
          else dependents.add(consumer)
        }
      }
      const paths = [...dependents].map(pathOf)
      let current = rootId
      for (;;) {
        const candidates = new Set<string>()
        for (const path of paths) {
          const index = path.indexOf(current)
          if (index >= 0 && index + 1 < path.length && isTreeUnit(path[index + 1])) candidates.add(path[index + 1])
        }
        const earliest = [...candidates].filter(child => ![...candidates].some(other => other !== child && liesAfter(current, child, other)))
        if (earliest.length !== 1) break
        current = earliest[0]
      }
      const goal = goalIndexAll.get(id)!
      entries[id] = { id, title: audienceTitle(goal), description: goal.description,
        kind: learnerMapEntryKind(goal, canonicalGoalIndexAll.get(id), 0), children: [], requires: [],
        position: { x: 0, y: 0 }, subjects: goal.landscapeId ? [goal.landscapeId] : [], preparation: true }
      addChild(current, id)
    }
  }

  // Actual prerequisite-closure atoms can have a phase as their earliest
  // common acquisition place. Give them a presentation unit beside that
  // phase's topics. This neither selects targets nor claims an authored plan
  // binding; all atom identities and requirement edges are processed below.
  // An ambiguous root placement stays explicit, and atomic topic boards stay
  // atomic rather than gaining a wrapper for every preparation goal.
  for (const parent of Object.values(entries)) {
    if (parent.kind !== 'unit' || !parent.children?.some(id => entries[id]?.kind === 'unit')) continue
    const goals = parent.children.filter(id => entries[id]?.preparation && entries[id].kind !== 'unit')
    if (!goals.length) continue
    const preparationSet = new Set(goals)
    const owner = new Map<string, string>()
    const indexDescendants = (id: string, child: string) => {
      owner.set(id, child)
      entries[id].children?.forEach(descendant => indexDescendants(descendant, child))
    }
    parent.children.forEach(child => indexDescendants(child, child))
    const successors = new Map(parent.children.map(id => [id, new Set<string>()]))
    const indegree = new Map(parent.children.map(id => [id, 0]))
    const connect = (source: string, target: string) => {
      if (source === target || successors.get(source)!.has(target)) return
      successors.get(source)!.add(target)
      indegree.set(target, indegree.get(target)! + 1)
    }
    for (const [id, target] of owner) {
      if (entries[id].kind === 'unit') continue
      for (const dependent of leafDependents(id)) for (const requirement of resolver.directRequirementContext(dependent)) {
        for (const atom of requirement.sourceGoalIds) {
          const source = owner.get(atom)
          if (source) connect(source, target)
        }
      }
    }
    for (const pair of acceptedPairs) if (pair.parentId === parent.id) connect(pair.earlier, pair.later)
    const siblingIndex = new Map(parent.children.map((id, index) => [id, index]))
    const ready = parent.children.filter(id => indegree.get(id) === 0)
    const ordered: string[] = []
    while (ready.length) {
      ready.sort((a, b) => Number(preparationSet.has(b)) - Number(preparationSet.has(a))
        || siblingIndex.get(a)! - siblingIndex.get(b)!)
      const id = ready.shift()!
      ordered.push(id)
      for (const next of successors.get(id)!) {
        indegree.set(next, indegree.get(next)! - 1)
        if (indegree.get(next) === 0) ready.push(next)
      }
    }
    // Never cover an existing board cycle with a new group. Consecutive
    // preparation blocks in a topological order are convex: a path through a
    // topic separates the blocks, so contraction cannot create a new cycle.
    if (ordered.length !== parent.children.length) continue
    const groups: string[][] = []
    let current: string[] | undefined
    for (const id of ordered) {
      if (!preparationSet.has(id)) { current = undefined; continue }
      if (!current) { current = []; groups.push(current) }
      current.push(id)
    }
    const replacements = new Map<string, string>()
    groups.forEach((group, index) => {
      let key = `required-foundations:${unitKeyByEntryId.get(parent.id) ?? parent.id}${index ? `:${index + 1}` : ''}`
      while (unitEntryIdByKey.has(key)) key += '_'
      const id = syntheticUnitId(key)
      const title = preparationTitle ?? 'Notwendige Grundlagen'
      entries[id] = { id, title: groups.length > 1 ? `${title} (${index + 1})` : title, description: '', kind: 'unit', unitType: 'unit', presentationGroup: true,
        children: [], requires: [], position: { x: 0, y: 0 } }
      unitEntryIdByKey.set(key, id)
      unitKeyByEntryId.set(id, key)
      parentOf.set(id, parent.id)
      childSet.set(id, new Set())
      group.forEach(goalId => { addChild(id, goalId); replacements.set(goalId, id) })
    })
    parent.children = [...new Set(parent.children.map(child => replacements.get(child) ?? child))]
    childSet.set(parent.id, new Set(parent.children))
  }

  for (const [id, further] of furtherPlaces) {
    entries[id].places = [{ boardId: parentOf.get(id)!, subject: entries[id].subjects![0] }, ...further]
  }
  const entryPaths: Record<string, string[]> = Object.create(null)
  entryPaths[rootId] = [rootId]
  const order = [rootId]
  for (const parentId of order) for (const id of entries[parentId].children ?? []) {
    if (entryPaths[id] || (furtherPlaces.has(id) && parentOf.get(id) !== parentId)) continue
    entryPaths[id] = [...entryPaths[parentId], id]
    order.push(id)
  }

  const boardsBySource = new Map<string, Set<string>>()
  for (const id of order) {
    for (const source of entries[id].sourceSections ?? []) {
      if (goalIndexAll.get(id)?.preparationSource?.id === source.id) {
        entryPaths[source.id] ??= entryPaths[id] // explicit single-atom acquisition alias
      } else {
        const boards = boardsBySource.get(source.id) ?? new Set<string>()
        boards.add(parentOf.get(id)!)
        boardsBySource.set(source.id, boards)
      }
    }
  }
  // A source group opens its containing board, never one arbitrary member.
  // When distributed across boards it has no unique map location.
  for (const [source, boards] of boardsBySource) {
    const prior = aliasOwner.get(source)
    if (prior) boards.add(prior)
    if (boards.size === 1 && !displacedSources.has(source)) aliasOwner.set(source, [...boards][0])
    else aliasOwner.delete(source)
  }

  // Subjects come from the goals' landscapes, never from titles.
  const subjectsOf = (id: string, boardId?: string): string[] => {
    const entry = entries[id]
    if (!entry.children?.length) return entry.places?.flatMap(place => place.boardId === boardId ? [place.subject] : []) ?? entry.subjects ?? []
    entry.subjects = [...new Set(entry.children.flatMap(child => subjectsOf(child, id)))]
    return entry.subjects
  }
  const subjectIds = subjectsOf(rootId)
  /** Every place of a goal, and the place of a source that belongs to the course of its target. */
  const placesOf = (id: string) => entries[id].places?.map(({ boardId, subject }) => ({ path: [...entryPaths[boardId], id], subject }))
    ?? [{ path: entryPaths[id], subject: entries[id].subjects?.[0] }]
  const sourcePathIn = (subject: string | undefined, id: string): string[] | undefined => entries[id]?.places
    ? (placesOf(id).find(place => place.subject === subject) ?? placesOf(id)[0]).path : entryPaths[id]

  const scopeRelations: NonNullable<LearningMapFixture['scopeRelations']> = Object.create(null)
  const scopeContext: NonNullable<LearningMapFixture['scopeContext']> = Object.create(null)
  const relationIndex = new Map<string, LearningMapRelation>()
  const addRelation = (scopeId: string, relation: LearningMapRelation) => {
    relationIndex.set(`${scopeId}\u0000${relation.source}\u0000${relation.target}`, relation)
    ;(scopeRelations[scopeId] ??= []).push(relation)
  }
  // Draw `after` transitively reduced among the children of each unit (rule E4).
  for (const pair of acceptedPairs) {
    const implied = [...later(pair.parentId, pair.earlier)].some(middle => middle !== pair.later
      && liesAfter(pair.parentId, pair.later, middle))
    if (implied) {
      report({ kind: 'redundantAfter', unitKeys: [...pair.keys],
        message: `${pair.keys[0]} after ${pair.keys[1]} already follows from the other declared order.` })
      continue
    }
    addRelation(pair.parentId, { source: pair.earlier, target: pair.later, kind: 'summary', provenance: [], unitOrder: 'declared' })
  }
  const addContext = (scopeId: string, target: string, provenance: LearningMapRequirement) => {
    const board = scopeContext[scopeId] ??= Object.create(null)
    ;(board[target] ??= []).push(provenance)
  }
  for (const targetId of order.slice(1)) {
    const target = entries[targetId]
    if (target.kind === 'unit' || !resolver.canonicalGoal(targetId)) continue
    const isCluster = resolver.isCanonicalCluster(targetId)
    const opaqueAtoms = isCluster ? new Set(resolver.atoms(targetId)) : null
    for (const { path: targetPath, subject } of placesOf(targetId)) for (const dependentGoalId of leafDependents(targetId)) for (const provenance of resolver.directRequirementContext(dependentGoalId)) {
      const sourceAtoms = provenance.sourceGoalIds
      target.requires.push(provenance.requiredGoalId)
      const projected = new Map<string, { scopeId: string; source: string; target: string; sourceGoalIds: string[] }>()
      for (const sourceAtom of sourceAtoms) {
        const sourcePath = sourcePathIn(subject, sourceAtom)
        if (!sourcePath) continue // Hidden atoms remain context.
        let common = 0
        while (common < sourcePath.length && common < targetPath.length && sourcePath[common] === targetPath[common]) common++
        if (common === 0 || common >= sourcePath.length || common >= targetPath.length) continue
        const scopeId = targetPath[common - 1]
        const key = `${scopeId}\u0000${sourcePath[common]}\u0000${targetPath[common]}`
        const group = projected.get(key) ?? { scopeId, source: sourcePath[common], target: targetPath[common], sourceGoalIds: [] }
        group.sourceGoalIds.push(sourceAtom)
        projected.set(key, group)
      }
      for (const [key, group] of projected) {
        const record = { ...provenance, sourceGoalIds: group.sourceGoalIds }
        const units = entries[group.source].kind === 'unit' && entries[group.target].kind === 'unit'
        if (units && liesAfter(group.scopeId, group.target, group.source)) {
          // Covered by the declared order. Only a drawn (reduced) `after` carries it.
          relationIndex.get(key)?.provenance.push(record)
          continue
        }
        const existing = relationIndex.get(key)
        if (existing) {
          if (!units && !(!isCluster && group.source === group.sourceGoalIds[0] && group.sourceGoalIds.length === 1
            && group.target === dependentGoalId && provenance.requiredGoalId === group.source)) existing.kind = 'summary'
          existing.provenance.push(record)
          continue
        }
        if (units) {
          const backward = liesAfter(group.scopeId, group.source, group.target)
          addRelation(group.scopeId, backward
            ? { source: group.source, target: group.target, kind: 'summary', provenance: [record], backward: true }
            : { source: group.source, target: group.target, kind: 'summary', provenance: [record], unitOrder: 'derived' })
          continue
        }
        const direct = !isCluster && group.source === group.sourceGoalIds[0] && group.sourceGoalIds.length === 1
          && group.target === dependentGoalId && provenance.requiredGoalId === group.source
        addRelation(group.scopeId, { source: group.source, target: group.target, kind: direct ? 'requirement' : 'summary', provenance: [record] })
      }
      for (let depth = 1; depth < targetPath.length; depth++) {
        const scopeId = targetPath[depth - 1]
        const outside = sourceAtoms.filter(id => {
          if (opaqueAtoms?.has(id)) return false
          const sourcePath = sourcePathIn(subject, id)
          return !sourcePath || sourcePath[depth - 1] !== scopeId
        })
        if (outside.length || !sourceAtoms.length || provenance.unresolved) addContext(scopeId, targetPath[depth],
          outside.length === sourceAtoms.length ? provenance : { ...provenance, sourceGoalIds: outside })
      }
    }
    target.requires = [...new Set(target.requires)]
  }

  // The board of a course unit draws exactly its modelled order (Graph Definition §11.5): the Hasse
  // diagram of the order that the declared `after`, the lifted demand, the opening rule and the closing
  // rule generate. An arrow that follows from a longer path is dropped. Order between a child unit and an
  // own goal is drawn like the declared order, also where only the closing rule puts the goal behind the
  // unit. On every board the opening leads to the nodes nothing else precedes (Product Owner, 2 December
  // 2026: the opening always marks the start). A card deck follows the nodes that hold goals it needs and closes the board
  // only where it needs none of them (`orderDecksByCardOrigins` adds the goals of its cards once they are loaded). Demand
  // against the declared order closes a cycle with it. A board with a cycle has no such order and keeps every arrow.
  // Every board draws this order, a stage and the map's root as well (Product Owner, 19 December 2026); only a section
  // that a learning material binds and a unit of a course that does not cover its goals keep their own arrows.
  const memberBoardOrderKeys = new Set(memberUnits.filter(unit => unit.boardOrder).map(unit => unit.key))
  // A board can stand under several keys (a section and a member unit on the same node): any of them decides.
  const keysOfBoard = new Map<string, string[]>()
  for (const [key, id] of unitEntryIdByKey) keysOfBoard.set(id, [...keysOfBoard.get(id) ?? [], key])
  const materialKeys = new Set([...units.values()].filter(identity => identity.materialBound).map(identity => identity.key))
  for (const boardId of new Set([rootId, ...unitEntryIdByKey.values()])) {
    const keys = keysOfBoard.get(boardId) ?? []
    if (keys.some(key => materialKeys.has(key))) continue
    if (memberUnitEntryIds.has(boardId) && !keys.some(key => memberBoardOrderKeys.has(key))) continue
    const board = entries[boardId]
    if (!board?.children?.length) continue
    const relations = scopeRelations[boardId] ?? []
    const forward = relations.filter(relation => !relation.backward)
    const opening = unitOpeningIds[boardId]
    const isUnit = (id: string) => entries[id].kind === 'unit'
    // Demand against the declared order is demand too: with the declared order it closes a cycle (LU-E2, as the unit
    // validator finds it), and such a board keeps the tree's order instead of hiding the contradiction.
    const order = deriveBoardOrder({
      nodes: board.children!.map(id => ({ id, unit: isUnit(id), ...(entries[id].kind === 'memory' ? { deck: true } : {}) })),
      after: forward.filter(relation => relation.unitOrder === 'declared').map(relation => ({ unit: relation.target, after: relation.source })),
      demand: relations.filter(relation => relation.backward || relation.unitOrder !== 'declared' || relation.provenance.length > 0),
      ...(opening !== undefined ? { openingId: opening } : {}),
    })
    if (order.cycles.length) {
      if (declaredTreeUnitIds.has(boardId)) cycleBoardIds.add(boardId)
      continue
    }
    const modelled = new Set(order.hasse.map(edge => `${edge.source}\u0000${edge.target}`))
    const drawn = relations.filter(relation => relation.backward || modelled.has(`${relation.source}\u0000${relation.target}`))
      .map((relation): LearningMapRelation => !relation.backward && !relation.unitOrder && isUnit(relation.source) !== isUnit(relation.target)
        ? { ...relation, unitOrder: 'lifted' } : relation)
    for (const edge of order.hasse) {
      // A step of the order by rule alone, without demand between its two ends, has no relation yet.
      const byRule = edge.kinds.length === 1 ? edge.kinds[0] : undefined
      if (byRule === 'closing') drawn.push({ source: edge.source, target: edge.target, kind: 'summary', provenance: [], unitOrder: 'closing' })
      else if (byRule === 'opening') drawn.push({ source: edge.source, target: edge.target, kind: 'unitEntry', provenance: [] })
    }
    if (drawn.length) scopeRelations[boardId] = drawn
    else delete scopeRelations[boardId]
    board.boardOrder = true
  }

  // A removed cluster or a merged tree node still leads to the board that holds its content.
  for (const [alias, owner] of aliasOwner) {
    if (!entries[alias] && entryPaths[owner]) entryPaths[alias] = [...entryPaths[owner], alias]
  }
  // A course whose top level is one declared unit opens on that unit's board instead of a single box.
  const top = entries[rootId].children ?? []
  const startScopeId = top.length === 1 && memberUnitEntryIds.has(top[0]) && entries[top[0]].children?.length ? top[0] : undefined
  return { cycleBoardIds, fixture: promoteSingleGoalGroups({ rootId, title: 'Meine Lernziele', entries, entryPaths, scopeRelations, scopeContext,
    contextGoalTitles, getRequirementContext: resolver.getRequirementContext, findings, subjectIds, courseIds: [...courseIds],
    unitEntryIds: Object.fromEntries(unitEntryIdByKey), unitOpeningIds, ...(startScopeId !== undefined ? { startScopeId } : {}) }) }
}

/**
 * A presentation group may stand for its single actionable leaf. Perform this
 * after placing all owned goals and evaluating the declared sibling order:
 * the leaf takes the group's place in the same order, with the same evidence.
 * An undeclared section unit that would merely wrap one atomic goal is presented
 * the same way (its entry's `presentsSingleGoalDirectly`, which the subject filter
 * reads again): it stays a learning unit in the model, and the learner sees the
 * goal directly (Product Owner, 21 November 2026).
 * Stage-plan units and units with a curriculum, view declaration or material contract retain their board.
 */
function promoteSingleGoalGroups(fixture: LearnerUnitMapFixture): LearnerUnitMapFixture {
  const representative = new Map<string, string>()
  const visited = new Set<string>()
  const visit = (id: string): string => {
    const entry = fixture.entries[id]
    // The entries form a tree by construction; a reader still visits each entry once.
    if (!entry || visited.has(id)) return id
    visited.add(id)
    const children = entry.children?.map(visit)
    if ((entry.presentationGroup || entry.presentsSingleGoalDirectly) && children?.length === 1) {
      const leaf = fixture.entries[children[0]]
      if (leaf.kind !== 'unit' && leaf.kind !== 'cluster') {
        representative.set(id, leaf.id)
        return leaf.id
      }
    }
    return id
  }
  visit(fixture.rootId)
  if (!representative.size) return fixture
  const shown = (id: string) => representative.get(id) ?? id
  const entries: typeof fixture.entries = Object.assign(Object.create(null), fixture.entries)
  for (const [group, goalId] of representative) {
    const source = entries[group]
    delete entries[group]
    const goal = entries[goalId]
    // Children are visited first, so prepending reconstructs the source path.
    entries[goalId] = { ...goal, sourceSections: [{ id: group, title: source.title }, ...(goal.sourceSections ?? [])],
      ...(goal.places ? { places: goal.places.map(place => place.boardId === group
        ? { ...place, boardId: fixture.entryPaths![group].at(-2)! } : place) } : {}) }
  }
  for (const entry of Object.values(entries)) {
    if (entry.children?.some(id => representative.has(id))) entries[entry.id] = { ...entry, children: entry.children.map(shown) }
  }
  const entryPaths: NonNullable<LearningMapFixture['entryPaths']> = Object.create(null)
  for (const [id, path] of Object.entries(fixture.entryPaths ?? {})) {
    // Legacy aliases of removed clusters end with the alias behind its owner.
    const owner = !fixture.entries[id] && path.at(-1) === id ? path.at(-2) : id
    const visible = path.filter(step => !representative.has(step))
    if (owner && representative.has(owner)) {
      if (id !== owner) visible.pop()
      visible.push(shown(owner))
    }
    entryPaths[id] = visible
  }
  const scopeRelations: NonNullable<LearningMapFixture['scopeRelations']> = Object.create(null)
  for (const [scope, relations] of Object.entries(fixture.scopeRelations ?? {})) {
    if (!representative.has(scope)) scopeRelations[scope] = relations.map(edge => ({
      ...edge, source: shown(edge.source), target: shown(edge.target),
    }))
  }
  const scopeContext: NonNullable<LearningMapFixture['scopeContext']> = Object.create(null)
  for (const [scope, board] of Object.entries(fixture.scopeContext ?? {})) {
    if (representative.has(scope)) continue
    const context = scopeContext[scope] = Object.create(null)
    for (const [id, requirements] of Object.entries(board)) context[shown(id)] = requirements
  }
  return { ...fixture, entries, entryPaths, scopeRelations, scopeContext,
    unitEntryIds: Object.fromEntries(Object.entries(fixture.unitEntryIds).filter(([, id]) => !representative.has(id))),
    ...(fixture.unitOpeningIds ? { unitOpeningIds: Object.fromEntries(Object.entries(fixture.unitOpeningIds).filter(([id]) => !representative.has(id))) } : {}) }
}

/**
 * A card deck needs the goals of its cards (Graph Definition §11.5). Once its deck file is loaded, the deck
 * follows the nodes that hold the origin goals of its cards, as demand of the board order, on every board it
 * stands on: its home and each unit board that offers its cards. It no longer closes such a board: only the
 * latest of these nodes leads to it. A board without a modelled order, a deck that another node needs and a deck
 * whose cards come from no node of the board but the opening keep their arrows.
 */
export function orderDecksByCardOrigins<T extends LearningMapFixture & { unitOpeningIds?: Readonly<Record<string, string>> }>(
  fixture: T, originsByDeck: ReadonlyMap<string, readonly string[]>): T {
  const boardsOfDeck = new Map<string, string[]>()
  for (const [boardId, entry] of Object.entries(fixture.entries)) {
    for (const child of entry.children ?? []) {
      if (originsByDeck.has(child)) boardsOfDeck.set(child, [...boardsOfDeck.get(child) ?? [], boardId])
    }
  }
  let scopeRelations = fixture.scopeRelations
  for (const [deckId, origins] of originsByDeck) for (const boardId of boardsOfDeck.get(deckId) ?? []) {
    if (fixture.entries[deckId]?.kind !== 'memory' || !fixture.entries[boardId]?.boardOrder) continue
    const relations = scopeRelations?.[boardId] ?? []
    if (relations.some(relation => relation.source === deckId)) continue
    const opening = fixture.unitOpeningIds?.[boardId]
    const onBoard = new Set(fixture.entries[boardId].children)
    const holders = new Map<string, string[]>()
    for (const goalId of origins) {
      const goalPath = [fixture.entryPaths?.[goalId] ?? [], ...fixture.entries[goalId]?.places?.map(place =>
        [...fixture.entryPaths?.[place.boardId] ?? [], goalId]) ?? []].find(path => path.includes(boardId)) ?? []
      const index = goalPath.indexOf(boardId)
      const node = index >= 0 ? goalPath[index + 1] : undefined
      if (node !== undefined && onBoard.has(node) && node !== deckId && node !== opening) holders.set(node, [...holders.get(node) ?? [], goalId])
    }
    if (!holders.size) continue
    const into = relations.filter(relation => relation.target === deckId && !relation.backward)
    const needed = into.filter(relation => relation.unitOrder !== 'closing' && relation.kind !== 'unitEntry' && relation.source !== opening)
    const rest = relations.filter(relation => !into.includes(relation))
    const successors = new Map<string, string[]>()
    for (const relation of rest) if (!relation.backward) successors.set(relation.source, [...successors.get(relation.source) ?? [], relation.target])
    const reaches = (from: string, to: string) => {
      const seen = new Set<string>(), pending = [...successors.get(from) ?? []]
      while (pending.length) {
        const next = pending.pop()!
        if (next === to) return true
        if (!seen.has(next)) { seen.add(next); pending.push(...successors.get(next) ?? []) }
      }
      return false
    }
    const sources = [...new Set([...holders.keys(), ...needed.map(relation => relation.source)])]
    const latest = sources.filter(source => !sources.some(other => other !== source && reaches(source, other)))
    const drawn = latest.map((source): LearningMapRelation => {
      const known = needed.find(relation => relation.source === source)
      const provenance = (holders.get(source) ?? []).map(goalId => ({ requiredGoalId: goalId, dependentGoalId: deckId,
        inherited: false, sourceGoalIds: [goalId], unresolved: false }))
      return known ? { ...known, provenance: [...known.provenance, ...provenance.filter(record =>
        !known.provenance.some(other => other.requiredGoalId === record.requiredGoalId))] }
        : fixture.entries[source]?.kind === 'unit' ? { source, target: deckId, kind: 'summary', provenance, unitOrder: 'lifted' }
          : { source, target: deckId, kind: 'requirement', provenance }
    })
    scopeRelations = { ...scopeRelations, [boardId]: [...rest, ...relations.filter(relation => relation.target === deckId && relation.backward), ...drawn] }
  }
  return scopeRelations === fixture.scopeRelations ? fixture : { ...fixture, scopeRelations }
}

/**
 * Subjects are filters (concept §3.4): goals of other subjects disappear,
 * units stay while they still contain goals. Demand on a hidden goal becomes
 * outside context; nothing moves.
 */
export function filterLearnerUnitMapToSubjects(fixture: LearnerUnitMapFixture, subjects: ReadonlySet<string>): LearnerUnitMapFixture {
  const kept = new Set<string>()
  const removed = new Set<string>()
  const visiting = new Set<string>()
  /** A goal that two courses teach stays on the board of a shown course and leaves the board of a hidden one. */
  const keptOn = (boardId: string | undefined, id: string) => {
    const places = fixture.entries[id]?.places
    return places ? places.some(place => place.boardId === boardId && subjects.has(place.subject)) : kept.has(id)
  }
  const keep = (id: string, boardId?: string): boolean => {
    const entry = fixture.entries[id]
    // Every entry but such a goal has one place; a reader still visits each entry once.
    if (!entry || visiting.has(id)) return !!entry && keptOn(boardId, id)
    visiting.add(id)
    const keepEntry = entry.children?.length
      ? entry.children.map(child => keep(child, id)).some(Boolean) || id === fixture.rootId
      : id === fixture.rootId || (entry.subjects ?? []).some(subject => subjects.has(subject))
    if (keepEntry) kept.add(id)
    else removed.add(id)
    return entry.places ? keptOn(boardId, id) : keepEntry
  }
  keep(fixture.rootId)
  const entries: Record<string, LearningMapEntry> = Object.create(null)
  for (const id of kept) {
    const entry = fixture.entries[id]
    const places = entry.places?.filter(place => subjects.has(place.subject))
    entries[id] = { ...entry, children: entry.children?.filter(child => keptOn(id, child)),
      subjects: entry.subjects?.filter(subject => subjects.has(subject)), ...(places ? { places: places.length > 1 ? places : undefined } : {}) }
  }
  const entryPaths: Record<string, string[]> = Object.create(null)
  for (const [id, path] of Object.entries(fixture.entryPaths ?? {})) {
    const places = fixture.entries[id]?.places
    const place = places && kept.has(id) ? places.find(({ subject }) => subjects.has(subject)) : undefined
    if (place) entryPaths[id] = [...fixture.entryPaths![place.boardId], id]
    else if (kept.has(id) || (!fixture.entries[id] && path.every(step => step === id || kept.has(step)))) entryPaths[id] = path
  }
  const scopeContext: NonNullable<LearningMapFixture['scopeContext']> = Object.create(null)
  const addContext = (scopeId: string, target: string, provenance: LearningMapRequirement) => {
    const board = scopeContext[scopeId] ??= Object.create(null)
    ;(board[target] ??= []).push(provenance)
  }
  for (const [scopeId, board] of Object.entries(fixture.scopeContext ?? {})) {
    if (!kept.has(scopeId)) continue
    for (const [target, requirements] of Object.entries(board)) {
      if (!keptOn(scopeId, target)) continue
      for (const requirement of requirements) if (!removed.has(requirement.dependentGoalId)) addContext(scopeId, target, requirement)
    }
  }
  const scopeRelations: NonNullable<LearningMapFixture['scopeRelations']> = Object.create(null)
  for (const [scopeId, relations] of Object.entries(fixture.scopeRelations ?? {})) {
    if (!kept.has(scopeId)) continue
    for (const relation of relations) {
      if (!keptOn(scopeId, relation.target)) continue
      const sourceKept = keptOn(scopeId, relation.source)
      const provenance: LearningMapRequirement[] = []
      for (const requirement of relation.provenance) {
        if (removed.has(requirement.dependentGoalId)) continue
        const shown = sourceKept ? requirement.sourceGoalIds.filter(id => !removed.has(id)) : []
        const hidden = requirement.sourceGoalIds.filter(id => !shown.includes(id))
        if (shown.length) provenance.push({ ...requirement, sourceGoalIds: shown })
        if (hidden.length) {
          // Hidden demand is outside context on this board and every board above it.
          const path = fixture.entryPaths?.[scopeId] ?? [fixture.rootId]
          const boardPath = [...path, relation.target]
          for (let depth = 1; depth < boardPath.length; depth++) addContext(boardPath[depth - 1], boardPath[depth], { ...requirement, sourceGoalIds: hidden })
        }
      }
      // A declared order and, on the board of a course unit, the arrows of the opening and of the closing rule carry no demand of their own.
      if (sourceKept && (provenance.length || relation.unitOrder === 'declared' || relation.unitOrder === 'closing' || relation.kind === 'unitEntry')) {
        ;(scopeRelations[scopeId] ??= []).push({ ...relation, provenance })
      }
    }
    // Filtering out a sibling does not erase its calendar position. Contract
    // only declared order paths on this board, stopping at the first retained
    // unit on each path. Requirements never supply or inherit these edges.
    const siblings = new Set(fixture.entries[scopeId]?.children ?? [])
    const declared = new Map<string, Set<string>>()
    for (const relation of relations) {
      if (relation.unitOrder !== 'declared' || relation.backward
        || !siblings.has(relation.source) || !siblings.has(relation.target)) continue
      const next = declared.get(relation.source) ?? new Set<string>()
      next.add(relation.target)
      declared.set(relation.source, next)
    }
    const contracted = new Map<string, Set<string>>()
    for (const source of siblings) {
      if (!kept.has(source) || !declared.has(source)) continue
      const seen = new Set([source]), pending = [...declared.get(source) ?? []], targets = new Set<string>()
      while (pending.length) {
        const target = pending.pop()!
        if (seen.has(target)) continue
        seen.add(target)
        if (kept.has(target)) targets.add(target)
        else pending.push(...declared.get(target) ?? [])
      }
      contracted.set(source, targets)
    }
    const reachable = (source: string, target: string): boolean => {
      const seen = new Set<string>(), pending = [source]
      while (pending.length) {
        const current = pending.pop()!
        if (current === target) return true
        if (seen.has(current)) continue
        seen.add(current)
        pending.push(...contracted.get(current) ?? [])
      }
      return false
    }
    for (const [source, targets] of contracted) for (const target of targets) {
      if ([...targets].some(middle => middle !== target && reachable(middle, target))) continue
      const output = scopeRelations[scopeId] ??= []
      const existing = output.findIndex(relation => relation.source === source && relation.target === target)
      if (existing >= 0) {
        if (output[existing].unitOrder !== 'declared') output[existing] = { ...output[existing], unitOrder: 'declared' }
      } else output.push({ source, target, kind: 'summary', provenance: [], unitOrder: 'declared' })
    }
  }
  return promoteSingleGoalGroups({ ...fixture, entries, entryPaths, scopeRelations, scopeContext,
    subjectIds: fixture.subjectIds.filter(subject => subjects.has(subject)),
    unitEntryIds: Object.fromEntries(Object.entries(fixture.unitEntryIds).filter(([, id]) => kept.has(id))) })
}
