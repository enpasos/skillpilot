import assert from 'node:assert/strict'
import { deriveBoardOrder, type BoardOrderEdge, type BoardOrderInput, type BoardOrderNode } from './boardOrder'

const show = (edges: readonly BoardOrderEdge[]) => edges.map(edge => `${edge.source}->${edge.target}[${edge.kinds.join('+')}]`)
const requiresOf = (requires: Record<string, string[]>) => (goalId: string) => requires[goalId] ?? []
/** E3 as the unit validator states it: demand between two units that the declared order alone does not cover. */
const uncoveredUnitDemand = (input: BoardOrderInput) => {
  const declared = deriveBoardOrder({ nodes: input.nodes, after: input.after })
  const units = new Set(input.nodes.filter(node => node.goalIds).map(node => node.id))
  return show(deriveBoardOrder(input).demand.filter(edge => units.has(edge.source) && units.has(edge.target)
    && !declared.precedes(edge.source, edge.target)))
}
/** E4: a declared `after` that already follows from the other declared `after`. */
const redundantAfter = (input: BoardOrderInput) => show(deriveBoardOrder({ nodes: input.nodes, after: input.after }).implied)

// The Product Owner's example (30 November 2026) on the board of Part I: A = U3, C = U5, with
// U4 = M between them (C after M after A), and B the integrating goal whose `requires` reach a
// goal of A and a goal of C. B comes after A and after C; only "B after C" is modelled.
const A: BoardOrderNode = { id: 'A', goalIds: ['a1', 'a2'] }
const M: BoardOrderNode = { id: 'M', goalIds: ['m'] }
const C: BoardOrderNode = { id: 'C', goalIds: ['c'] }
const chain = [{ unit: 'M', after: 'A' }, { unit: 'C', after: 'M' }]

{
  // 1. B is an own goal of the parent.
  const input: BoardOrderInput = { nodes: [A, M, C, { id: 'b' }], after: chain, requiresOf: requiresOf({ b: ['a2', 'c'] }) }
  const order = deriveBoardOrder(input)
  assert.deepEqual(show(order.demand), ['A->b[demand]', 'C->b[demand]'])
  assert.deepEqual(order.demand[0].witnesses, [{ goalId: 'b', requiredGoalId: 'a2' }])
  assert.deepEqual(show(order.generators), ['A->M[after]', 'M->C[after]', 'A->b[demand]', 'C->b[demand]'])
  assert.deepEqual(show(order.hasse), ['A->M[after]', 'M->C[after]', 'C->b[demand]'], 'only "B after C" is modelled')
  assert.deepEqual(order.implied.map(edge => `${edge.source}->${edge.target} via ${edge.via}`), ['A->b via M'])
  assert.deepEqual(order.cycles, [])
  assert(order.precedes('A', 'b') && order.precedes('A', 'C') && order.precedes('M', 'b') && !order.precedes('b', 'A') && !order.precedes('A', 'A'))
  assert.deepEqual([...order.following.get('A')!].sort(), ['C', 'M', 'b'])
  assert.deepEqual(uncoveredUnitDemand(input), [], 'demand on an own goal is no matter of E3')
  assert.deepEqual(redundantAfter(input), [])
  // The result follows the pairs, not the order in which they are stated.
  const shuffled = deriveBoardOrder({ nodes: [{ id: 'b' }, C, M, A], after: [...chain].reverse(), requiresOf: requiresOf({ b: ['c', 'a2'] }) })
  assert.deepEqual(show(shuffled.hasse).sort(), show(order.hasse).sort())
}
{
  // 2. B is a child unit and nothing is declared for it: the same order, and E3 names the two gaps.
  const input: BoardOrderInput = { nodes: [A, M, C, { id: 'B', goalIds: ['b1', 'b2'] }], after: chain,
    requiresOf: requiresOf({ b1: ['a1'], b2: ['c'] }) }
  const order = deriveBoardOrder(input)
  assert.deepEqual(show(order.hasse), ['A->M[after]', 'M->C[after]', 'C->B[demand]'])
  assert.deepEqual(order.implied.map(edge => `${edge.source}->${edge.target} via ${edge.via}`), ['A->B via M'])
  assert.deepEqual(uncoveredUnitDemand(input), ['A->B[demand]', 'C->B[demand]'])
}
{
  // 3. B is a child unit and "B after C" is declared.
  const input: BoardOrderInput = { nodes: [A, M, C, { id: 'B', goalIds: ['b1', 'b2'] }], after: [...chain, { unit: 'B', after: 'C' }],
    requiresOf: requiresOf({ b1: ['a1'], b2: ['c'] }) }
  const order = deriveBoardOrder(input)
  assert.deepEqual(show(order.hasse), ['A->M[after]', 'M->C[after]', 'C->B[after+demand]'])
  assert.deepEqual(show(order.implied), ['A->B[demand]'])
  assert.deepEqual(uncoveredUnitDemand(input), [])
  assert.deepEqual(redundantAfter(input), [])
}
{
  // 4. "B after C" and "B after A" are declared: the second already follows (E4) and is not modelled.
  const input: BoardOrderInput = { nodes: [A, M, C, { id: 'B', goalIds: ['b1', 'b2'] }],
    after: [...chain, { unit: 'B', after: 'C' }, { unit: 'B', after: 'A' }], requiresOf: requiresOf({ b1: ['a1'], b2: ['c'] }) }
  const order = deriveBoardOrder(input)
  assert.deepEqual(show(order.hasse), ['A->M[after]', 'M->C[after]', 'C->B[after+demand]'])
  assert.deepEqual(show(order.implied), ['A->B[after+demand]'])
  assert.deepEqual(redundantAfter(input), ['A->B[after]'])
}
{
  // 5. A goal of A requires b, against the order: a cycle with a witnessing `requires`, and no Hasse diagram.
  const order = deriveBoardOrder({ nodes: [A, M, C, { id: 'b' }], after: chain, requiresOf: requiresOf({ b: ['a2', 'c'], a1: ['b'] }) })
  assert.equal(order.cycles.length, 1)
  assert.deepEqual(order.cycles[0].nodes, ['A', 'b'], 'the shortest cycle through the first node on it')
  assert.deepEqual(show(order.cycles[0].edges), ['A->b[demand]', 'b->A[demand]'])
  assert.deepEqual(order.cycles[0].witness, { goalId: 'b', requiredGoalId: 'a2' })
  assert.deepEqual(order.implied, [])
  assert.equal(order.hasse.length, order.generators.length, 'nothing is reduced on a board with a cycle')
  assert(order.precedes('A', 'A') && order.precedes('b', 'b') && order.precedes('C', 'C') && order.precedes('M', 'M'))
}
{
  // 6. The opening comes first by rule; an opening that requires a goal of A closes a cycle.
  const nodes = [{ id: 'o' }, A, M, C, { id: 'b' }]
  const sound = deriveBoardOrder({ nodes, after: chain, requiresOf: requiresOf({ b: ['a2', 'c'], a1: ['o'] }), openingId: 'o' })
  assert.deepEqual(show(sound.hasse), ['A->M[after]', 'M->C[after]', 'o->A[demand+opening]', 'C->b[demand]'],
    'the opening leads only to the nodes nothing else precedes')
  assert.deepEqual(show(sound.implied), ['A->b[demand]', 'o->M[opening]', 'o->C[opening]', 'o->b[opening]'])
  const cyclic = deriveBoardOrder({ nodes, after: chain, requiresOf: requiresOf({ b: ['a2', 'c'], o: ['a1'] }), openingId: 'o' })
  assert.deepEqual(cyclic.cycles.map(cycle => cycle.nodes), [['o', 'A']])
  assert.deepEqual(show(cyclic.cycles[0].edges), ['o->A[opening]', 'A->o[demand]'])
  assert.deepEqual(cyclic.cycles[0].witness, { goalId: 'o', requiredGoalId: 'a1' })
}
{
  // Two separate cycles are two findings; a cycle of declared order alone has no witness.
  const order = deriveBoardOrder({ nodes: [A, M, C, { id: 'x' }, { id: 'y' }],
    after: [...chain, { unit: 'A', after: 'C' }], requiresOf: requiresOf({ x: ['y'], y: ['x'] }) })
  assert.deepEqual(order.cycles.map(cycle => cycle.nodes), [['A', 'M', 'C'], ['x', 'y']])
  assert.equal(order.cycles[0].witness, undefined)
  assert.deepEqual(order.cycles[1].witness, { goalId: 'y', requiredGoalId: 'x' })
}
{
  // Demand lifted by the caller joins the demand lifted here; pairs outside the board and loops are ignored.
  const order = deriveBoardOrder({ nodes: [A, C, { id: 'b' }], requiresOf: requiresOf({ c: ['a1', 'elsewhere'], a2: ['a1'] }),
    demand: [{ source: 'C', target: 'b', witnesses: [{ goalId: 'b', requiredGoalId: 'c' }] }, { source: 'A', target: 'C' },
      { source: 'b', target: 'b' }, { source: 'gone', target: 'b' }], after: [{ unit: 'C', after: 'gone' }] })
  assert.deepEqual(show(order.generators), ['A->C[demand]', 'C->b[demand]'])
  assert.deepEqual(order.generators[0].witnesses, [{ goalId: 'c', requiredGoalId: 'a1' }])
  assert.deepEqual(show(order.hasse), ['A->C[demand]', 'C->b[demand]'])
}

{
  // A goal under two nodes has no place on the board: it lifts nothing (R4 is another rule's finding).
  const order = deriveBoardOrder({ nodes: [{ id: 'U', goalIds: ['q1', 'shared'] }, { id: 'V', goalIds: ['q2', 'shared'] }],
    requiresOf: requiresOf({ q1: ['shared'], q2: ['shared'] }) })
  assert.deepEqual([order.generators, order.cycles], [[], []])
}

console.log('Board order tests passed: the Product Owner\'s example in six variants, cycles with a witness, lifted and supplied demand.')
