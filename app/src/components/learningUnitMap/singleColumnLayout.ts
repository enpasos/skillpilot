import type { LearningLayoutEdge, LearningScopeLayout } from './layoutTypes'

type EdgeDefinition = Omit<LearningLayoutEdge, 'points'>

const GAP = 30
const PADDING = 8
const FIRST_LANE = 14
const LANE = 9
/** Distance of a side arrow from the upper or lower edge of its box. */
const INSET = 14

/** The boxes in learning order, each one behind its prerequisites on this board; a cycle keeps the given order. */
function learningOrder(ids: readonly string[], edges: readonly EdgeDefinition[]): string[] {
  const order: string[] = []
  const placed = new Set<string>()
  const open = [...ids]
  while (open.length) {
    const next = open.findIndex(id => edges.every(edge => edge.target !== id || placed.has(edge.source)))
    const [id] = open.splice(Math.max(0, next), 1)
    order.push(id)
    placed.add(id)
  }
  return order
}

/**
 * A phone shows a board as one column in learning order, so only one direction scrolls and every box stays
 * readable. An arrow to the next box points straight down. An arrow to a box further away runs along the right
 * edge; the arrows of one box share a lane there, and a lane is used again as soon as it is free.
 */
export function singleColumnLayout(ids: readonly string[], edges: readonly EdgeDefinition[],
  nodeWidth: number, nodeHeight: number): LearningScopeLayout {
  const order = learningOrder(ids, edges)
  const rows = new Map(order.map((id, index) => [id, index]))
  const row = (id: string) => rows.get(id)!
  const top = (id: string) => PADDING + row(id) * (nodeHeight + GAP)
  const isNeighbour = (edge: EdgeDefinition) => Math.abs(row(edge.target) - row(edge.source)) === 1

  const distant = edges.filter(edge => !isNeighbour(edge))
  const spans = [...new Set(distant.map(edge => edge.source))].map(source => {
    const covered = [row(source), ...distant.filter(edge => edge.source === source).map(edge => row(edge.target))]
    return { source, from: Math.min(...covered), to: Math.max(...covered) }
  }).sort((a, b) => (a.to - a.from) - (b.to - b.from) || a.from - b.from)
  const lanes: { from: number; to: number }[][] = []
  const laneOf = new Map<string, number>()
  for (const span of spans) {
    let lane = lanes.findIndex(used => used.every(other => other.to <= span.from || other.from >= span.to))
    if (lane < 0) lane = lanes.push([]) - 1
    lanes[lane].push(span)
    laneOf.set(span.source, lane)
  }

  const positions: LearningScopeLayout['positions'] = {}
  const ports: LearningScopeLayout['ports'] = {}
  for (const id of order) {
    positions[id] = { x: PADDING, y: top(id) }
    ports[id] = []
  }
  const right = PADDING + nodeWidth
  const middle = nodeWidth / 2
  const routed = edges.map(edge => {
    if (isNeighbour(edge)) {
      const down = row(edge.target) > row(edge.source)
      const leave = down ? nodeHeight : 0, arrive = down ? 0 : nodeHeight
      ports[edge.source].push({ id: edge.sourceHandle, x: middle, y: leave, side: 'SOUTH' })
      ports[edge.target].push({ id: edge.targetHandle, x: middle, y: arrive, side: 'NORTH' })
      return { ...edge, points: [{ x: PADDING + middle, y: top(edge.source) + leave }, { x: PADDING + middle, y: top(edge.target) + arrive }] }
    }
    const arrivals = distant.filter(other => other.target === edge.target)
      .sort((a, b) => laneOf.get(a.source)! - laneOf.get(b.source)!)
    const leave = nodeHeight - INSET
    const arrive = INSET + arrivals.indexOf(edge) * Math.min(11, (nodeHeight - 3 * INSET) / Math.max(1, arrivals.length - 1))
    ports[edge.source].push({ id: edge.sourceHandle, x: nodeWidth, y: leave, side: 'SOUTH' })
    ports[edge.target].push({ id: edge.targetHandle, x: nodeWidth, y: arrive, side: 'NORTH' })
    const lane = right + FIRST_LANE + laneOf.get(edge.source)! * LANE
    return { ...edge, points: [{ x: right, y: top(edge.source) + leave }, { x: lane, y: top(edge.source) + leave },
      { x: lane, y: top(edge.target) + arrive }, { x: right, y: top(edge.target) + arrive }] }
  })
  return {
    positions, ports, edges: routed,
    width: right + (lanes.length ? FIRST_LANE + (lanes.length - 1) * LANE : 0) + PADDING,
    height: PADDING * 2 + order.length * nodeHeight + (order.length - 1) * GAP,
  }
}
