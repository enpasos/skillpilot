import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import Elk from 'elkjs/lib/elk.bundled.js'
import { computeLearningScopeLayout } from '../src/components/learningUnitMap/learningScopeLayoutCore'
import { boardBoxSize, titleLineCount } from '../src/components/learningUnitMap/boxSize'
import { NODE_HEIGHT, NODE_WIDTH, type LayoutDirection, type LearningScopeLayout } from '../src/components/learningUnitMap/layoutTypes'
import { buildLearnerUnitMapProjection } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { deriveLearnerUnitMapPreview } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import type { LearningMapFixture, LearningMapRelation } from '../src/components/learningUnitMap/types'
import { getLearningScopeRelations } from '../src/components/learningUnitMap/scopeRelations'
import { deriveBoardOrder } from '../src/utils/boardOrder'
import { prepareLandscapeEntries, type LandscapeEntry } from '../src/hooks/useLandscapes'
import { applyCompositionViewProjection } from '../src/utils/compositionViewRuntime'
import { collapseLearnerSubjectRoots, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { applyTaskUnitPlacement } from '../src/utils/taskUnitPlacement'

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
    // One port sits exactly at the middle; several are spread evenly around it (ELK rounds each to a whole pixel).
    const tolerance = along.length === 1 ? 0.01 : 1
    along.forEach((value, index) => assert(Math.abs(value + along[along.length - 1 - index] - 2 * middle) <= tolerance,
      `${label} ${direction}: ${along.length} port(s) on ${side} at ${along.join(', ')} are not centred on ${middle}`))
    for (let index = 2; index < along.length; index++) assert(Math.abs((along[index] - along[index - 1]) - (along[1] - along[0])) <= 1,
      `${label} ${direction}: ports on ${side} at ${along.join(', ')} are evenly spaced`)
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
// Every arrow is drawn on its own (30 November 2026): its two ports belong to it alone, its route shares no stretch
// with the route of another arrow, and it passes through no point where another arrow starts or ends. Two routes may
// cross. Routes that run together would show a connection between the wrong cards.
const assertSeparateArrows = (layout: LearningScopeLayout, label: string) => {
  const handles = layout.edges.flatMap(edge => [`${edge.source} ${edge.sourceHandle}`, `${edge.target} ${edge.targetHandle}`])
  assert.equal(new Set(handles).size, handles.length, `${label}: every arrow has its own two ports`)
  for (const [id, ports] of Object.entries(layout.ports)) {
    assert.equal(new Set(ports.map(port => `${port.x} ${port.y}`)).size, ports.length, `${label}: the ports of ${id} lie apart`)
    assert.equal(ports.length, handles.filter(handle => handle.startsWith(`${id} `)).length, `${label}: ${id} has no port without an arrow`)
  }
  const segments = layout.edges.flatMap(edge => edge.points.slice(1).map((to, index) => ({ edge, from: edge.points[index], to })))
  const along = (segment: typeof segments[number]) => segment.from.x === segment.to.x
    ? { line: `x${segment.from.x}`, low: Math.min(segment.from.y, segment.to.y), high: Math.max(segment.from.y, segment.to.y) }
    : { line: `y${segment.from.y}`, low: Math.min(segment.from.x, segment.to.x), high: Math.max(segment.from.x, segment.to.x) }
  segments.forEach((first, index) => segments.slice(index + 1).forEach(second => {
    if (first.edge === second.edge) return
    const a = along(first), b = along(second)
    assert(a.line !== b.line || Math.min(a.high, b.high) - Math.max(a.low, b.low) <= 0,
      `${label}: ${first.edge.id} and ${second.edge.id} run together along ${a.line}`)
  }))
  for (const edge of layout.edges) for (const point of [edge.points[0], edge.points.at(-1)!]) {
    for (const segment of segments) {
      if (segment.edge === edge) continue
      const onSegment = segment.from.x === segment.to.x
        ? point.x === segment.from.x && point.y >= Math.min(segment.from.y, segment.to.y) && point.y <= Math.max(segment.from.y, segment.to.y)
        : point.y === segment.from.y && point.x >= Math.min(segment.from.x, segment.to.x) && point.x <= Math.max(segment.from.x, segment.to.x)
      assert(!onSegment, `${label}: ${segment.edge.id} runs through an end of ${edge.id}`)
    }
  }
}
{
  // A parent board like a part of a course: opening, three units in declared order, then an integrating goal and a deck.
  const ids = ['open', 'a', 'b', 'c', 'x', 'deck']
  const entry = (id: string, kind: 'unit' | 'goal' | 'memory') => ({ id, title: id, description: '', kind, requires: [], position: { x: 0, y: 0 },
    ...(kind === 'unit' ? { children: [`${id}-goal`] } : {}) })
  const parent = (relations: LearningMapRelation[], boardOrder = true): LearningMapFixture => ({ rootId: 'root', title: 'Board', entries: {
    root: { id: 'root', title: 'Board', description: '', kind: 'unit', children: ids, requires: [], position: { x: 0, y: 0 },
      declaredChildOrder: true, orientationGoalId: 'open', ...(boardOrder && { boardOrder: true as const }) },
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
    // On a board that does not draw its whole order, the order alone still lays the units out, without any arrow.
    const orderOnly = await computeLearningScopeLayout(elk, parent([entryArrow], false), 'root', direction)
    assertCentredPorts(orderOnly, direction, 'order only')
    for (const [first, second] of [['open', 'a'], ['a', 'b'], ['b', 'c'], ['c', 'x'], ['c', 'deck']]) assert(before(orderOnly, direction, first, second), `${direction}: ${first} before ${second} by order`)
    // A goal that needs only an earlier unit stands as early as that unit allows, beside the next one.
    const fan = await computeLearningScopeLayout(elk, parent([entryArrow, declared('a', 'b'), declared('b', 'c'), lifted('b', 'x'), lifted('a', 'deck')]), 'root', direction)
    assertCentredPorts(fan, direction, 'fan')
    assert(before(fan, direction, 'b', 'x') && !before(fan, direction, 'c', 'x'), `${direction}: the goal stands directly behind the unit it needs`)
    for (const [label, layout] of [['chain', chain], ['order only', orderOnly], ['fan', fan]] as const) assertSeparateArrows(layout, `${label} ${direction}`)
  }
  // Two arrows that were once drawn as one line: the goal x follows the unit b, the goal y follows the last unit c.
  // The arrow from b to x and the arrow from c to y stay two routes with their own ports.
  const closing = (relations: LearningMapRelation[]): LearningMapFixture => {
    const fixture = parent(relations)
    return { ...fixture, entries: { ...fixture.entries, root: { ...fixture.entries.root, children: ['open', 'a', 'b', 'c', 'x', 'y', 'deck'] },
      y: entry('y', 'goal') } }
  }
  for (const direction of ['RIGHT', 'DOWN'] as const) {
    const layout = await computeLearningScopeLayout(elk, closing([entryArrow, declared('a', 'b'), declared('b', 'c'), lifted('b', 'x'), lifted('c', 'y')]), 'root', direction)
    assert.deepEqual(layout.edges.map(edge => `${edge.source}->${edge.target}`).sort(), ['a->b', 'b->c', 'b->x', 'c->y', 'open->a'])
    assertSeparateArrows(layout, `closing goals ${direction}`)
    assertCentredPorts(layout, direction, 'closing goals')
    for (const [first, second] of [['b', 'x'], ['c', 'y'], ['c', 'deck']]) assert(before(layout, direction, first, second), `${direction}: ${second} stands behind ${first}`)
    assert(before(layout, direction, 'x', 'y'), `${direction}: the goal of the earlier unit stands earlier`)
  }
}

// The shipped linear algebra course, all 42 boards in both directions: the laid-out arrows are, by their two ends,
// exactly the modelled order of the board (the Hasse diagram of `deriveBoardOrder`, derived here from the course data;
// the opening's arrows on every board that has one, and the closing rule's arrow to a deck that needs nothing on its board), every
// arrow is drawn on its own, and an arrow that is alone on its side sits at the middle. With the closing rule every child
// unit of a board except the last leads on to another unit, and the last to none.
{
  const directory = new URL('../../curricula/US/MIT_OCW/18.06-aligned/json/', import.meta.url)
  const { goals: rawGoals, ...meta } = JSON.parse(await readFile(fileURLToPath(new URL('US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json', directory)), 'utf8'))
  const prepared = prepareLandscapeEntries([{ ...meta, goals: rawGoals }])
  const goals = prepared.flatMap(entry => entry.goals)
  const goalIndexAll = new Map(goals.map(goal => [goal.id, goal]))
  const visibleChildrenByParent = buildDirectChildrenMap(goalIndexAll)
  const rootGoals = goals.filter(goal => goal.tags?.includes('root'))
  const visibleGoalIds = new Set<string>()
  const visit = (id: string) => { if (visibleGoalIds.has(id)) return; visibleGoalIds.add(id); (visibleChildrenByParent.get(id) ?? []).forEach(visit) }
  rootGoals.forEach(goal => visit(goal.id))
  const tree = { rootGoals, goalIndexAll, canonicalGoalIndexAll: goalIndexAll, visibleGoalIds, visibleChildrenByParent }
  // Since step S2 (1 December 2026) the course declares its units on its clusters; the loader reads them into its model.
  const model = prepared[0].meta
  assert.equal(meta.programUnits, undefined, 'the course has no programUnits since step S2')
  const preview = deriveLearnerUnitMapPreview({ ...tree, landscapeSources: [{ goals, meta: model }], language: 'en' })
  const course = buildLearnerUnitMapProjection({ ...tree, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  const units = model.programUnits as { id: string; parentUnitId?: string; order?: number; after?: string[] }[]
  // A unit is named below by its cluster's short key ('part-2', 'least-squares').
  const clusterOf = (name: string) => (rawGoals as { id: string; shortKey?: string }[])
    .find(goal => goal.shortKey === `linear-algebra-${name}`)?.id ?? name
  const boardOf = (unit: string) => course.unitEntryIds[`learning-unit:${meta.landscapeId}:${clusterOf(unit)}`]
  const ownOf = (unit: string) => (model.goalPlacements ?? []).filter(placement => placement.unitId === unit).map(placement => placement.goalId)
  const scopeOf = (unit: string): string[] => [...ownOf(unit), ...units.filter(child => child.parentUnitId === unit).flatMap(child => scopeOf(child.id))]
  const pair = (edge: { source: string; target: string }) => `${edge.source} -> ${edge.target}`
  const singles: number[] = []
  let arrows = 0
  assert.equal(units.length, 42)
  for (const unit of units) {
    const childUnits = units.filter(child => child.parentUnitId === unit.id)
    const openings = ownOf(unit.id).filter(id => goalIndexAll.get(id)!.semanticKind === 'orientation')
    const order = deriveBoardOrder({
      nodes: [...childUnits.map(child => ({ id: boardOf(child.id), goalIds: scopeOf(child.id) })),
        ...ownOf(unit.id).map(id => ({ id, ...(goalIndexAll.get(id)?.nodeKind === 'memory' ? { deck: true } : {}) }))],
      after: childUnits.flatMap(child => (child.after ?? []).map(previous => ({ unit: boardOf(child.id), after: boardOf(previous) }))),
      requiresOf: id => goalIndexAll.get(id)!.requires, openingId: openings[0] })
    assert.deepEqual(order.cycles, [], `${unit.id}: the board order has no cycle`)
    const modelled = order.hasse.map(pair).sort()
    assert.deepEqual(getLearningScopeRelations(course, boardOf(unit.id)).map(pair).sort(), modelled, `${unit.id}: the drawn relations are the modelled order`)
    arrows += modelled.length
    const chain = [...childUnits].sort((left, right) => (left.order ?? 0) - (right.order ?? 0)).map(child => boardOf(child.id))
    for (const direction of ['RIGHT', 'DOWN'] as const) {
      const layout = await computeLearningScopeLayout(elk, course, boardOf(unit.id), direction)
      assert.deepEqual(layout.edges.map(pair).sort(), modelled, `${unit.id} ${direction}: the laid-out arrows are the modelled order`)
      assert.deepEqual(chain.filter(child => !layout.edges.some(edge => edge.source === child && chain.includes(edge.target))), chain.slice(-1),
        `${unit.id} ${direction}: every child unit but the last leads on to another unit`)
      assertSeparateArrows(layout, `${unit.id} ${direction}`)
      const single = assertCentredPorts(layout, direction, unit.id)
      if (childUnits.length) singles.push(single)
    }
  }
  assert.equal(arrows, 187, 'the 42 boards of the course draw 187 arrows, three of them to the deck of a part')
  // Each box of a board that is read at a glance has room for the whole title, on a laptop and on a phone; the boxes of
  // a board without a long title keep the standard size.
  const sixPixels = (text: string) => text.length * 6
  for (const unit of units) {
    const titles = course.entries[boardOf(unit.id)].children!.map(id => course.entries[id].title)
    for (const [narrow, lineWidth, height] of [[false, 160, NODE_HEIGHT], [true, 212, 78]] as const) {
      const box = boardBoxSize(titles, narrow, sixPixels)
      const lines = Math.max(...titles.map(title => titleLineCount(title, lineWidth, sixPixels)))
      if (titles.length <= 16) assert(lines <= box.titleLines, `${unit.label}: every title is complete`)
      assert.equal(box.height > height, titles.length <= 16 && lines > 3, `${unit.label}: the boxes grow only for a long title`)
    }
  }
  assert.equal(titleLineCount('Wort '.repeat(5).trim(), 60, sixPixels), 3, 'words stay whole')
  assert.equal(titleLineCount('Donaudampfschifffahrt', 60, sixPixels), 3, 'a word longer than a line breaks')
  assert.equal(titleLineCount('Modell und Valenzstrichschreibweise anwenden', 130, sixPixels), 4, 'the last part of a broken compound fills most of the next line')
  // Every board of the course fits a laptop screen whole and stays readable (zoom 0.6 is the bound of the map).
  for (const unit of units) {
    const box = boardBoxSize(course.entries[boardOf(unit.id)].children!.map(id => course.entries[id].title), false, sixPixels)
    const layout = await computeLearningScopeLayout(elk, course, boardOf(unit.id), 'RIGHT', { nodeWidth: box.width, nodeHeight: box.height })
    const zoom = Math.min(1440 * 0.96 / layout.width, (900 - 48 - 88) / layout.height)
    assert(zoom >= 0.7, `${course.entries[boardOf(unit.id)].title}: the whole board is readable on a laptop (zoom ${zoom.toFixed(2)})`)
  }
  // In the cofactor block the inverse formula, Cramer's rule and volume each lead directly to its closing task.
  const cofactors = getLearningScopeRelations(course, boardOf('cofactors-the-inverse-cramer-s-rule-and-volume'))
  assert.equal(cofactors.length, 6)
  assert.deepEqual(cofactors.filter(edge => edge.target === clusterOf('u9-closing-task-cofactors')).map(edge => edge.source).sort(),
    ['u9-inverse-formula', 'u9-cramer', 'u9-volume'].map(clusterOf).sort())
  // Compression has its own block since 18 December 2026: its goal leads to the closing task that asks the learner to
  // reconstruct a signal, and the pseudoinverse leads to its own task on the block of one-sided inverses.
  const compression = clusterOf('u14-signal-compression')
  const compressionTask = clusterOf('u14-closing-task-compression')
  const compressionBlock = getLearningScopeRelations(course, boardOf('compression-in-a-good-basis'))
  assert.deepEqual(compressionBlock.filter(edge => edge.source === compression).map(edge => edge.target), [compressionTask],
    'compression leads to the assessment that asks the learner to reconstruct a signal')
  const pseudoinverseBlock = getLearningScopeRelations(course, boardOf('compression-one-sided-inverses-and-the-pseudoinverse'))
  assert.deepEqual(pseudoinverseBlock.map(edge => edge.target), [clusterOf('u14-closing-task-compression-pseudoinverse')],
    'the block of one-sided inverses keeps its short key and leads to its own task')
  // Each part board has two more since its deck hangs on the connecting block (19 December 2026): the block's exit and the deck's entry.
  assert.deepEqual(singles, [8, 8, 21, 21, 20, 20, 23, 23], 'sides with a single arrow on the course board and the three part boards')
  // The Product Owner's case on the board of Part II: one arrow leaves the cofactor block, to the next block. The goal
  // "Measure areas and volumes", which needs goals of the Gram-Schmidt and the cofactor block, lies in the connecting
  // block, which comes after the Gram-Schmidt block and the last block of the determinant and eigenvalue chain.
  const measure = (rawGoals as { id: string; shortKey?: string }[]).find(goal => goal.shortKey === 'linear-algebra-part-2-gram-schmidt-volume')!.id
  const partTwo = getLearningScopeRelations(course, boardOf('part-2'))
  assert.deepEqual(partTwo.filter(relation => relation.source === boardOf('cofactors-the-inverse-cramer-s-rule-and-volume'))
    .map(relation => relation.target), [boardOf('eigenvectors-the-characteristic-equation-and-the-trace')])
  assert(ownOf(clusterOf('connecting-part-ii')).includes(measure), 'the goal lies in the connecting block of Part II')
  assert.deepEqual(partTwo.filter(relation => relation.target === boardOf('connecting-part-ii')).map(relation => relation.source).sort(),
    ['gram-schmidt-and-qr', 'diagonalization-powers-and-difference-equations'].map(boardOf).sort())
}

// Real views: on every board of Bavaria's Sekundarstufe I at step 2, each declared order
// points with the flow and each Rückgriff is drawn against it.
const read = async (path: string) => JSON.parse(await readFile(fileURLToPath(new URL(`../../curricula/DE/Gymnasium/${path}`, import.meta.url)), 'utf8'))
const source = prepareLandscapeEntries(await Promise.all(['MATHEMATIK', 'PHYSIK'].map(subject => read(`canonical/DE_DEU_S_GYM_CANONICAL_${subject}.de.json`))))
async function realMap(...files: string[]) {
  const views = await Promise.all(files.map(file => read(`composition-views/${file}.view.json`)))
  // The Cockpit's learner tree: after the rule that a task belongs to the unit of what it examines (3 December 2026).
  const projected = applyTaskUnitPlacement(views.reduce<LandscapeEntry[]>((entries, view) => applyCompositionViewProjection(entries, view), source)
    .map(entry => normalizeLearnerProjectedEntries([entry])[0] ?? entry), { canonicalGoals: source.flatMap(entry => entry.goals) })
  const goalIndexAll = new Map(projected.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const { childrenByParent: visibleChildrenByParent } = collapseLearnerSubjectRoots(goalIndexAll, buildDirectChildrenMap(goalIndexAll))
  const rootGoals = [...goalIndexAll.values()].filter(goal => goal.tags?.includes('root'))
  const visibleGoalIds = new Set<string>()
  const visit = (id: string) => { if (visibleGoalIds.has(id)) return; visibleGoalIds.add(id); (visibleChildrenByParent.get(id) ?? []).forEach(visit) }
  rootGoals.forEach(goal => visit(goal.id))
  const tree = { rootGoals, goalIndexAll, canonicalGoalIndexAll: new Map(source.flatMap(entry => entry.goals).map(goal => [goal.id, goal])),
    visibleGoalIds, visibleChildrenByParent }
  const preview = deriveLearnerUnitMapPreview(tree, 2)
  return buildLearnerUnitMapProjection({ ...tree, units: preview.units, after: preview.after })
}
const map = await realMap('mathematik/de-by-gk', 'physik/de-by-gk')
const stage = map.unitEntryIds.sek1
const relations = map.scopeRelations?.[stage] ?? []
assert(relations.some(relation => relation.unitOrder === 'declared'),
  'the real Sekundarstufe I board exercises declared orders')
const real = await computeLearningScopeLayout(elk, map, stage, 'RIGHT', { wrap: false })
for (const relation of relations) {
  if (relation.unitOrder === 'declared') assert(before(real, 'RIGHT', relation.source, relation.target),
    `${map.entries[relation.source].title} -> ${map.entries[relation.target].title}: a declared order points with the flow`)
  if (relation.backward) assert.equal(real.edges.find(edge => edge.id === `sibling:${relation.source}->${relation.target}`)?.reversed, true)
}

// The Sekundarstufe I board of the course without a Land is too long for one row: wrapped, it reads row by row, and every box and arrow stays.
const longMap = await realMap('mathematik/de-de-lk', 'physik/de-de-gym-physics-lk')
const longStage = longMap.unitEntryIds.sek1
const longRelations = longMap.scopeRelations?.[longStage] ?? []
assert(longRelations.some(relation => relation.unitOrder === 'declared'))
const oneRow = await computeLearningScopeLayout(elk, longMap, longStage, 'RIGHT', { wrap: false })
const wrapped = await computeLearningScopeLayout(elk, longMap, longStage, 'RIGHT')
assert.equal(oneRow.wrappable, true)
assert.equal(wrapped.wrappable, true)
assert(wrapped.width < oneRow.width, 'a wrapped board is narrower than one row')
assert.deepEqual(Object.keys(wrapped.positions).sort(), Object.keys(oneRow.positions).sort())
assert.deepEqual(wrapped.edges.map(edge => edge.id).sort(), oneRow.edges.map(edge => edge.id).sort())
for (const relation of longRelations.filter(({ unitOrder }) => unitOrder === 'declared')) {
  const from = wrapped.positions[relation.source], to = wrapped.positions[relation.target]
  assert(from.x < to.x || from.y < to.y, `${longMap.entries[relation.target].title}: a declared order reads to the right or in a lower row`)
}
// Where ELK cannot wrap a board (it can fail on partitioned layers), the board keeps one row and offers no wrapping.
{
  const failingWrap = { ...elk, layout: (graph: Parameters<typeof elk.layout>[0]) => graph.layoutOptions?.['elk.layered.wrapping.strategy']
    ? Promise.reject(new TypeError('wrapping failed')) : elk.layout(graph) } as typeof elk
  const fallback = await computeLearningScopeLayout(failingWrap, longMap, longStage, 'RIGHT')
  assert.equal(fallback.wrappable, undefined, 'a board that cannot be wrapped offers no wrapping')
  assert.equal(fallback.width, oneRow.width, 'it keeps one row')
  assert.deepEqual(fallback.edges.map(edge => edge.id).sort(), oneRow.edges.map(edge => edge.id).sort())
}

// On a phone every board is one column in learning order, whatever its size.
for (const scope of [stage, ...map.entries[stage].children!.filter(id => (map.entries[id].children?.length ?? 0) > 1).slice(0, 4)]) {
  const column = await computeLearningScopeLayout(elk, map, scope, 'DOWN', { singleColumn: true })
  const boxes = Object.entries(column.positions).sort(([, left], [, right]) => left.y - right.y)
  assert.equal(new Set(boxes.map(([, { x }]) => x)).size, 1, 'one column')
  boxes.slice(1).forEach(([, { y }], index) => assert(y > boxes[index][1].y + 60, 'the boxes of the column do not touch'))
  assert.deepEqual(boxes.map(([id]) => id).sort(), [...map.entries[scope].children!].sort())
  for (const relation of (map.scopeRelations?.[scope] ?? []).filter(({ unitOrder }) => unitOrder === 'declared'))
    assert(column.positions[relation.source].y < column.positions[relation.target].y, 'the column keeps the declared order')
}

console.log(`Learner unit map layout passed: declared order directs, Rückgriffe are drawn back (RIGHT and DOWN), declared order outranks derived demand, `
  + `arrows centred on their side and each drawn on its own (synthetic part boards and all 42 boards of the linear algebra course, whose laid-out `
  + `arrows are the modelled order), real BY Sek I board (${relations.length} relations).`)
