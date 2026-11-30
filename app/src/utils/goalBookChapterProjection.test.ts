import assert from 'node:assert/strict'
import {
  compileGoalBookChapterProjection,
  compileGoalBookUnitChapterProjection,
  type GoalBookUnitCourseInput,
} from './goalBookChapterProjection'

const goalGraph = {
  schemaVersion: '1.0.0' as const,
  landscapeId: 'fixture-landscape',
  title: 'Fixture',
  goals: [
    {
      id: 'A',
      title: 'A',
      contains: [],
      type: 'atomic' as const,
      semanticKind: 'curricularAtomic',
    },
    {
      id: 'B',
      title: 'B',
      contains: [],
      type: 'atomic' as const,
      semanticKind: 'curricularAtomic',
    },
    {
      id: 'C',
      title: 'C',
      contains: [],
      type: 'atomic' as const,
      semanticKind: 'curricularAtomic',
    },
  ],
}

const view = {
  viewId: 'fixture-view',
  landscapeId: 'fixture-landscape',
  title: 'Fixture projection',
  scope: { schoolForm: 'Gymnasium', stage: 'SekI' },
  rootNodes: [{
    kind: 'structure',
    id: 'root',
    label: 'Root',
    children: [{
      kind: 'goalEntry',
      goalId: 'A',
    }, {
      kind: 'structure',
      id: 'nested',
      label: 'Nested',
      children: [{ kind: 'goalEntry', goalId: 'B' }],
    }, {
      kind: 'goalEntry',
      goalId: 'C',
    }, {
      kind: 'goalEntry',
      goalId: 'external-prerequisite',
      projectionRole: 'prerequisiteOnly',
    }],
  }],
}

const result = compileGoalBookChapterProjection(
  view,
  goalGraph,
  new Set(['A', 'B', 'C']),
)
assert(result.projection, JSON.stringify(result.findings))
assert.deepEqual(
  result.projection.chapters.map(({ chapterId, treeOrder }) => ({ chapterId, treeOrder })),
  [{ chapterId: 'structure:root', treeOrder: 0 }, { chapterId: 'structure:nested', treeOrder: 2 }],
)
assert.deepEqual(
  result.projection.placements.map(({ goalId, navigationOrder, treeOrder }) => ({
    goalId,
    navigationOrder,
    treeOrder,
  })),
  [
    { goalId: 'A', navigationOrder: 0, treeOrder: 1 },
    { goalId: 'B', navigationOrder: 1, treeOrder: 3 },
    { goalId: 'C', navigationOrder: 2, treeOrder: 4 },
  ],
)

const prerequisiteOnlyView = structuredClone(view)
prerequisiteOnlyView.rootNodes[0].children[1] = {
  kind: 'goalEntry',
  goalId: 'B',
  projectionRole: 'prerequisiteOnly',
}
const roleResult = compileGoalBookChapterProjection(
  prerequisiteOnlyView,
  goalGraph,
  new Set(['A', 'B', 'C']),
)
assert(roleResult.projection, JSON.stringify(roleResult.findings))
assert.deepEqual(roleResult.projection.placements.map(({ goalId }) => goalId), ['A', 'C'])

const unresolvedTargetView = structuredClone(view)
unresolvedTargetView.rootNodes[0].children.push({
  kind: 'goalEntry',
  goalId: 'missing-target',
})
const unresolvedResult = compileGoalBookChapterProjection(
  unresolvedTargetView,
  goalGraph,
  new Set(['A', 'B', 'C']),
)
assert.equal(unresolvedResult.projection, null)
assert.ok(unresolvedResult.findings.some(({ code, goalId }) => (
  code === 'CPV-002' && goalId === 'missing-target'
)))

// Second chapter source: the declared learning units of a course, nested by parentUnitId.
const atom = (id: string, semanticKind: string, requires: string[] = []) => ({
  id, title: `Goal ${id}`, type: 'atomic' as const, requires, semanticKind,
})
const course = (): GoalBookUnitCourseInput => ({
  landscapeId: 'fixture-course',
  title: 'Fixture course',
  language: 'en',
  learningUnitCoverage: 'complete',
  goals: [
    atom('p-open', 'orientation'), atom('p-base', 'curricularAtomic'), atom('p-link', 'curricularAtomic', ['b-2', 'a-1']),
    atom('p-deck', 'memory'), atom('p-exam', 'practiceAssessment', ['p-link']),
    atom('a-open', 'orientation'), atom('a-1', 'curricularAtomic', ['p-base']), atom('a-task', 'practiceAssessment', ['a-1']),
    atom('b-open', 'orientation'), atom('b-2', 'curricularAtomic', ['b-1']), atom('b-1', 'curricularAtomic', ['a-1']),
    atom('r-1', 'curricularAtomic'), atom('e-1', 'curricularAtomic'),
    { id: 'cluster', title: 'Cluster', type: 'cluster', requires: [], semanticKind: 'programStructure' },
  ],
  programUnits: [
    { id: 'refresher', kind: 'learningUnit', label: 'Auffrischung', labelEn: 'Refresher', promise: 'Auffrischen.', promiseEn: 'Refresh.', order: 0 },
    { id: 'part', kind: 'learningUnit', label: 'Teil', labelEn: 'Part', promise: 'Verbinden.', promiseEn: 'Combine the units.', order: 1 },
    // Declared before its sibling, placed after it by order.
    { id: 'b', kind: 'learningUnit', label: 'B', promise: 'B lernen.', promiseEn: 'Learn B.', parentUnitId: 'part', order: 5, after: ['a'] },
    { id: 'a', kind: 'learningUnit', label: 'A', promise: 'A lernen.', promiseEn: 'Learn A.', parentUnitId: 'part', order: 4 },
    { id: 'empty', kind: 'learningUnit', label: 'Empty', promise: 'Nothing yet.', parentUnitId: 'part', order: 6 },
  ],
  goalPlacements: [
    ['p-open', 'part'], ['p-link', 'part'], ['p-base', 'part'], ['p-deck', 'part'], ['p-exam', 'part'],
    ['a-open', 'a'], ['a-1', 'a'], ['a-task', 'a'], ['b-open', 'b'], ['b-2', 'b'], ['b-1', 'b'], ['r-1', 'refresher'],
    ['e-1', 'empty'],
  ].map(([goalId, unitId]) => ({ goalId, unitId, relation: 'own' as const })),
  pageGoalIds: new Set(['p-base', 'p-link', 'p-exam', 'a-1', 'a-task', 'b-1', 'b-2', 'r-1']),
})
const unitResult = compileGoalBookUnitChapterProjection(course())
assert(unitResult.projection, JSON.stringify(unitResult.findings))
assert.deepEqual(unitResult.projection.chapters.map(({ chapterId, label, parentChapterId, treeOrder }) => (
  [chapterId, label, parentChapterId, treeOrder])), [
  ['unit:refresher', 'Refresher', null, 0],
  ['unit:part', 'Part', null, 2],
  ['unit:a', 'A', 'unit:part', 4],
  ['unit:b', 'B', 'unit:part', 7],
  ['unit:empty', 'Empty', 'unit:part', 10],
], 'chapters follow the declared order at every depth; a unit without a page keeps its chapter for its introduction')
assert.deepEqual(unitResult.projection.chapters[4].introduction, { promise: 'Nothing yet.', openingGoalId: null })
assert.deepEqual(unitResult.projection.chapters[1].introduction, { promise: 'Combine the units.', openingGoalId: 'p-open' })
assert.equal(unitResult.projection.chapters[0].introduction.openingGoalId, null)
assert.deepEqual(unitResult.projection.placements.map(({ goalId }) => goalId),
  ['r-1', 'p-base', 'a-1', 'a-task', 'b-1', 'b-2', 'p-link', 'p-exam'],
  'a parent puts the own goal its children require first, then its children, then its integrating goal and exam; '
  + 'the opening and the deck get no page; prerequisites reorder placements')
assert.deepEqual(unitResult.projection.placements[4].breadcrumbs, ['Part', 'B'])
assert.deepEqual(unitResult.projection.placements[4].chapterIds, ['unit:part', 'unit:b'])
assert.deepEqual(unitResult.projection.placements.map(({ navigationOrder }) => navigationOrder), [0, 1, 2, 3, 4, 5, 6, 7])
assert.deepEqual(unitResult.projection.placements.map(({ treeOrder }) => treeOrder), [1, 3, 5, 6, 8, 9, 11, 12])
const german = compileGoalBookUnitChapterProjection({ ...course(), language: 'de' })
assert.deepEqual(german.projection?.chapters.map(({ label, introduction }) => [label, introduction.promise])[1], ['Teil', 'Verbinden.'])

const refusal = (change: (input: GoalBookUnitCourseInput) => GoalBookUnitCourseInput, code: string, label: string) => {
  const result = compileGoalBookUnitChapterProjection(change(course()))
  assert.equal(result.projection, null, label)
  assert.ok(result.findings.some((finding) => finding.code === code), `${label}: ${JSON.stringify(result.findings)}`)
}
refusal((input) => ({ ...input, learningUnitCoverage: 'partial' }), 'GBU-001', 'a partial unit layer')
refusal((input) => ({ ...input, goalPlacements: input.goalPlacements.slice(1) }), 'GBU-001', 'an atom without its unit')
refusal((input) => ({ ...input, goalPlacements: [...input.goalPlacements, { goalId: 'a-1', unitId: 'b', relation: 'own' }] }),
  'GBU-001', 'an atom with two units')
refusal((input) => ({ ...input, programUnits: input.programUnits.map((unit) => (
  unit.id === 'a' ? { ...unit, parentUnitId: 'missing' } : unit)) }), 'GBU-002', 'an unknown parent')
refusal((input) => ({ ...input, programUnits: input.programUnits.map((unit) => (
  unit.id === 'part' ? { ...unit, parentUnitId: 'a' } : unit)) }), 'GBU-003', 'a cycle of parents')
refusal((input) => ({ ...input, programUnits: input.programUnits.map((unit) => (
  unit.id === 'b' ? { ...unit, order: 4 } : unit)) }), 'GBU-004', 'two siblings with one order')
refusal((input) => ({ ...input, programUnits: input.programUnits.map((unit) => {
  if (unit.id !== 'refresher') return unit
  const { order: _order, ...rest } = unit
  void _order
  return rest
}) }), 'GBU-004', 'a unit without order')
refusal((input) => ({ ...input, goals: input.goals.map((goal) => (
  goal.id === 'a-1' ? { ...goal, semanticKind: 'orientation' } : goal)) }), 'GBU-005', 'two openings in a unit')
refusal((input) => ({ ...input, goals: input.goals.map((goal) => (
  goal.id === 'a-1' ? { ...goal, requires: ['b-1'] } : goal)) }), 'GBU-008', 'a requires that points to a later sibling unit')
refusal((input) => ({ ...input, programUnits: input.programUnits.map((unit) => (
  unit.id === 'a' ? { ...unit, promiseEn: ' ', promise: undefined } : unit)) }), 'GBU-006', 'a chapter without its promise')
refusal((input) => ({ ...input, pageGoalIds: new Set([...input.pageGoalIds, 'cluster']) }), 'GBU-007', 'a page goal outside the units')
refusal((input) => ({ ...input, programUnits: input.programUnits.map((unit) => (
  unit.id === 'a' ? { ...unit, after: ['b'] } : unit)) }), 'GBU-010', 'a unit declared after a later sibling')
refusal((input) => ({ ...input, programUnits: input.programUnits.map((unit) => (
  unit.id === 'b' ? { ...unit, after: ['refresher'] } : unit)) }), 'GBU-010', 'a unit declared after a unit that is no sibling')
refusal((input) => ({ ...input, programUnits: input.programUnits.map((unit) => (
  unit.id === 'b' ? { ...unit, after: ['a', 'a'] } : unit)) }), 'GBU-010', 'an after that names its sibling twice')
refusal((input) => ({ ...input, programUnits: input.programUnits.map((unit) => (
  unit.id === 'b' ? { ...unit, after: [] } : unit)) }), 'GBU-010', 'an empty after')
// GBU-011: the page order is a linear extension of the order of every board (declared order, lifted demand, opening first).
refusal((input) => ({ ...input, goals: input.goals.map((goal) => (
  goal.id === 'p-open' ? { ...goal, requires: ['a-1'] } : goal)) }), 'GBU-011', 'an opening that requires a goal of a child unit')
{
  // p-link precedes the deck and the deck precedes unit A, so the page of p-link must come before the chapter of A.
  // The deck has no page: no page comes before a page it requires, and only the board order sees the wrong place.
  const result = compileGoalBookUnitChapterProjection({ ...course(), goals: course().goals.map((goal) => (goal.id === 'p-link' ? { ...goal, requires: [] }
    : goal.id === 'p-deck' ? { ...goal, requires: ['p-link'] } : goal.id === 'a-1' ? { ...goal, requires: ['p-base', 'p-deck'] } : goal)) })
  assert.equal(result.projection, null)
  assert.deepEqual(result.findings.map(({ code, message }) => [code, message]), [
    ['GBU-011', 'On the board of learning unit part unit:a comes after p-link, but its pages do not all follow.'],
    ['GBU-011', 'On the board of learning unit part unit:b comes after p-link, but its pages do not all follow.']],
  'a place that a goal without a page passes on is kept')
}
// The learner map's complete test: both ends of every placement, no composition-view structure.
refusal((input) => ({ ...input, goalPlacements: [...input.goalPlacements, { goalId: 'a-1', unitId: 'missing', relation: 'own' }] }),
  'GBU-001', 'an own placement into a unit that is not declared')
refusal((input) => ({ ...input, goalPlacements: [...input.goalPlacements, { goalId: 'missing-goal', unitId: 'a', relation: 'own' }] }),
  'GBU-001', 'a placement of a goal the course does not have')
refusal((input) => ({ ...input, goals: [...input.goals, { id: 'view-node', title: 'View', type: 'cluster', requires: [],
  semanticKind: 'programStructure', tags: ['synthetic:program-unit'], extendedData: { syntheticStructureKind: 'compositionView' } }] }),
'GBU-001', 'a course under a composition view')

console.log('Goal-book chapter projection tests passed (composition view and declared learning units).')
