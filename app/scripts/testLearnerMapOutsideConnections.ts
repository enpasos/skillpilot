import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { UiGoal } from '../src/goalTypes'
import type { LearningMapFixture } from '../src/components/learningUnitMap/types'
import { bundleOutsideConnections, getOutsideConnections, outsideConnectionIndex } from '../src/components/learningUnitMap/outsideConnections'
import { buildLearnerUnitMapProjection, filterLearnerUnitMapToSubjects, type LearnerMapUnitIdentity,
  type LearnerUnitMapProjectionInput } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { withCatalogLearningUnits } from '../src/utils/catalogLearningUnits'
import { deriveLearnerUnitMapPreview } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'

// Connections of a selected atomic goal to other units ("Anschlüsse am Rand"): direct prerequisites and
// dependents that are not children of the board, read from the map's own atomic demand.
const goal = (id: string, contains: string[] = [], requires: string[] = [], landscapeId = 'subject-a', title = id): UiGoal => ({
  id, title, description: `Die lernende Person kann ${id}.`, phase: 'GLOBAL', themenfeld: '', area: '', level: 0, core: true,
  weight: 1, tags: [], leitideen: [], kompetenzen: [], sourceRef: '', requires, contains, examples: [],
  effectiveRequires: [...requires], inheritedRequires: [], type: contains.length ? 'cluster' : 'atomic', nodeKind: 'tutor', landscapeId,
})
const tree = (goals: UiGoal[], rootIds: string[]) => {
  const goalIndexAll = new Map(goals.map(item => [item.id, item]))
  const visibleChildrenByParent = buildDirectChildrenMap(goalIndexAll)
  const visibleGoalIds = new Set<string>()
  const visit = (id: string) => { if (visibleGoalIds.has(id)) return; visibleGoalIds.add(id); (visibleChildrenByParent.get(id) ?? []).forEach(visit) }
  rootIds.forEach(visit)
  return { rootGoals: rootIds.map(id => goalIndexAll.get(id)!), goalIndexAll, canonicalGoalIndexAll: goalIndexAll, visibleGoalIds, visibleChildrenByParent }
}
const unitsOf = (entries: Record<string, string>) => new Map<string, LearnerMapUnitIdentity>(Object.entries(entries).map(([node, key]) => [node, { key }]))
const project = (input: Omit<LearnerUnitMapProjectionInput, 'units'> & { units?: LearnerUnitMapProjectionInput['units'] }) =>
  buildLearnerUnitMapProjection({ units: new Map(), ...input })
const boardOf = (fixture: LearningMapFixture, id: string) => fixture.entryPaths![id].at(-2)!
const brief = (fixture: LearningMapFixture, id: string) => {
  const { needs, neededBy } = getOutsideConnections(fixture, boardOf(fixture, id), id)
  const line = ({ goalId, unitPath, onMap, backward }: typeof needs[number]) => [goalId, unitPath.join(' › '), onMap, backward]
  return { needs: needs.map(line), neededBy: neededBy.map(line) }
}

// Nested units, the backward mark and the reverse direction: P holds the nested unit P1; R comes after P.
{
  const order = tree([
    goal('subject', ['P', 'Q', 'R']), goal('P', ['p1', 'P1']), goal('P1', ['p11']), goal('Q', ['q1']), goal('R', ['r1']),
    goal('p1'), goal('p11', [], ['r1', 'p1']), goal('q1', [], ['p1']), goal('r1', [], ['q1']),
  ], ['subject'])
  const fixture = project({ ...order, units: unitsOf({ P: 'p', P1: 'p1u', Q: 'q', R: 'r' }),
    after: [{ unit: 'q', after: 'p' }, { unit: 'r', after: 'q' }] })
  assert.deepEqual(fixture.entryPaths!.p11, [fixture.rootId, 'P', 'P1', 'p11'])
  assert.deepEqual(brief(fixture, 'p11'), { needs: [['p1', 'P', true, false], ['r1', 'R', true, true]], neededBy: [] },
    'a goal of a nested unit needs the own goal of its parent unit and, against the declared order, a goal of a later unit')
  assert.deepEqual(brief(fixture, 'r1'), { needs: [['q1', 'Q', true, false]], neededBy: [['p11', 'P › P1', true, true]] },
    'the needed goal names the nested unit path of the goal that needs it, with the same backward mark')
  assert.deepEqual(brief(fixture, 'p1'), { needs: [], neededBy: [['p11', 'P › P1', true, false], ['q1', 'Q', true, false]] },
    'in map order; a goal in a child unit of the board is outside the board')
  // On the board of P, the nested unit P1 is one box: its goal p11 is not a child of that board.
  assert.deepEqual(getOutsideConnections(fixture, 'P', 'p1').neededBy.map(item => item.goalId), ['p11', 'q1'])
}

// Not on the map: a goal of a hidden subject is named, with its title, but has no unit and is no jump target.
{
  const subjects = tree([
    goal('overview', ['A', 'B'], [], 'overview'), goal('A', ['a1', 'a2'], [], 'subject-a'), goal('B', ['b1'], [], 'subject-b'),
    goal('a1', [], ['b1']), goal('a2', [], ['a1']), goal('b1', [], [], 'subject-b', 'Gleichungen lösen'),
  ], ['overview'])
  const both = project({ ...subjects, units: unitsOf({ A: 'a', B: 'b' }) })
  assert.deepEqual(brief(both, 'a1').needs, [['b1', 'B', true, false]])
  const onlyA = filterLearnerUnitMapToSubjects(both, new Set(['subject-a']))
  const [hidden] = getOutsideConnections(onlyA, boardOf(onlyA, 'a1'), 'a1').needs
  assert.deepEqual(hidden, { goalId: 'b1', title: 'Gleichungen lösen', unitPath: [], onMap: false, backward: false },
    'a goal the map does not show keeps its title and is marked as not on the map')
  assert.deepEqual(getOutsideConnections(onlyA, boardOf(onlyA, 'a1'), 'a1').neededBy, [], 'a1 and a2 share one board')
}

// More than six entries on one side are bundled by unit, in map order; up to six stay a plain list.
{
  const many = tree([
    goal('subject', ['U0', 'E1', 'E2']), goal('U0', ['x', 'y']), goal('x'), goal('y', [], ['x']),
    goal('E1', Array.from({ length: 9 }, (_, index) => `e${index}`)), goal('E2', ['f']),
    ...Array.from({ length: 9 }, (_, index) => goal(`e${index}`, [], ['x'])), goal('f', [], ['x', 'y']),
  ], ['subject'])
  const fixture = project({ ...many, units: unitsOf({ U0: 'u0', E1: 'e1', E2: 'e2' }) })
  const { neededBy } = getOutsideConnections(fixture, 'U0', 'x')
  assert.equal(neededBy.length, 10)
  const groups = bundleOutsideConnections(neededBy)
  assert.deepEqual(groups?.map(group => [group.key, group.unitPath, group.connections.length]), [['E1', ['E1'], 9], ['E2', ['E2'], 1]])
  assert.equal(bundleOutsideConnections(neededBy.slice(0, 6)), null, 'six entries stay a plain list')
  assert.equal(bundleOutsideConnections(getOutsideConnections(fixture, 'U0', 'y').neededBy), null)
}

// The reverse index is built once per fixture from the map's direct demand of its leaf goals.
{
  const small = tree([goal('subject', ['U', 'V']), goal('U', ['u1', 'u2']), goal('V', ['v1']),
    goal('u1'), goal('u2', [], ['u1']), goal('v1', [], ['u1', 'u2'])], ['subject'])
  const base = project({ ...small, units: unitsOf({ U: 'u', V: 'v' }) })
  let calls = 0
  const counted: LearningMapFixture = { ...base, getRequirementContext: id => { calls++; return base.getRequirementContext!(id) } }
  assert.equal(outsideConnectionIndex(counted), outsideConnectionIndex(counted), 'the index is cached per fixture')
  assert.deepEqual([...outsideConnectionIndex(counted).dependents].sort(), [['u1', ['u2', 'v1']], ['u2', ['v1']]])
  getOutsideConnections(counted, 'U', 'u1')
  getOutsideConnections(counted, 'V', 'v1')
  assert.equal(calls, 3, 'one requirement lookup per leaf goal, however often the learner selects')
  assert.deepEqual(brief(counted, 'u1').neededBy, [['v1', 'V', true, false]])
  // A fixture without requirement records (the prototypes) uses the entries' own prerequisites.
  const plain: LearningMapFixture = { ...base, getRequirementContext: undefined }
  assert.deepEqual(brief(plain, 'v1').needs.map(([id]) => id), base.entries.v1.requires.filter(id => id !== 'v1'))
}

// The shipped linear algebra course (MIT 18.06 aligned): every outside connection, counted on its own board.
{
  const source = JSON.parse(readFileSync(new URL(
    '../../curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json', import.meta.url), 'utf8'))
  // Since step S2 (1 December 2026) the course declares its units on its clusters; the map reads them through the course model.
  const { goals: rawGoals, ...meta } = withCatalogLearningUnits(source)
  const goals = (rawGoals as { id: string; title: string; type: string; tags?: string[]; contains?: string[]; requires?: string[] }[])
    .map(raw => ({ ...goal(raw.id, raw.contains ?? [], raw.requires ?? [], meta.landscapeId, raw.title), tags: raw.tags ?? [],
      type: raw.type as UiGoal['type'] }))
  const course = tree(goals, goals.filter(item => item.tags.includes('root')).map(item => item.id))
  const preview = deriveLearnerUnitMapPreview({ ...course, landscapeSources: [{ goals, meta }], language: 'en' })
  const fixture = buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  const leaves = Object.values(fixture.entries).filter(entry => entry.id !== fixture.rootId && !entry.children?.length)
  const all = leaves.map(entry => ({ id: entry.id, board: boardOf(fixture, entry.id), ...getOutsideConnections(fixture, boardOf(fixture, entry.id), entry.id) }))
  const needing = all.filter(item => item.needs.length)
  const needed = all.filter(item => item.neededBy.length)
  const crossEdges = all.reduce((sum, item) => sum + item.needs.length, 0)
  assert.deepEqual([needing.length, needed.length, crossEdges], [84, 67, 125],
    `linear algebra (${leaves.length} goals): external prerequisites, externally needed goals and distinct connections`)
  // Diagonalisation now draws on the Gauss–Jordan inverse in Part I.
  const diagonalisation = all.find(item => item.id === 'c5edbcd4-7568-569a-9981-682d356c0f13')!
  assert.deepEqual(diagonalisation.needs.map(connection => connection.goalId), ['ea1467ac-faf5-5f0e-aaa2-cebefc12c2da'])
  const crossings = { siblings: 0, parentAndChild: 0, acrossParts: 0 }
  for (const { id, board, needs } of all) for (const prerequisite of needs) {
    const sourceBoard = boardOf(fixture, prerequisite.goalId)
    if (fixture.entryPaths![id].includes(sourceBoard) || fixture.entryPaths![prerequisite.goalId].includes(board)) {
      crossings.parentAndChild++
    } else if (boardOf(fixture, sourceBoard) === boardOf(fixture, board)) {
      crossings.siblings++
    } else {
      crossings.acrossParts++
    }
  }
  // Since the cut into building blocks (17 December 2026) every goal but the openings and decks lies in a building block,
  // the integrating goals of a part included: no connection runs between a part and one of its blocks.
  assert.deepEqual(crossings, { siblings: 85, parentAndChild: 0, acrossParts: 40 })
  assert.deepEqual([Math.max(...all.map(item => item.needs.length)), Math.max(...all.map(item => item.neededBy.length))], [4, 5],
    'no side of a rail in the course needs bundling')
  // Part III combines the continuous system solution, Euler's formula, similarity and discrete difference equations.
  const longRun = all.find(item => item.id === 'd2e4d5bd-9885-594f-9668-14a93ce7a592')!
  assert.deepEqual(longRun.needs.map(connection => connection.goalId).sort(), [
    'c8f5b75c-f131-59d1-9ab7-19293ceb0310', 'ac1720f0-c992-592b-83d2-79caf49217d8',
    'f68f1b8d-60e7-555a-bb34-580c7b49fd15', 'c4be0896-3ff0-5d8e-b851-c8146ff8435c',
  ].sort())
  assert(all.every(item => [...item.needs, ...item.neededBy].every(connection => connection.onMap && connection.unitPath.length > 0)),
    'every connection of the course lies on the map, in a unit')
  // Both rails show the same connections from their two ends.
  const fromNeeds = all.flatMap(item => item.needs.map(connection => `${connection.goalId}>${item.id}`)).sort()
  const fromNeededBy = all.flatMap(item => item.neededBy.map(connection => `${item.id}>${connection.goalId}`)).sort()
  assert.deepEqual(fromNeededBy, fromNeeds, 'each needed goal names every goal that needs it, and the reverse')
  // Check the rails against the authored requirements as well: matching totals or reverse indexes
  // alone would not reveal a missing prerequisite replaced by an unrelated connection.
  const authoredGoals = source.goals as {
    id: string; type?: string; learningUnit?: unknown; contains?: string[]; requires?: string[]
  }[]
  const authoredAtoms = new Set(authoredGoals.filter(item => item.type === 'atomic').map(item => item.id))
  const ownerByGoal = new Map(authoredGoals.filter(item => item.learningUnit).flatMap(unit =>
    (unit.contains ?? []).filter(id => authoredAtoms.has(id)).map(id => [id, unit.id] as const)))
  const authoredCrossUnitEdges = authoredGoals.flatMap(item => (item.requires ?? [])
    .filter(requiredId => ownerByGoal.get(requiredId) !== ownerByGoal.get(item.id))
    .map(requiredId => `${requiredId}>${item.id}`)).sort()
  assert.deepEqual(fromNeeds, authoredCrossUnitEdges,
    'every direct prerequisite across authored unit boundaries appears on the rails exactly once')
  assert.equal(all.filter(item => item.needs.some(connection => connection.backward)).length,
    Object.values(fixture.scopeRelations ?? {}).flat().filter(relation => relation.backward)
      .flatMap(relation => relation.provenance.map(requirement => requirement.dependentGoalId)).filter((id, index, ids) => ids.indexOf(id) === index).length,
    'a goal carries the backward mark exactly when a red unit arrow holds its demand')
}

console.log('Learner map outside connections passed: nested unit paths, backward mark, not-on-map goals, '
  + 'bundling above six, reverse index once per fixture, linear algebra 84/67/125 and exact authored connections.')
