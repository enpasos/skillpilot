import { mapEntryPath } from './mapEntryPath'
import type { LearningMapFixture, MapEntryKind } from './types'

/** An atomic goal at the far end of a direct prerequisite that leaves the board. */
export interface OutsideConnection {
  goalId: string
  title: string
  /** The goal's kind on the map, which the open mark shows; absent when the map does not show the goal. */
  kind?: MapEntryKind
  /** Titles of the units that hold the goal, outermost first ("Part I", "U6"); empty at the top level. */
  unitPath: string[]
  /** The board that holds the goal; bundling groups by it. */
  unitId?: string
  /** False when the map does not show the goal (for example a hidden subject): named, never a jump target. */
  onMap: boolean
  /** Demand against the declared order (Rückgriff): the needing goal's unit comes before the needed goal's unit. */
  backward: boolean
}

export interface OutsideConnections { needs: OutsideConnection[]; neededBy: OutsideConnection[] }
export interface OutsideConnectionGroup { key: string; unitPath: string[]; onMap: boolean; connections: OutsideConnection[] }

interface ConnectionIndex { prerequisites: Map<string, string[]>; dependents: Map<string, string[]>; backward: Set<string>; order: Map<string, number> }
const indexes = new WeakMap<LearningMapFixture, ConnectionIndex>()

/** Direct atomic demand between the goals of the map and its reverse, read once per fixture. */
export function outsideConnectionIndex(fixture: LearningMapFixture): ConnectionIndex {
  const cached = indexes.get(fixture)
  if (cached) return cached
  const prerequisites = new Map<string, string[]>()
  const dependents = new Map<string, string[]>()
  const order = new Map<string, number>()
  const visit = (id: string) => {
    if (order.has(id) || !fixture.entries[id]) return
    order.set(id, order.size)
    fixture.entries[id].children?.forEach(visit)
  }
  visit(fixture.rootId)
  for (const id of order.keys()) {
    if (id === fixture.rootId || fixture.entries[id].children?.length) continue
    const records = fixture.getRequirementContext?.(id)
    // The atoms of a goal group shown as one box explain its demand; they never lie outside it.
    const inner = new Set([id, ...records?.map(record => record.dependentGoalId) ?? []])
    const sources = [...new Set(records ? records.flatMap(record => record.sourceGoalIds) : fixture.entries[id].requires)]
      .filter(source => !inner.has(source))
    prerequisites.set(id, sources)
    for (const source of sources) dependents.set(source, [...dependents.get(source) ?? [], id])
  }
  const backward = new Set<string>()
  for (const [scopeId, relations] of Object.entries(fixture.scopeRelations ?? {})) for (const relation of relations) {
    if (relation.backward) backward.add(`${scopeId}\u0000${relation.source}\u0000${relation.target}`)
  }
  const index = { prerequisites, dependents, backward, order }
  indexes.set(fixture, index)
  return index
}

/** For the selected goal of a board, its direct prerequisites and dependents that are not children of that board, in map order. */
export function getOutsideConnections(fixture: LearningMapFixture, scopeId: string, goalId: string): OutsideConnections {
  const index = outsideConnectionIndex(fixture)
  const board = new Set(fixture.entries[scopeId]?.children ?? [])
  const pathOf = (id: string) => fixture.entries[id] ? mapEntryPath(fixture, id, scopeId) : null
  // The red mark of the unit arrow at the board where the two goals' paths part.
  const isBackward = (source: string, dependent: string) => {
    const from = pathOf(source), to = pathOf(dependent)
    if (!from || !to) return false
    let common = 0
    while (common < from.length && common < to.length && from[common] === to[common]) common++
    return common > 0 && common < from.length && common < to.length
      && index.backward.has(`${from[common - 1]}\u0000${from[common]}\u0000${to[common]}`)
  }
  const describe = (id: string, backward: boolean): OutsideConnection => {
    const path = pathOf(id)
    return { goalId: id, title: fixture.entries[id]?.title ?? fixture.contextGoalTitles?.[id] ?? id,
      ...(fixture.entries[id] && { kind: fixture.entries[id].kind }),
      unitPath: path ? path.slice(1, -1).map(unit => fixture.entries[unit]?.title ?? unit) : [],
      ...(path && { unitId: path[path.length - 2] }), onMap: !!path, backward }
  }
  const rank = (id: string) => index.order.get(id) ?? Number.MAX_SAFE_INTEGER
  const outside = (ids: readonly string[] = []) => ids.filter(id => id !== goalId && !board.has(id)).sort((a, b) => rank(a) - rank(b))
  return {
    needs: outside(index.prerequisites.get(goalId)).map(id => describe(id, isBackward(id, goalId))),
    neededBy: outside(index.dependents.get(goalId)).map(id => describe(id, isBackward(goalId, id))),
  }
}

/** More than six entries on one side are bundled by unit, in map order; up to six stay a plain list (`null`). */
export function bundleOutsideConnections(connections: readonly OutsideConnection[], limit = 6): OutsideConnectionGroup[] | null {
  if (connections.length <= limit) return null
  const groups = new Map<string, OutsideConnectionGroup>()
  for (const connection of connections) {
    const key = connection.unitId ?? ''
    const group = groups.get(key) ?? { key, unitPath: connection.unitPath, onMap: connection.onMap, connections: [] }
    group.connections.push(connection)
    groups.set(key, group)
  }
  return [...groups.values()]
}
