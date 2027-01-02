import type { ELK, ElkEdgeSection, ElkNode } from 'elkjs/lib/elk-api'
import type { LearningMapFixture } from './types'
import { getLearningScopeRelations } from './scopeRelations'
import { declaredChildOrderRelations } from '../../utils/unitStudyOrder'
import { NODE_HEIGHT, NODE_WIDTH, OVERVIEW_BOX_LIMIT, type LayoutDirection, type LayoutPoint,
  type LayoutPortSide, type LearningLayoutEdge, type LearningLayoutOptions,
  type LearningScopeLayout } from './layoutTypes'
import { singleColumnLayout } from './singleColumnLayout'

/** A board up to this width shows its titles in at least 9 px on a laptop. That is room for six columns, or for five whose boxes show a picture; a longer board continues in further rows. */
const READABLE_BOARD_WIDTH = 1750
/** The empty edge around a board. */
const PADDING = 24
/** Up to this many boxes stay readable below each other on a laptop; more groups without an arrow between them stand side by side. */
const MAX_GROUPS_PER_COLUMN = 5

type EdgeDefinition = Omit<LearningLayoutEdge, 'points'>

function sectionPoints(sections: ElkEdgeSection[]): LayoutPoint[] {
  if (sections.length === 0) throw new Error('ELK returned an edge without a route')
  const ordered: ElkEdgeSection[] = []
  let current = sections.find(section => !section.incomingSections?.length)
  const visited = new Set<string>()
  while (current && !visited.has(current.id)) {
    visited.add(current.id)
    ordered.push(current)
    if ((current.outgoingSections?.length ?? 0) > 1) throw new Error('Unexpected branched sibling edge')
    const next = current.outgoingSections?.[0]
    current = next ? sections.find(section => section.id === next) : undefined
  }
  if (ordered.length !== sections.length) throw new Error('ELK returned disconnected edge sections')
  return ordered.flatMap(section => [section.startPoint, ...(section.bendPoints ?? []), section.endPoint])
    .filter((point, index, all) => index === 0 || point.x !== all[index - 1].x || point.y !== all[index - 1].y)
    .map(point => ({ x: point.x, y: point.y }))
}

/**
 * The layer of each card when it stands directly behind the last card it follows: 0 without a
 * predecessor, otherwise one more than its latest predecessor. `null` when the relations have a cycle.
 */
function layersBehindPredecessors(ids: readonly string[], relations: readonly { source: string; target: string }[]): Map<string, number> | null {
  const predecessors = new Map<string, string[]>(ids.map(id => [id, []]))
  for (const { source, target } of relations) predecessors.get(target)!.push(source)
  const layers = new Map<string, number>()
  const open = new Set<string>()
  const layerOf = (id: string): number | null => {
    const known = layers.get(id)
    if (known !== undefined) return known
    if (open.has(id)) return null
    open.add(id)
    let layer = 0
    for (const predecessor of predecessors.get(id)!) {
      const before = layerOf(predecessor)
      if (before === null) return null
      layer = Math.max(layer, before + 1)
    }
    open.delete(id)
    layers.set(id, layer)
    return layer
  }
  return ids.every(id => layerOf(id) !== null) ? layers : null
}

/** How many groups of boxes a board has when an arrow joins two of them to one. */
function groupCount(ids: readonly string[], edges: readonly { source: string; target: string }[]): number {
  const group = new Map(ids.map(id => [id, id]))
  const top = (id: string): string => group.get(id) === id ? id : top(group.get(id)!)
  for (const { source, target } of edges) group.set(top(source), top(target))
  return new Set(ids.map(top)).size
}

/** Pure graph/route boundary shared by the real Worker and geometry checks. */
export async function computeLearningScopeLayout(
  elk: Pick<ELK, 'layout'>,
  fixture: LearningMapFixture,
  scopeId: string,
  direction: LayoutDirection,
  options: LearningLayoutOptions = {},
): Promise<LearningScopeLayout> {
  const scope = fixture.entries[scopeId]
  if (!scope) throw new Error(`Unknown learning-map scope: ${scopeId}`)
  // A declared child order is the model order; otherwise the identifiers make the layout independent of input order.
  const ids = scope.declaredChildOrder ? [...(scope.children ?? [])] : [...(scope.children ?? [])].sort()
  if (new Set(ids).size !== ids.length) throw new Error(`Duplicate child in scope: ${scopeId}`)
  const siblings = new Set(ids)
  const nodeWidth = options.nodeWidth ?? NODE_WIDTH
  const nodeHeight = options.nodeHeight ?? NODE_HEIGHT
  if (!Number.isFinite(nodeWidth) || !Number.isFinite(nodeHeight) || nodeWidth <= 0 || nodeHeight <= 0) {
    throw new Error('Learning-map node dimensions must be positive finite values')
  }
  if (ids.length === 0) return { positions: {}, ports: {}, edges: [], width: 0, height: 0 }

  ids.forEach(target => {
    const entry = fixture.entries[target]
    if (!entry || entry.id !== target) throw new Error(`Missing or conflicting sibling entry: ${target}`)
    const local = entry.requires.filter(id => siblings.has(id)).sort()
    if (new Set(local).size !== local.length) throw new Error(`Duplicate prerequisite on ${target}`)
  })
  const relations = [...getLearningScopeRelations(fixture, scopeId)].sort((left, right) => {
    const a = `${left.target}\u0000${left.source}`
    const b = `${right.target}\u0000${right.source}`
    return a < b ? -1 : a > b ? 1 : 0
  })
  const edges: EdgeDefinition[] = relations.map(({ source, target, backward }) => {
    if (!siblings.has(source) || !siblings.has(target) || source === target) throw new Error('Invalid scope relation')
    const id = `sibling:${source}->${target}`
    // A Rückgriff never decides the direction: it is laid out along the
    // declared order it contradicts and drawn back against that flow.
    if (backward) return { id, source: target, target: source, sourceHandle: `out:${id}`, targetHandle: `in:${id}`, reversed: true }
    return { id, source, target, sourceHandle: `out:${id}`, targetHandle: `in:${id}` }
  })
  if (options.singleColumn) return singleColumnLayout(scope.children ?? ids, edges, nodeWidth, nodeHeight)
  // A declared order outranks goal demand when cycle breaking must reverse an edge.
  const declared = new Set(relations.filter(relation => relation.unitOrder === 'declared')
    .map(({ source, target }) => `sibling:${source}->${target}`))
  // A recommended path can lengthen the board. Keep its terminal assessments
  // together so their camera can still frame them at a readable zoom.
  const isLocalAssessment = (id: string) => fixture.entries[id].kind === 'assessment'
    && (fixture.entryPaths?.[id]?.at(-2) ?? scopeId) === scopeId
  const hasAssessmentRecommendation = relations.some(relation => relation.kind === 'studyRecommendation' && isLocalAssessment(relation.target))
  const sourcesWithOutgoingEdges = new Set(edges.map(edge => edge.source))
  const terminalAssessments = new Set(hasAssessmentRecommendation
    ? ids.filter(id => isLocalAssessment(id) && !sourcesWithOutgoingEdges.has(id)) : [])
  // A declared child order constrains the layers without drawing a relation; it never reverses a drawn one.
  const laidOut = new Map<string, Set<string>>(ids.map(id => [id, new Set<string>()]))
  for (const edge of edges) laidOut.get(edge.source)!.add(edge.target)
  const reaches = (from: string, to: string) => {
    const pending = [from], seen = new Set<string>()
    while (pending.length) {
      const id = pending.pop()!
      if (id === to) return true
      if (seen.has(id)) continue
      seen.add(id)
      pending.push(...laidOut.get(id) ?? [])
    }
    return false
  }
  // The board of a course unit draws its whole modelled order, so every building block stands as early as it can
  // start; only a goal without any arrow (the card deck) is kept behind the units, in the last layer.
  const modelledOrder = scope.boardOrder === true
  const trailing = new Set(modelledOrder ? declaredChildOrderRelations(fixture, scopeId).map(({ target }) => target)
    .filter(id => fixture.entries[id].kind !== 'unit' && !edges.some(edge => edge.source === id || edge.target === id)) : [])
  // On any other board the declared order adds constraints; one that the laid-out edges already imply adds nothing.
  const orderConstraints = modelledOrder ? [] : declaredChildOrderRelations(fixture, scopeId).filter(({ source, target }) => {
    if (!siblings.has(source) || !siblings.has(target) || reaches(target, source) || reaches(source, target)) return false
    laidOut.get(source)!.add(target)
    return true
  })
  // The remaining constraints fix layers and must never become edges of the laid-out graph. An edge needs
  // a port: a port of its own takes a place on the card's side and pushes a single arrow off the middle,
  // and a port shared with a drawn arrow makes ELK route both as one line with a common trunk, which shows
  // connections that do not exist. So each card gets its layer here, directly behind the last card it
  // follows through a drawn relation or a constraint, and ELK receives the layers as partitions, which
  // order the layers and leave ports and routes to the drawn relations alone. The two layer rules ELK
  // would otherwise apply itself are part of these layers, because ELK cannot combine them with
  // partitions: the unit's opening stands alone in the first layer, and terminal assessments stand in the
  // last. Drawn relations with a cycle have no such layers; that board is laid out by its drawn relations.
  const opening = scope.orientationGoalId !== undefined && siblings.has(scope.orientationGoalId) ? scope.orientationGoalId : undefined
  const layers = orderConstraints.length ? layersBehindPredecessors(ids, [...edges, ...orderConstraints,
    ...(opening === undefined ? [] : ids.filter(id => id !== opening).map(target => ({ source: opening, target })))]) : null
  if (layers) {
    const last = Math.max(...layers.values())
    for (const id of terminalAssessments) layers.set(id, last)
  }
  // A long chain continues in a second row instead of shrinking until nobody can read it. Many boxes without a
  // modelled order are explored by moving over them; rows would not bring them onto one screen.
  const columns = Math.max(0, ...(layers ?? layersBehindPredecessors(ids, edges))?.values() ?? []) + 1
  const columnGap = modelledOrder ? 52 : 76
  const wrappable = direction === 'RIGHT' && 2 * PADDING + columns * (nodeWidth + columnGap) - columnGap > READABLE_BOARD_WIDTH
    && (modelledOrder || ids.length <= OVERVIEW_BOX_LIMIT)
  const wrapped = wrappable && options.wrap !== false
  // Boxes that nothing connects would all stand in the first column. Groups without an opening before them or a deck
  // behind them fill the width of the screen instead, in learning order.
  const spread = direction === 'RIGHT' && modelledOrder && opening === undefined && !trailing.size && groupCount(ids, edges) > MAX_GROUPS_PER_COLUMN
  // Without any arrow the identifiers would decide what stands on top. The boxes keep the learning order instead,
  // so the numbered tasks of a paper read from the first to the last.
  const unconnected = !scope.declaredChildOrder && edges.length === 0
  const sourceSide: LayoutPortSide = direction === 'RIGHT' ? 'EAST' : 'SOUTH'
  const targetSide: LayoutPortSide = direction === 'RIGHT' ? 'WEST' : 'NORTH'
  const portSides = new Map<string, LayoutPortSide>()

  const graph: ElkNode = {
    id: `scope:${scopeId}`,
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': direction,
      'elk.edgeRouting': 'ORTHOGONAL',
      'elk.randomSeed': '17',
      'elk.padding': `[top=${PADDING},left=${PADDING},bottom=${PADDING},right=${PADDING}]`,
      'elk.spacing.nodeNode': '34',
      'elk.spacing.edgeNode': '20',
      'elk.spacing.edgeEdge': '10',
      'elk.spacing.componentComponent': '50',
      'elk.layered.spacing.nodeNodeBetweenLayers': String(columnGap),
      'elk.layered.spacing.edgeNodeBetweenLayers': '22',
      'elk.layered.spacing.edgeEdgeBetweenLayers': '12',
      'elk.layered.crossingMinimization.strategy': 'LAYER_SWEEP',
      'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX',
      'elk.layered.mergeEdges': 'false',
      // A unit entry needs one leading layer across the board, including its
      // disconnected resources and assessments that can be attempted directly.
      'elk.separateConnectedComponents': (scope.orientationGoalId || scope.declaredChildOrder) && !spread ? 'false' : 'true',
      ...(spread && { 'elk.aspectRatio': '1.8', 'elk.spacing.componentComponent': '34' }),
      ...((spread || unconnected) && { 'elk.layered.considerModelOrder.components': 'MODEL_ORDER' }),
      ...(scope.declaredChildOrder && { 'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES',
        ...(modelledOrder ? { 'elk.layered.layering.strategy': 'LONGEST_PATH_SOURCE' }
          : { 'elk.layered.crossingMinimization.forceNodeModelOrder': 'true' }) }),
      ...(layers && { 'elk.partitioning.activate': 'true' }),
    },
    children: (unconnected ? scope.children! : ids).map(id => ({
      id, width: nodeWidth, height: nodeHeight,
      layoutOptions: { 'elk.portConstraints': 'FIXED_SIDE', 'elk.nodeSize.constraints': '[]',
        ...(layers ? { 'elk.partitioning.partition': String(layers.get(id)) } : {
          ...(id === scope.orientationGoalId && { 'elk.layered.layering.layerConstraint': 'FIRST_SEPARATE' }),
          ...((terminalAssessments.has(id) || trailing.has(id)) && { 'elk.layered.layering.layerConstraint': 'LAST' }) }) },
      // Every drawn relation has its own two ports and nothing else has one: ELK spreads the ports of a
      // side evenly, so a single arrow leaves and enters a card at the middle of its side.
      ports: edges.flatMap(edge => {
        const portId = edge.source === id ? edge.sourceHandle : edge.target === id ? edge.targetHandle : null
        if (!portId) return []
        const side = edge.source === id ? sourceSide : targetSide
        portSides.set(portId, side)
        return [{ id: portId, width: 0, height: 0, layoutOptions: { 'elk.port.side': side } }]
      }),
    })),
    edges: edges.map(edge => declared.has(edge.id)
      ? { id: edge.id, sources: [edge.sourceHandle], targets: [edge.targetHandle], layoutOptions: { 'elk.layered.priority.direction': '10' } }
      : { id: edge.id, sources: [edge.sourceHandle], targets: [edge.targetHandle] }),
  }

  const wrapping = { 'elk.aspectRatio': '2.4', 'elk.layered.wrapping.strategy': 'MULTI_EDGE',
    'elk.layered.wrapping.cutting.strategy': 'MSD', 'elk.layered.wrapping.additionalEdgeSpacing': '14' }
  // ELK's wrapping can fail on a board whose layers are partitions: such a board keeps one row and offers no wrapping.
  let rowsFailed = false
  const result = wrapped
    ? await elk.layout({ ...graph, layoutOptions: { ...graph.layoutOptions, ...wrapping } }).catch(() => {
      rowsFailed = true
      return elk.layout(graph)
    })
    : await elk.layout(graph)
  const positions: LearningScopeLayout['positions'] = {}
  const ports: LearningScopeLayout['ports'] = {}
  for (const node of result.children ?? []) {
    if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) throw new Error(`Missing ELK position: ${node.id}`)
    positions[node.id] = { x: node.x!, y: node.y! }
    ports[node.id] = (node.ports ?? []).map(port => {
      if (!Number.isFinite(port.x) || !Number.isFinite(port.y)) throw new Error(`Missing ELK port: ${port.id}`)
      return { id: port.id, x: port.x!, y: port.y!, side: portSides.get(port.id)! }
    })
  }
  if (Object.keys(positions).length !== ids.length) throw new Error('ELK omitted visible siblings')
  const routes = new Map((result.edges ?? []).map(edge => [edge.id, edge]))
  return {
    positions, ports,
    edges: edges.map(edge => ({ ...edge, points: sectionPoints(routes.get(edge.id)?.sections ?? []) })),
    width: result.width ?? 0, height: result.height ?? 0, ...(wrappable && !rowsFailed && { wrappable: true as const }),
  }
}
