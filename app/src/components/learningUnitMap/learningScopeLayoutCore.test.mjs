import assert from 'node:assert/strict'
import test from 'node:test'
import Elk from 'elkjs/lib/elk.bundled.js'
import { learningMapFixture } from '../../../prototypes/learning-map.fixture'
import { complexLearningMapFixture } from '../../../prototypes/learning-map.complex.fixture'
import { computeLearningScopeLayout } from './learningScopeLayoutCore.ts'
import { getLearningScopeRelations } from './scopeRelations.ts'
import { NODE_HEIGHT, NODE_WIDTH } from './layoutTypes.ts'
import { elkRoutePath } from './edgePath.ts'

const epsilon = 0.001
const goal = (id, kind = 'goal', requires = []) => ({ id, title: id, kind, requires })

/** Different arrows never run together: their routes may cross, but share no stretch of a line. */
function verifySeparateRoutes(layout) {
  const segments = layout.edges.flatMap(edge => edge.points.slice(1).map((to, index) => ({ id: edge.id, from: edge.points[index], to })))
  const along = ({ from, to }) => Math.abs(from.x - to.x) < epsilon
    ? { line: `x${from.x}`, low: Math.min(from.y, to.y), high: Math.max(from.y, to.y) }
    : { line: `y${from.y}`, low: Math.min(from.x, to.x), high: Math.max(from.x, to.x) }
  segments.forEach((first, index) => segments.slice(index + 1).forEach(second => {
    if (first.id === second.id) return
    const a = along(first), b = along(second)
    assert.ok(a.line !== b.line || Math.min(a.high, b.high) - Math.max(a.low, b.low) < epsilon,
      `${first.id} and ${second.id} run together along ${a.line}`)
  }))
}

function verifyGeometry(layout, fixture, scopeId) {
  verifySeparateRoutes(layout)
  const ids = fixture.entries[scopeId].children ?? []
  const siblings = new Set(ids)
  assert.deepEqual(Object.keys(layout.positions).sort(), [...ids].sort())
  assert.equal(layout.edges.length, ids.reduce((sum, id) => sum
    + fixture.entries[id].requires.filter(ref => siblings.has(ref)).length, 0))
  const boxes = ids.map(id => ({ id, ...layout.positions[id] }))
  for (const box of boxes) {
    assert.ok(Number.isFinite(box.x) && Number.isFinite(box.y) && box.x >= 0 && box.y >= 0)
    assert.ok(box.x + NODE_WIDTH <= layout.width + epsilon)
    assert.ok(box.y + NODE_HEIGHT <= layout.height + epsilon)
    const ports = layout.ports[box.id]
    assert.equal(new Set(ports.map(port => `${port.x},${port.y}`)).size, ports.length,
      `Coincident ports on ${box.id}`)
  }
  for (let first = 0; first < boxes.length; first++) for (let second = first + 1; second < boxes.length; second++) {
    const a = boxes[first]
    const b = boxes[second]
    assert.ok(a.x + NODE_WIDTH <= b.x + epsilon || b.x + NODE_WIDTH <= a.x + epsilon
      || a.y + NODE_HEIGHT <= b.y + epsilon || b.y + NODE_HEIGHT <= a.y + epsilon,
    `Overlapping nodes ${a.id}, ${b.id}`)
  }
  for (const edge of layout.edges) {
    assert.ok(siblings.has(edge.source) && siblings.has(edge.target))
    assert.ok(edge.points.length >= 2)
    const source = layout.ports[edge.source].find(port => port.id === edge.sourceHandle)
    const target = layout.ports[edge.target].find(port => port.id === edge.targetHandle)
    assert.ok(source && target)
    const start = edge.points[0]
    const end = edge.points[edge.points.length - 1]
    assert.ok(Math.abs(start.x - layout.positions[edge.source].x - source.x) < epsilon)
    assert.ok(Math.abs(start.y - layout.positions[edge.source].y - source.y) < epsilon)
    assert.ok(Math.abs(end.x - layout.positions[edge.target].x - target.x) < epsilon)
    assert.ok(Math.abs(end.y - layout.positions[edge.target].y - target.y) < epsilon)
    for (let index = 1; index < edge.points.length; index++) {
      const a = edge.points[index - 1]
      const b = edge.points[index]
      assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y))
      const horizontal = Math.abs(a.y - b.y) < epsilon
      const vertical = Math.abs(a.x - b.x) < epsilon
      assert.ok(horizontal || vertical, `Non-orthogonal route ${edge.id}`)
      for (const box of boxes) {
        const crosses = horizontal
          ? a.y > box.y + epsilon && a.y < box.y + NODE_HEIGHT - epsilon
            && Math.max(a.x, b.x) > box.x + epsilon && Math.min(a.x, b.x) < box.x + NODE_WIDTH - epsilon
          : a.x > box.x + epsilon && a.x < box.x + NODE_WIDTH - epsilon
            && Math.max(a.y, b.y) > box.y + epsilon && Math.min(a.y, b.y) < box.y + NODE_HEIGHT - epsilon
        assert.ok(!crosses, `${edge.id} crosses node ${box.id}`)
      }
    }
  }
}

for (const direction of ['RIGHT', 'DOWN']) {
  test(`large sibling graph: deterministic ${direction} layout with no card/edge intrusion`, async () => {
    const elk = new Elk()
    // The bundled Node engine uses an in-process fake worker with no terminate().
    const fixture = complexLearningMapFixture
    assert.ok(fixture.entries[fixture.rootId].children.length > 40)
    const start = performance.now()
    const layout = await computeLearningScopeLayout(elk, fixture, fixture.rootId, direction)
    verifyGeometry(layout, fixture, fixture.rootId)
    const reordered = structuredClone(fixture)
    reordered.entries[fixture.rootId].children.reverse()
    for (const entry of Object.values(reordered.entries)) entry.requires.reverse()
    const repeated = await computeLearningScopeLayout(elk, reordered, fixture.rootId, direction)
    assert.deepEqual(repeated, layout)
    console.log(`${direction}: ${Object.keys(layout.positions).length} nodes, ${layout.edges.length} edges, `
      + `${Math.round(layout.width)}×${Math.round(layout.height)}, ${Math.round(performance.now() - start)} ms including repeat`)
  })
}

test('every small scope retains all local edges while excluding outside prerequisites', async () => {
  const elk = new Elk()
  for (const entry of Object.values(learningMapFixture.entries)) {
    if (!entry.children?.length) continue
    const layout = await computeLearningScopeLayout(elk, learningMapFixture, entry.id, 'RIGHT')
    verifyGeometry(layout, learningMapFixture, entry.id)
  }
})

test('boxes without any arrow stand in learning order, such as the numbered tasks of a paper', async () => {
  const children = ['task-d', 'task-b', 'task-a', 'task-c']
  const fixture = { entries: { paper: { ...goal('paper', 'unit'), children }, ...Object.fromEntries(children.map(id => [id, goal(id, 'assessment')])) } }
  for (const direction of ['RIGHT', 'DOWN']) {
    const layout = await computeLearningScopeLayout(new Elk(), fixture, 'paper', direction)
    verifyGeometry(layout, fixture, 'paper')
    const { x } = layout.positions[children[0]]
    assert.ok(children.every(id => layout.positions[id].x === x), 'four boxes share one column')
    assert.deepEqual([...children].sort((a, b) => layout.positions[a].y - layout.positions[b].y), children)
  }
})

test('rounded paths follow the supplied ELK route instead of re-routing between card centres', () => {
  const points = [{ x: 220, y: 30 }, { x: 250, y: 30 }, { x: 250, y: 120 }, { x: 300, y: 120 }]
  assert.equal(elkRoutePath(points), 'M 220 30 L 246 30 Q 250 30 250 34 L 250 116 Q 250 120 254 120 L 300 120')
  assert.equal(elkRoutePath([]), '')
})

test('the authored introduction leads its own board in both reading directions', async () => {
  const fixture = { entries: {
    unit: { ...goal('unit', 'unit'), children: ['cards', 'exam', 'first', 'later', 'intro', 'child'], orientationGoalId: 'intro' },
    cards: goal('cards', 'memory'), exam: goal('exam', 'assessment'), intro: goal('intro'),
    first: goal('first'), later: goal('later', 'goal', ['first']),
    child: { ...goal('child', 'unit'), children: ['child-first', 'child-intro'], orientationGoalId: 'child-intro' },
    'child-intro': goal('child-intro'), 'child-first': goal('child-first'),
  } }
  const original = structuredClone(fixture)
  const elk = new Elk()
  for (const [scopeId, entryId, starts] of [['unit', 'intro', ['child', 'first']], ['child', 'child-intro', ['child-first']]]) {
    const relations = getLearningScopeRelations(fixture, scopeId)
    assert.deepEqual(relations.filter(edge => edge.kind === 'unitEntry').map(edge => [edge.source, edge.target]).sort(),
      starts.map(target => [entryId, target]))
    for (const direction of ['RIGHT', 'DOWN']) {
      const { positions } = await computeLearningScopeLayout(elk, fixture, scopeId, direction)
      const leading = positions[entryId]
      for (const id of fixture.entries[scopeId].children.filter(id => id !== entryId)) {
        assert.ok(direction === 'RIGHT' ? leading.x + NODE_WIDTH <= positions[id].x : leading.y + NODE_HEIGHT <= positions[id].y,
          `${scopeId}: ${entryId} must precede ${id} when reading ${direction}`)
      }
    }
  }
  assert.deepEqual(fixture, original)
})

test('regular study leads from observations to interpretation and then to the assessment', async () => {
  const order = ['protocol', 'model', 'analysis', 'exam']
  const entries = Object.fromEntries(['intro', ...order].map(id => [id, goal(id, id === 'exam' ? 'assessment' : 'goal')]))
  const board = { ...goal('unit', 'unit'), children: ['exam', 'model', 'analysis', 'intro', 'protocol'],
    orientationGoalId: 'intro', guidedStudyOrder: order }
  const fixture = { entries: { ...entries, unit: board }, scopeRelations: { unit: [
    { source: 'model', target: 'analysis', kind: 'requirement', provenance: [] },
    { source: 'model', target: 'exam', kind: 'requirement', provenance: [] },
  ] } }
  const relations = getLearningScopeRelations(fixture, 'unit')
  assert.deepEqual(relations.filter(r => r.kind === 'guidedStudy').map(r => [r.source, r.target]),
    [['protocol', 'model'], ['analysis', 'exam']])
  assert.deepEqual(relations.filter(r => r.kind === 'unitEntry').map(r => [r.source, r.target]), [['intro', 'protocol']])
  assert.deepEqual(relations.filter(r => r.kind === 'requirement'), fixture.scopeRelations.unit)
})

test('a single arrow leaves and enters a card at the middle of its side, also beside an undrawn order edge', async () => {
  // A board with a declared child order: the units a, b and c follow one another, the goal x follows the last unit.
  // The declared steps are drawn; the order edge c -> x is not, and it must not push the drawn arrows off the middle.
  const unit = id => ({ ...goal(id, 'unit'), children: [`${id}-goal`] })
  const fixture = { entries: { board: { ...goal('board', 'unit'), children: ['a', 'b', 'c', 'x'], declaredChildOrder: true },
    a: unit('a'), b: unit('b'), c: unit('c'), x: goal('x') }, scopeRelations: { board: [
    { source: 'a', target: 'b', kind: 'summary', provenance: [], unitOrder: 'declared' },
    { source: 'b', target: 'c', kind: 'summary', provenance: [], unitOrder: 'declared' },
    { source: 'b', target: 'x', kind: 'summary', provenance: [], unitOrder: 'lifted' },
  ] } }
  const elk = new Elk()
  for (const direction of ['RIGHT', 'DOWN']) {
    const layout = await computeLearningScopeLayout(elk, fixture, 'board', direction)
    const along = port => direction === 'RIGHT' ? port.y : port.x
    const middle = (direction === 'RIGHT' ? NODE_HEIGHT : NODE_WIDTH) / 2
    assert.deepEqual(layout.ports.a.map(along), [middle], `${direction}: one arrow leaves a`)
    assert.deepEqual(layout.ports.c.map(along), [middle], `${direction}: one arrow enters c; the order edge to x has no port`)
    assert.deepEqual(layout.ports.x.map(along), [middle], `${direction}: one arrow enters x`)
    // b carries one arrow in and two out: the two share their side evenly around the middle.
    const out = layout.ports.b.filter(port => port.side === (direction === 'RIGHT' ? 'EAST' : 'SOUTH')).map(along).sort((p, q) => p - q)
    assert.equal(out.length, 2)
    assert.ok(Math.abs(out[0] + out[1] - 2 * middle) < epsilon, `${direction}: two arrows are spread around the middle`)
    assert.equal(layout.edges.length, 3, 'only the drawn relations are routed')
    const axis = direction === 'RIGHT' ? 'x' : 'y'
    assert.ok(layout.positions.c[axis] < layout.positions.x[axis], `${direction}: x still follows the last unit`)
    // The order between c and x fixes their layers only. It has no port and no route, so the arrow from b to x
    // shares no line with another arrow.
    assert.equal(Object.values(layout.ports).flat().length, 6, 'three arrows have six ports')
    verifySeparateRoutes(layout)
  }
})

test('an order without an arrow never joins the routes of two arrows', async () => {
  // A course part with four units in declared order, two goals that follow the last unit d, one goal v that follows
  // the unit c, a deck and the exam of the three goals. The board draws its whole modelled order, so v stands as early
  // as c allows, and the deck, which no arrow reaches, stands in the last layer. Routed as an edge that shared the ports
  // of drawn arrows, an order between d and v once joined the arrow from c to v and an arrow from d into one line.
  const unit = id => ({ ...goal(id, 'unit'), children: [`${id}-goal`] })
  const arrow = (source, target, unitOrder) => ({ source, target, kind: unitOrder ? 'summary' : 'requirement', provenance: [], ...(unitOrder && { unitOrder }) })
  const fixture = { entries: { board: { ...goal('board', 'unit'), children: ['open', 'a', 'b', 'c', 'd', 'p', 'q', 'v', 'deck', 'exam'],
    declaredChildOrder: true, orientationGoalId: 'open', boardOrder: true }, open: goal('open'), a: unit('a'), b: unit('b'), c: unit('c'), d: unit('d'),
  p: goal('p'), q: goal('q'), v: goal('v'), deck: goal('deck', 'memory'), exam: goal('exam', 'assessment') },
  scopeRelations: { board: [{ source: 'open', target: 'a', kind: 'unitEntry', provenance: [] },
    arrow('a', 'b', 'declared'), arrow('b', 'c', 'declared'), arrow('c', 'd', 'declared'),
    arrow('d', 'p', 'lifted'), arrow('d', 'q', 'lifted'), arrow('c', 'v', 'lifted'), arrow('p', 'exam'), arrow('q', 'exam'), arrow('v', 'exam')] } }
  const elk = new Elk()
  for (const direction of ['RIGHT', 'DOWN']) {
    const layout = await computeLearningScopeLayout(elk, fixture, 'board', direction, { wrap: false })
    verifySeparateRoutes(await computeLearningScopeLayout(elk, fixture, 'board', direction))
    assert.equal(layout.edges.length, 10)
    assert.equal(Object.values(layout.ports).flat().length, 20, 'ten arrows have twenty ports, the order without an arrow has none')
    assert.deepEqual(layout.ports.deck, [])
    verifySeparateRoutes(layout)
    const axis = direction === 'RIGHT' ? 'x' : 'y'
    const size = direction === 'RIGHT' ? NODE_WIDTH : NODE_HEIGHT
    for (const [first, second] of [['open', 'a'], ['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'p'], ['d', 'q'], ['c', 'v'], ['d', 'deck'], ['v', 'exam']]) {
      assert.ok(layout.positions[first][axis] + size <= layout.positions[second][axis], `${direction}: ${first} before ${second}`)
    }
    assert.equal(layout.positions.q[axis], layout.positions.p[axis], `${direction}: the goals behind the last unit share a layer`)
    assert.equal(layout.positions.v[axis], layout.positions.d[axis], `${direction}: a goal stands as early as its unit allows`)
    assert.equal(layout.positions.deck[axis], layout.positions.exam[axis], `${direction}: the deck stands in the last layer`)
  }
  // Two goals that follow the earlier units a and b, not the last unit c: with shared ports the two arrows once ran
  // together along one line.
  const fan = { entries: { board: { ...goal('board', 'unit'), children: ['open', 'a', 'b', 'c', 'x', 'deck'], declaredChildOrder: true,
    orientationGoalId: 'open', boardOrder: true }, open: goal('open'), a: unit('a'), b: unit('b'), c: unit('c'), x: goal('x'), deck: goal('deck', 'memory') },
  scopeRelations: { board: [{ source: 'open', target: 'a', kind: 'unitEntry', provenance: [] }, arrow('a', 'b', 'declared'), arrow('b', 'c', 'declared'),
    arrow('b', 'x', 'lifted'), arrow('a', 'deck', 'lifted')] } }
  for (const direction of ['RIGHT', 'DOWN']) {
    const layout = await computeLearningScopeLayout(elk, fan, 'board', direction)
    verifySeparateRoutes(layout)
    const axis = direction === 'RIGHT' ? 'x' : 'y'
    assert.ok(layout.positions.b[axis] < layout.positions.x[axis] && layout.positions.a[axis] < layout.positions.deck[axis])
  }
})
