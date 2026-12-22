/**
 * The order of a board (Graph Definition §11.5, rule E2).
 *
 * A board P is a learning unit with its nodes N(P): its child units and its own atomic goals.
 * T(n) is the set of atomic goals under a node (T(g) = {g} for an own goal g). With R the authored
 * `requires` between atomic goals, (x, y) ∈ R meaning "y requires x":
 *
 *   D_P = {(m, n) : m ≠ n, (T(m) × T(n)) ∩ R ≠ ∅}     lifted demand
 *   A_P = {(m, n) : "n after m" is declared}           declared order
 *   S_P = {o} × (N(P) \ {o})                           the opening o comes first (a rule, not demand)
 *   Z(P) = own goals other than o that no child unit follows through A_P ∪ D_P,     closing goals
 *          without a card deck that a node other than o precedes through D_P
 *   C_P = Children(P) × Z(P)                           every child unit comes before the closing goals (a rule)
 *   ≤_P = (A_P ∪ D_P ∪ S_P ∪ C_P)*                     board order
 *   H_P = the Hasse diagram of ≤_P                     modelled order
 *
 * The generators must be acyclic; then ≤_P is a partial order and H_P its transitive reduction.
 * C_P never closes a cycle: a closing goal precedes no child unit, by its definition.
 * A card deck needs the goals of its cards: a caller lifts them to D_P with its other demand. The deck
 * follows the nodes that hold them and closes its board only where no node but the opening holds one.
 * Direct demand suffices: where every board of a course is acyclic, a chain of `requires` between
 * two goals of one board cannot leave the board, so demand lifted from the transitive closure of R
 * already lies in ≤_P. This module is pure; the unit validator (`LU-E2`), the goal book (`GBU-011`),
 * the learner map and the Gymnasium report share it.
 */

/** A node of a board: a child unit with the atomic goals under it, or an own atomic goal. */
export interface BoardOrderNode {
  id: string
  /** T(n) of a child unit. Absent for an own atomic goal, which is its own only goal. */
  goalIds?: readonly string[]
  /** Whether the node is a child unit. A node with `goalIds` is one; a caller that lifts the demand itself says so here. */
  unit?: boolean
  /** Whether the node is a card deck: it is a closing goal only where no node but the opening precedes it through D_P. */
  deck?: boolean
}

export type BoardOrderKind = 'after' | 'demand' | 'opening' | 'closing'

/** One authored `requires`: `goalId` requires `requiredGoalId`. */
export interface BoardOrderWitness {
  goalId: string
  requiredGoalId: string
}

/** A generator of the board order: `source` comes before `target`. */
export interface BoardOrderEdge {
  source: string
  target: string
  /** Why: declared `after`, lifted demand, the opening rule, the closing rule; in this order where several hold. */
  kinds: BoardOrderKind[]
  /** The authored `requires` that lift to this pair, where the demand was lifted here. */
  witnesses: BoardOrderWitness[]
}

export interface BoardOrderInput {
  nodes: readonly BoardOrderNode[]
  /** A_P: `unit` comes after `after`. */
  after?: readonly { unit: string; after: string }[]
  /** R: the atomic goals an atomic goal requires. Lifted to the nodes through their `goalIds`. */
  requiresOf?: (goalId: string) => readonly string[]
  /** Demand a caller has lifted already: `target` needs `source`. Joined with the demand lifted from `requiresOf`. */
  demand?: readonly { source: string; target: string; witnesses?: readonly BoardOrderWitness[] }[]
  /** The board's opening o, one of its nodes. */
  openingId?: string
}

export interface BoardOrderCycle {
  /** The nodes of one shortest cycle, each before the next and the last before the first. */
  nodes: string[]
  /** `edges[i]` leads from `nodes[i]` to the next node of the cycle. */
  edges: BoardOrderEdge[]
  /** One authored `requires` on the cycle, where a step of it is lifted demand with a known witness. */
  witness?: BoardOrderWitness
}

export interface BoardOrderResult {
  /** D_P, one edge per ordered pair of nodes. */
  demand: BoardOrderEdge[]
  /** Z(P): the own goals, other than the opening, that no child unit follows; empty on a board without child units. */
  closingGoals: string[]
  /** A_P ∪ D_P ∪ S_P ∪ C_P, one edge per ordered pair of nodes, in order of first appearance. */
  generators: BoardOrderEdge[]
  /** One cycle for every set of nodes that lie on common cycles; empty exactly when ≤_P is a partial order. */
  cycles: BoardOrderCycle[]
  /** The strict order: the nodes that come after each node. With a cycle a node follows itself. */
  following: ReadonlyMap<string, ReadonlySet<string>>
  /** `source` <_P `target`. */
  precedes: (source: string, target: string) => boolean
  /** H_P. With a cycle there is no Hasse diagram: every generator stays, nothing is reduced. */
  hasse: BoardOrderEdge[]
  /** Generators that follow from a longer path; `via` is the first step of one such path. Empty with a cycle. */
  implied: Array<BoardOrderEdge & { via: string }>
}

const KIND_ORDER: readonly BoardOrderKind[] = ['after', 'demand', 'opening', 'closing']
const pairKey = (source: string, target: string) => `${source}\u0000${target}`

export function deriveBoardOrder(input: BoardOrderInput): BoardOrderResult {
  const nodeIds: string[] = []
  const known = new Set<string>()
  for (const node of input.nodes) if (!known.has(node.id)) { known.add(node.id); nodeIds.push(node.id) }

  const byPair = new Map<string, BoardOrderEdge>()
  const add = (source: string, target: string, kind: BoardOrderKind, witnesses: readonly BoardOrderWitness[] = []) => {
    if (source === target || !known.has(source) || !known.has(target)) return
    const key = pairKey(source, target)
    const edge = byPair.get(key) ?? { source, target, kinds: [], witnesses: [] }
    byPair.set(key, edge)
    if (!edge.kinds.includes(kind)) edge.kinds = KIND_ORDER.filter(candidate => candidate === kind || edge.kinds.includes(candidate))
    for (const witness of witnesses) {
      if (!edge.witnesses.some(other => other.goalId === witness.goalId && other.requiredGoalId === witness.requiredGoalId)) {
        edge.witnesses.push({ goalId: witness.goalId, requiredGoalId: witness.requiredGoalId })
      }
    }
  }

  // A_P
  for (const order of input.after ?? []) add(order.after, order.unit, 'after')
  // D_P: lift every authored `requires` between goals of two different nodes. A goal under two
  // nodes has no place on the board (rule R4 reports it) and lifts nothing.
  if (input.requiresOf) {
    const nodeOfGoal = new Map<string, string | null>()
    for (const node of input.nodes) for (const goalId of node.goalIds ?? [node.id]) {
      const holder = nodeOfGoal.get(goalId)
      nodeOfGoal.set(goalId, holder === undefined || holder === node.id ? node.id : null)
    }
    for (const [goalId, target] of nodeOfGoal) {
      if (target === null) continue
      for (const requiredGoalId of input.requiresOf(goalId)) {
        const source = nodeOfGoal.get(requiredGoalId)
        if (typeof source === 'string') add(source, target, 'demand', [{ goalId, requiredGoalId }])
      }
    }
  }
  for (const pair of input.demand ?? []) add(pair.source, pair.target, 'demand', pair.witnesses)
  // S_P
  const opening = input.openingId !== undefined && known.has(input.openingId) ? input.openingId : undefined
  if (opening !== undefined) for (const id of nodeIds) add(opening, id, 'opening')
  // C_P: a closing goal is an own goal, not the opening, from which declared order and demand lead to no child unit.
  // A card deck that needs a goal of another node than the opening follows that node instead.
  const unitIds = new Set(input.nodes.filter(node => node.unit ?? node.goalIds !== undefined).map(node => node.id))
  const placedDecks = new Set(input.nodes.filter(node => node.deck && [...byPair.values()].some(edge =>
    edge.target === node.id && edge.source !== opening && edge.kinds.includes('demand'))).map(node => node.id))
  const closingGoals: string[] = []
  if (unitIds.size) {
    const leads = new Map<string, string[]>(nodeIds.map(id => [id, []]))
    for (const edge of byPair.values()) if (edge.kinds.includes('after') || edge.kinds.includes('demand')) leads.get(edge.source)!.push(edge.target)
    for (const id of nodeIds) {
      if (unitIds.has(id) || id === opening || placedDecks.has(id)) continue
      const seen = new Set<string>([id]), pending = [...leads.get(id)!]
      let unitFollows = false
      while (pending.length && !unitFollows) {
        const next = pending.pop()!
        if (seen.has(next)) continue
        seen.add(next)
        if (unitIds.has(next)) unitFollows = true
        else pending.push(...leads.get(next)!)
      }
      if (!unitFollows) closingGoals.push(id)
    }
    for (const unit of nodeIds) if (unitIds.has(unit)) for (const goal of closingGoals) add(unit, goal, 'closing')
  }

  const generators = [...byPair.values()]
  const successors = new Map<string, string[]>(nodeIds.map(id => [id, []]))
  for (const edge of generators) successors.get(edge.source)!.push(edge.target)

  const following = new Map<string, Set<string>>()
  for (const id of nodeIds) {
    const seen = new Set<string>(), pending = [...successors.get(id)!]
    while (pending.length) {
      const next = pending.pop()!
      if (seen.has(next)) continue
      seen.add(next)
      pending.push(...successors.get(next)!)
    }
    following.set(id, seen)
  }
  const precedes = (source: string, target: string) => following.get(source)?.has(target) ?? false

  // Nodes on common cycles form one class; each class reports one shortest cycle through its first node.
  const cycles: BoardOrderCycle[] = []
  const reported = new Set<string>()
  for (const start of nodeIds) {
    if (reported.has(start) || !precedes(start, start)) continue
    const members = new Set(nodeIds.filter(id => id === start || (precedes(start, id) && precedes(id, start))))
    members.forEach(id => reported.add(id))
    const cameFrom = new Map<string, string>()
    const queue = [start]
    let last: string | undefined
    for (let index = 0; index < queue.length && last === undefined; index++) {
      for (const next of successors.get(queue[index])!) {
        if (next === start) { last = queue[index]; break }
        if (!members.has(next) || cameFrom.has(next)) continue
        cameFrom.set(next, queue[index])
        queue.push(next)
      }
    }
    const nodes = [last!]
    while (nodes[0] !== start) nodes.unshift(cameFrom.get(nodes[0])!)
    const edges = nodes.map((id, index) => byPair.get(pairKey(id, nodes[(index + 1) % nodes.length]))!)
    const witness = edges.find(edge => edge.witnesses.length)?.witnesses[0]
    cycles.push({ nodes, edges, ...(witness ? { witness } : {}) })
  }

  const hasse: BoardOrderEdge[] = []
  const implied: Array<BoardOrderEdge & { via: string }> = []
  for (const edge of generators) {
    const via = cycles.length ? undefined
      : successors.get(edge.source)!.find(middle => middle !== edge.target && precedes(middle, edge.target))
    if (via === undefined) hasse.push(edge)
    else implied.push({ ...edge, via })
  }
  return { demand: generators.filter(edge => edge.kinds.includes('demand')), closingGoals, generators, cycles, following, precedes, hasse, implied }
}
