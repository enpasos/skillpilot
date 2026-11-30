import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import Elk from 'elkjs/lib/elk.bundled.js'
import { computeLearningScopeLayout } from '../src/components/learningUnitMap/learningScopeLayoutCore'
import { NODE_HEIGHT, NODE_WIDTH, type LayoutDirection, type LearningScopeLayout } from '../src/components/learningUnitMap/layoutTypes'
import { buildLearnerUnitMapProjection } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { deriveLearnerUnitMapPreview } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import type { LearningMapFixture, LearningMapRelation } from '../src/components/learningUnitMap/types'
import { prepareLandscapeEntries, type LandscapeEntry } from '../src/hooks/useLandscapes'
import { applyCompositionViewProjection } from '../src/utils/compositionViewRuntime'
import { collapseLearnerSubjectRoots, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'

// The bundled Node engine uses an in-process fake worker, as in the app's layout core test.
const elk = new Elk()
const board = (ids: string[], relations: LearningMapRelation[]): LearningMapFixture => ({ rootId: 'root', title: 'Board', entries: {
  root: { id: 'root', title: 'Board', description: '', kind: 'cluster', children: ids, requires: [], position: { x: 0, y: 0 } },
  ...Object.fromEntries(ids.map(id => [id, { id, title: id, description: '', kind: 'unit' as const, children: [`${id}-goal`], requires: [], position: { x: 0, y: 0 } }])),
}, scopeRelations: { root: relations } })
const declared = (source: string, target: string): LearningMapRelation => ({ source, target, kind: 'summary', provenance: [], unitOrder: 'declared' })
const derived = (source: string, target: string): LearningMapRelation => ({ source, target, kind: 'summary', provenance: [], unitOrder: 'derived' })
const backward = (source: string, target: string): LearningMapRelation => ({ source, target, kind: 'summary', provenance: [], backward: true })
const before = (layout: LearningScopeLayout, direction: LayoutDirection, first: string, second: string) => direction === 'RIGHT'
  ? layout.positions[first].x + NODE_WIDTH <= layout.positions[second].x
  : layout.positions[first].y + NODE_HEIGHT <= layout.positions[second].y

for (const direction of ['RIGHT', 'DOWN'] as const) {
  // Declared a before b plus a Rückgriff from b's side: the declared order defines the direction.
  const rueckgriff = await computeLearningScopeLayout(elk, board(['a', 'b'], [declared('a', 'b'), backward('b', 'a')]), 'root', direction)
  assert(before(rueckgriff, direction, 'a', 'b'), `${direction}: the declared order, not the Rückgriff, places a before b`)
  const back = rueckgriff.edges.find(edge => edge.id === 'sibling:b->a')!
  assert.equal(back.reversed, true, 'the Rückgriff is laid out along the declared order and drawn back against it')
  assert.deepEqual([back.source, back.target], ['a', 'b'])
  const start = back.points[0]
  const port = rueckgriff.ports.a.find(item => item.id === back.sourceHandle)!
  assert.deepEqual([start.x, start.y], [rueckgriff.positions.a.x + port.x, rueckgriff.positions.a.y + port.y],
    'the Rückgriff route starts at the earlier unit, where its arrowhead points')
  assert.equal(rueckgriff.edges.find(edge => edge.id === 'sibling:a->b')?.reversed, undefined)

  // A declared order outranks derived goal demand that closes a cycle with it.
  const conflict = await computeLearningScopeLayout(elk, board(['a', 'b', 'c', 'd'], [
    declared('a', 'b'), derived('b', 'c'), derived('c', 'a'), derived('b', 'd'), derived('d', 'a'),
  ]), 'root', direction)
  assert(before(conflict, direction, 'a', 'b'), `${direction}: cycle breaking reverses derived demand, never the declared order`)
}

// Arrows leave and enter a card at the middle of its side (30 November 2026). ELK spreads the ports of a side
// evenly, so the ports of a side must be exactly its drawn arrows: an undrawn order edge of a declared child
// order (unit after unit, the parent's other goals after its last unit) takes no place of its own there.
const sidePorts = (layout: LearningScopeLayout) => Object.values(layout.ports).flatMap(ports =>
  (['WEST', 'EAST', 'NORTH', 'SOUTH'] as const).map(side => ({ side, ports: ports.filter(port => port.side === side) })).filter(group => group.ports.length))
const assertCentredPorts = (layout: LearningScopeLayout, direction: LayoutDirection, label: string) => {
  const middle = direction === 'RIGHT' ? NODE_HEIGHT / 2 : NODE_WIDTH / 2
  let single = 0
  for (const { side, ports } of sidePorts(layout)) {
    assert(direction === 'RIGHT' ? side === 'WEST' || side === 'EAST' : side === 'NORTH' || side === 'SOUTH', `${label}: ports lie on the sides of the flow`)
    const along = ports.map(port => direction === 'RIGHT' ? port.y : port.x).sort((left, right) => left - right)
    if (along.length === 1) single++
    // One port sits at the middle; several are spread evenly around it.
    along.forEach((value, index) => assert(Math.abs(value + along[along.length - 1 - index] - 2 * middle) < 0.01,
      `${label} ${direction}: ${along.length} port(s) on ${side} at ${along.join(', ')} are not centred on ${middle}`))
    for (let index = 2; index < along.length; index++) assert(Math.abs((along[index] - along[index - 1]) - (along[1] - along[0])) < 0.01,
      `${label} ${direction}: ports on ${side} are evenly spaced`)
  }
  for (const edge of layout.edges) {
    const start = layout.ports[edge.source].find(port => port.id === edge.sourceHandle)!, end = layout.ports[edge.target].find(port => port.id === edge.targetHandle)!
    assert.deepEqual(edge.points[0], { x: layout.positions[edge.source].x + start.x, y: layout.positions[edge.source].y + start.y }, `${label}: ${edge.id} starts at its port`)
    assert.deepEqual(edge.points.at(-1), { x: layout.positions[edge.target].x + end.x, y: layout.positions[edge.target].y + end.y }, `${label}: ${edge.id} ends at its port`)
    for (let index = 1; index < edge.points.length; index++) {
      const from = edge.points[index - 1], to = edge.points[index]
      assert(from.x === to.x || from.y === to.y, `${label}: ${edge.id} is routed at right angles`)
      for (const [id, box] of Object.entries(layout.positions)) {
        const inside = from.y === to.y
          ? from.y > box.y && from.y < box.y + NODE_HEIGHT && Math.max(from.x, to.x) > box.x && Math.min(from.x, to.x) < box.x + NODE_WIDTH
          : from.x > box.x && from.x < box.x + NODE_WIDTH && Math.max(from.y, to.y) > box.y && Math.min(from.y, to.y) < box.y + NODE_HEIGHT
        assert(!inside, `${label} ${direction}: ${edge.id} crosses the card ${id}`)
      }
    }
  }
  return single
}
{
  // A parent board like a part of a course: opening, three units in declared order, then an integrating goal and a deck.
  const ids = ['open', 'a', 'b', 'c', 'x', 'deck']
  const entry = (id: string, kind: 'unit' | 'goal' | 'memory') => ({ id, title: id, description: '', kind, requires: [], position: { x: 0, y: 0 },
    ...(kind === 'unit' ? { children: [`${id}-goal`] } : {}) })
  const parent = (relations: LearningMapRelation[]): LearningMapFixture => ({ rootId: 'root', title: 'Board', entries: {
    root: { id: 'root', title: 'Board', description: '', kind: 'unit', children: ids, requires: [], position: { x: 0, y: 0 },
      declaredChildOrder: true, orientationGoalId: 'open', boardOrder: true },
    open: entry('open', 'goal'), a: entry('a', 'unit'), b: entry('b', 'unit'), c: entry('c', 'unit'), x: entry('x', 'goal'), deck: entry('deck', 'memory'),
  }, scopeRelations: { root: relations } })
  const lifted = (source: string, target: string): LearningMapRelation => ({ source, target, kind: 'summary', provenance: [], unitOrder: 'lifted' })
  const entryArrow: LearningMapRelation = { source: 'open', target: 'a', kind: 'unitEntry', provenance: [] }
  for (const direction of ['RIGHT', 'DOWN'] as const) {
    // Every arrow is alone on its side: each port sits at half the card's height (RIGHT) or width (DOWN).
    const chain = await computeLearningScopeLayout(elk, parent([entryArrow, declared('a', 'b'), declared('b', 'c'), lifted('c', 'x')]), 'root', direction)
    assert.equal(assertCentredPorts(chain, direction, 'chain'), 8, 'eight sides carry one arrow each')
    for (const ports of Object.values(chain.ports)) for (const port of ports) {
      assert.equal(direction === 'RIGHT' ? port.y : port.x, (direction === 'RIGHT' ? NODE_HEIGHT : NODE_WIDTH) / 2, `${direction}: ${port.id} sits at the middle of its side`)
    }
    assert.deepEqual(Object.values(chain.ports).flat().map(port => port.id).filter(id => !id.includes('sibling:')), [], 'only drawn arrows have ports')
    assert.deepEqual(chain.ports.deck, [], 'the deck follows the last unit in the layout without an arrow or a port')
    for (const [first, second] of [['open', 'a'], ['a', 'b'], ['b', 'c'], ['c', 'x'], ['c', 'deck']]) assert(before(chain, direction, first, second), `${direction}: ${first} before ${second}`)
    // The order alone, without any arrow between the units, still lays them out in their order.
    const orderOnly = await computeLearningScopeLayout(elk, parent([entryArrow]), 'root', direction)
    assertCentredPorts(orderOnly, direction, 'order only')
    for (const [first, second] of [['open', 'a'], ['a', 'b'], ['b', 'c'], ['c', 'x'], ['c', 'deck']]) assert(before(orderOnly, direction, first, second), `${direction}: ${first} before ${second} by order`)
    // An integrating goal of two units that are not the last one: its arrows and the undrawn edge from the last unit share the goal's side.
    const fan = await computeLearningScopeLayout(elk, parent([entryArrow, declared('a', 'b'), declared('b', 'c'), lifted('b', 'x'), lifted('a', 'deck')]), 'root', direction)
    assertCentredPorts(fan, direction, 'fan')
    assert(before(fan, direction, 'c', 'x'), `${direction}: the goal still follows the last unit`)
  }
}

// The shipped linear algebra course: on the boards of the course and its three parts every arrow that is alone on its
// side sits at the middle, in both directions.
{
  const directory = new URL('../../curricula/US/MIT_OCW/18.06-aligned/json/', import.meta.url)
  const { goals: rawGoals, ...meta } = JSON.parse(await readFile(fileURLToPath(new URL('US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.en.json', directory)), 'utf8'))
  const prepared = prepareLandscapeEntries([{ ...meta, goals: rawGoals }])
  const goals = prepared.flatMap(entry => entry.goals)
  const goalIndexAll = new Map(goals.map(goal => [goal.id, goal]))
  const visibleChildrenByParent = buildDirectChildrenMap(goalIndexAll)
  const rootGoals = goals.filter(goal => goal.tags?.includes('root'))
  const visibleGoalIds = new Set<string>()
  const visit = (id: string) => { if (visibleGoalIds.has(id)) return; visibleGoalIds.add(id); (visibleChildrenByParent.get(id) ?? []).forEach(visit) }
  rootGoals.forEach(goal => visit(goal.id))
  const tree = { rootGoals, goalIndexAll, canonicalGoalIndexAll: goalIndexAll, visibleGoalIds, visibleChildrenByParent }
  const preview = deriveLearnerUnitMapPreview({ ...tree, landscapeSources: [{ goals, meta }], language: 'en' })
  const course = buildLearnerUnitMapProjection({ ...tree, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  const singles: number[] = []
  for (const unit of ['course', 'part-1', 'part-2', 'part-3']) for (const direction of ['RIGHT', 'DOWN'] as const) {
    const board = course.unitEntryIds[`learning-unit:${meta.landscapeId}:${unit}`]
    assert(course.entries[board]?.declaredChildOrder, `${unit} is a board with a declared child order`)
    singles.push(assertCentredPorts(await computeLearningScopeLayout(elk, course, board, direction), direction, unit))
  }
  assert.deepEqual(singles, [8, 8, 18, 18, 13, 13, 15, 15], 'sides with a single arrow on the course board and the three part boards')
}

// Real views: on every board of Bavaria's Sekundarstufe I at step 2, each declared order
// points with the flow and each Rückgriff is drawn against it.
const read = async (path: string) => JSON.parse(await readFile(fileURLToPath(new URL(`../../curricula/DE/Gymnasium/${path}`, import.meta.url)), 'utf8'))
const source = prepareLandscapeEntries(await Promise.all(['MATHEMATIK', 'PHYSIK'].map(subject => read(`canonical/DE_DEU_S_GYM_CANONICAL_${subject}.de.json`))))
const views = [await read('composition-views/mathematik/de-by-gk.view.json'), await read('composition-views/physik/de-by-gk.view.json')]
const projected = views.reduce<LandscapeEntry[]>((entries, view) => applyCompositionViewProjection(entries, view), source)
  .map(entry => normalizeLearnerProjectedEntries([entry])[0] ?? entry)
const goalIndexAll = new Map(projected.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
const { childrenByParent: visibleChildrenByParent } = collapseLearnerSubjectRoots(goalIndexAll, buildDirectChildrenMap(goalIndexAll))
const rootGoals = [...goalIndexAll.values()].filter(goal => goal.tags?.includes('root'))
const visibleGoalIds = new Set<string>()
const visit = (id: string) => { if (visibleGoalIds.has(id)) return; visibleGoalIds.add(id); (visibleChildrenByParent.get(id) ?? []).forEach(visit) }
rootGoals.forEach(goal => visit(goal.id))
const tree = { rootGoals, goalIndexAll, canonicalGoalIndexAll: new Map(source.flatMap(entry => entry.goals).map(goal => [goal.id, goal])),
  visibleGoalIds, visibleChildrenByParent }
const preview = deriveLearnerUnitMapPreview(tree, 2)
const map = buildLearnerUnitMapProjection({ ...tree, units: preview.units, after: preview.after })
const stage = map.unitEntryIds.sek1
const relations = map.scopeRelations?.[stage] ?? []
assert(relations.some(relation => relation.unitOrder === 'declared'),
  'the real Sekundarstufe I board exercises declared orders')
const real = await computeLearningScopeLayout(elk, map, stage, 'RIGHT')
for (const relation of relations) {
  if (relation.unitOrder === 'declared') assert(before(real, 'RIGHT', relation.source, relation.target),
    `${map.entries[relation.source].title} -> ${map.entries[relation.target].title}: a declared order points with the flow`)
  if (relation.backward) assert.equal(real.edges.find(edge => edge.id === `sibling:${relation.source}->${relation.target}`)?.reversed, true)
}

console.log(`Learner unit map layout passed: declared order directs, Rückgriffe are drawn back (RIGHT and DOWN), declared order outranks derived demand, `
  + `arrows centred on their side (synthetic part board and the linear algebra course), real BY Sek I board (${relations.length} relations).`)
