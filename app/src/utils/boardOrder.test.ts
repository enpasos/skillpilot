import assert from 'node:assert/strict'
import { deriveBoardOrder, type BoardOrderEdge, type BoardOrderInput, type BoardOrderNode } from './boardOrder'

const show = (edges: readonly BoardOrderEdge[]) => edges.map(edge => `${edge.source}->${edge.target}[${edge.kinds.join('+')}]`)
const via = (order: ReturnType<typeof deriveBoardOrder>) => order.implied.map(edge => `${edge.source}->${edge.target} via ${edge.via}`)
const requiresOf = (requires: Record<string, string[]>) => (goalId: string) => requires[goalId] ?? []
/** The declared order alone, as E3 and E4 read it: the child units and their `after`. */
const declaredOrder = (input: BoardOrderInput) => deriveBoardOrder({ nodes: input.nodes.filter(node => node.goalIds), after: input.after })
/** E3 as the unit validator states it: demand between two units that the declared order alone does not cover. */
const uncoveredUnitDemand = (input: BoardOrderInput) => {
  const declared = declaredOrder(input)
  const units = new Set(input.nodes.filter(node => node.goalIds).map(node => node.id))
  return show(deriveBoardOrder(input).demand.filter(edge => units.has(edge.source) && units.has(edge.target)
    && !declared.precedes(edge.source, edge.target)))
}
/** E4: a declared `after` that already follows from the other declared `after`. */
const redundantAfter = (input: BoardOrderInput) => show(declaredOrder(input).implied)

// The Product Owner's first example (30 November 2026): the units A, M and C in declared order (C after M
// after A) and B, a goal of the parent whose `requires` reach a goal of A and a goal of C. B comes after A
// and after C; only "B after C" is modelled.
const A: BoardOrderNode = { id: 'A', goalIds: ['a1', 'a2'] }
const M: BoardOrderNode = { id: 'M', goalIds: ['m'] }
const C: BoardOrderNode = { id: 'C', goalIds: ['c'] }
const chain = [{ unit: 'M', after: 'A' }, { unit: 'C', after: 'M' }]

{
  // 1. B is an own goal of the parent. No child unit follows it, so it is a closing goal: every unit comes before it.
  const input: BoardOrderInput = { nodes: [A, M, C, { id: 'b' }], after: chain, requiresOf: requiresOf({ b: ['a2', 'c'] }) }
  const order = deriveBoardOrder(input)
  assert.deepEqual(show(order.demand), ['A->b[demand+closing]', 'C->b[demand+closing]'])
  assert.deepEqual(order.demand[0].witnesses, [{ goalId: 'b', requiredGoalId: 'a2' }])
  assert.deepEqual(order.closingGoals, ['b'])
  assert.deepEqual(show(order.generators), ['A->M[after]', 'M->C[after]', 'A->b[demand+closing]', 'C->b[demand+closing]', 'M->b[closing]'])
  assert.deepEqual(show(order.hasse), ['A->M[after]', 'M->C[after]', 'C->b[demand+closing]'], 'only "B after C" is modelled')
  assert.deepEqual(via(order), ['A->b via M', 'M->b via C'])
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
  // The Product Owner's second example (Part II of the linear algebra course): the units U8, U9 "Determinants" and U10
  // in declared order, and the goal "Measure areas and volumes" of the part, which requires a goal of U8 and a goal
  // of U9 and none of U10. Demand alone would hang it on U9. As a closing goal it comes after every unit of the part:
  // it hangs on the last unit U10, and exactly one arrow leaves U9.
  const U8: BoardOrderNode = { id: 'U8', goalIds: ['qr'] }, U9: BoardOrderNode = { id: 'U9', goalIds: ['volume-by-determinant'] }
  const U10: BoardOrderNode = { id: 'U10', goalIds: ['powers', 'difference-equations'] }
  const part: BoardOrderInput = { nodes: [{ id: 'start' }, U8, U9, U10, { id: 'eigenvalues-of-projections' }, { id: 'measure' }, { id: 'deck' }, { id: 'exam' }],
    after: [{ unit: 'U9', after: 'U8' }, { unit: 'U10', after: 'U9' }], openingId: 'start',
    requiresOf: requiresOf({ 'eigenvalues-of-projections': ['powers'], measure: ['qr', 'volume-by-determinant'], exam: ['eigenvalues-of-projections', 'measure'] }) }
  const order = deriveBoardOrder(part)
  assert.deepEqual(order.closingGoals, ['eigenvalues-of-projections', 'measure', 'deck', 'exam'])
  assert.deepEqual(show(order.hasse), ['U8->U9[after]', 'U9->U10[after]', 'U10->eigenvalues-of-projections[demand+closing]',
    'eigenvalues-of-projections->exam[demand]', 'measure->exam[demand]', 'start->U8[opening]', 'U10->measure[closing]', 'U10->deck[closing]'])
  assert.deepEqual(order.hasse.filter(edge => edge.source === 'U9').map(edge => edge.target), ['U10'], 'exactly one arrow leaves Determinants')
  assert(order.implied.some(edge => edge.source === 'U9' && edge.target === 'measure' && edge.via === 'U10'), 'U9 before the goal follows through U10')
  assert(order.precedes('U9', 'measure') && order.precedes('U10', 'measure') && order.precedes('U10', 'deck'))
  assert.deepEqual(order.cycles, [])
  // Without the closing goals' unit flags the same data is the pure demand order, in which the goal hangs on U9.
  const demandOnly = deriveBoardOrder({ ...part, nodes: part.nodes.map(node => ({ ...node, unit: false })) })
  assert.deepEqual(demandOnly.closingGoals, [])
  assert(demandOnly.hasse.some(edge => edge.source === 'U9' && edge.target === 'measure') && !demandOnly.precedes('U10', 'measure'))
}
{
  // Which own goals close a unit. A goal that a child unit needs comes before that unit and is no closing goal, also
  // when it needs an earlier unit itself. A goal behind such a goal is no closing goal either. The opening never is.
  const order = deriveBoardOrder({ nodes: [{ id: 'o' }, A, M, C, { id: 'base' }, { id: 'bridge' }, { id: 'before-bridge' }, { id: 'last' }, { id: 'alone' }],
    after: chain, openingId: 'o', requiresOf: requiresOf({ a1: ['base'], bridge: ['a2', 'before-bridge'], c: ['bridge'], last: ['c'] }) })
  assert.deepEqual(order.closingGoals, ['last', 'alone'])
  assert.deepEqual(order.cycles, [], 'the closing rule closes no cycle')
  assert(order.precedes('base', 'A') && order.precedes('A', 'bridge') && order.precedes('bridge', 'C') && order.precedes('C', 'alone'))
  assert(!order.precedes('C', 'bridge') && !order.precedes('M', 'before-bridge'))
  assert.deepEqual(order.hasse.filter(edge => edge.kinds.includes('closing')).map(edge => `${edge.source}->${edge.target}`), ['C->last', 'C->alone'])
  // A board without child units has no closing goals; the rule orders units and goals only.
  const simple = deriveBoardOrder({ nodes: [{ id: 'o' }, { id: 'g' }, { id: 'h' }], openingId: 'o', requiresOf: requiresOf({ h: ['g'] }) })
  assert.deepEqual([simple.closingGoals, show(simple.hasse)], [[], ['g->h[demand]', 'o->g[opening]']])
  // A caller that has lifted the demand itself names the units.
  const lifted = deriveBoardOrder({ nodes: [{ id: 'U', unit: true }, { id: 'V', unit: true }, { id: 'z' }], after: [{ unit: 'V', after: 'U' }],
    demand: [{ source: 'U', target: 'z' }] })
  assert.deepEqual([lifted.closingGoals, show(lifted.hasse)], [['z'], ['U->V[after]', 'V->z[closing]']])
}
{
  // 2. B is a child unit and nothing is declared for it: the same order, and E3 names the two gaps.
  const input: BoardOrderInput = { nodes: [A, M, C, { id: 'B', goalIds: ['b1', 'b2'] }], after: chain,
    requiresOf: requiresOf({ b1: ['a1'], b2: ['c'] }) }
  const order = deriveBoardOrder(input)
  assert.deepEqual(show(order.hasse), ['A->M[after]', 'M->C[after]', 'C->B[demand]'])
  assert.deepEqual(via(order), ['A->B via M'])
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
  // b precedes a unit, so it is no closing goal, and the closing rule has no part in the cycle.
  const order = deriveBoardOrder({ nodes: [A, M, C, { id: 'b' }], after: chain, requiresOf: requiresOf({ b: ['a2', 'c'], a1: ['b'] }) })
  assert.deepEqual(order.closingGoals, [])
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
  assert.deepEqual(show(sound.hasse), ['A->M[after]', 'M->C[after]', 'o->A[demand+opening]', 'C->b[demand+closing]'],
    'the opening leads only to the nodes nothing else precedes')
  assert.deepEqual(show(sound.implied), ['A->b[demand+closing]', 'o->M[opening]', 'o->C[opening]', 'o->b[opening]', 'M->b[closing]'])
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
  assert.deepEqual(show(order.generators), ['A->C[demand]', 'C->b[demand+closing]', 'A->b[closing]'])
  assert.deepEqual(order.generators[0].witnesses, [{ goalId: 'c', requiredGoalId: 'a1' }])
  assert.deepEqual(show(order.hasse), ['A->C[demand]', 'C->b[demand+closing]'])
}
{
  // A goal under two nodes has no place on the board: it lifts nothing (R4 is another rule's finding).
  const order = deriveBoardOrder({ nodes: [{ id: 'U', goalIds: ['q1', 'shared'] }, { id: 'V', goalIds: ['q2', 'shared'] }],
    requiresOf: requiresOf({ q1: ['shared'], q2: ['shared'] }) })
  assert.deepEqual([order.generators, order.cycles], [[], []])
}

{
  // A card deck needs the goals of its cards (Product Owner, 19 December 2026): on a stage board the deck of Q1 follows Q1,
  // not the last half-year; a deck that needs only the opening closes the board; the opening rule alone places no deck.
  const E: BoardOrderNode = { id: 'E', goalIds: ['e'] }, Q1: BoardOrderNode = { id: 'Q1', goalIds: ['q1'] }, Q2: BoardOrderNode = { id: 'Q2', goalIds: ['q2'] }
  const stage: BoardOrderInput = { nodes: [{ id: 'open' }, E, Q1, Q2, { id: 'deck-q1', deck: true }, { id: 'deck-all', deck: true }, { id: 'summary' }],
    after: [{ unit: 'Q1', after: 'E' }, { unit: 'Q2', after: 'Q1' }], openingId: 'open',
    requiresOf: requiresOf({ e: ['open'], 'deck-q1': ['q1', 'e'], 'deck-all': ['open'], summary: ['q1'] }) }
  const order = deriveBoardOrder(stage)
  assert.deepEqual(order.closingGoals, ['deck-all', 'summary'], 'a deck that needs a goal of a node is no closing goal; another own goal still is')
  assert.deepEqual(show(order.hasse.filter(edge => edge.target.startsWith('deck') || edge.target === 'summary')),
    ['Q1->deck-q1[demand]', 'Q2->deck-all[closing]', 'Q2->summary[closing]'], 'the deck of Q1 follows Q1, the deck of the whole stage closes it')
  // The same data without the deck mark keeps the closing rule for every own goal.
  const unmarked = deriveBoardOrder({ ...stage, nodes: stage.nodes.map(node => ({ ...node, deck: false })) })
  assert.deepEqual(unmarked.closingGoals, ['deck-q1', 'deck-all', 'summary'])
}

console.log('Board order tests passed: the Product Owner\'s two examples, the closing goals, the six variants, cycles with a witness, lifted and supplied demand, card decks.')
