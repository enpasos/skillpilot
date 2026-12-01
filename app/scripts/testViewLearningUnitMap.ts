// SPDX-License-Identifier: Apache-2.0
// The learner map and goal tree read learning units declared on view nodes (composition view 1.4) through the projection
// of the unit validator: each declared node keeps its map entry (its focus ID), loses the stand-in mark, starts at its
// own opening and draws exactly the Hasse diagram of its board, as a course unit does. Asserts the shared fixture.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getLearningScopeRelations } from '../src/components/learningUnitMap/scopeRelations'
import { prepareLandscapeEntries, type LandscapeEntry } from '../src/hooks/useLandscapes'
import type { SkillLandscape } from '../src/landscapeTypes'
import { selectCompositionViewExtensions, type ExtensionSelection } from '../src/utils/authoring/compositionViewLearningUnits'
import { applyCompositionViewProjection } from '../src/utils/compositionViewRuntime'
import { deriveLearnerUnitMapPreview, learnerUnitMapSubjectIds } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildLearnerUnitMapProjection, type LearnerUnitMapFixture } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildLearnerNavigationProjection, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { buildSortedChildrenMap } from '../src/utils/learnerNavigation/treeSiblingOrder'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const FIXTURE = 'contracts/composition-view/v1.4/examples/units'
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
const subject = read(`${FIXTURE}/subject.json`) as SkillLandscape
const expected = read(`${FIXTURE}/expected-units.json`) as {
  goals: Record<string, string>
  cases: Array<{ id: string; views: string[]; selections: string[]
    units: Array<{ id: string; label: string; labelEn: string; parentUnitId: string | null; order: number; after: string[]
      openingGoalId: string; ownGoalIds: string[]; boardEdges: string[][] }> }>
}
const G = expected.goals
const PHYSICS = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
const selectionValue: Record<string, ExtensionSelection> = { absent: undefined, basis: [], maximum: 'maximum' }

/** The learner map of one view, as the Cockpit builds it. */
function map(view: Record<string, unknown>, language: 'de' | 'en' = 'de', source: SkillLandscape = subject) {
  const canonical: LandscapeEntry[] = prepareLandscapeEntries([structuredClone(source)])
  const canonicalGoalIndexAll = new Map(canonical.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const projected = normalizeLearnerProjectedEntries(applyCompositionViewProjection(canonical, view))
  const goals = new Map(projected.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const { childrenByParent: visibleChildrenByParent, navigationGoals: goalIndexAll } = buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
  const rootGoals = [...goalIndexAll.values()].filter(goal => goal.tags?.includes('root'))
  const visibleGoalIds = new Set<string>()
  const visit = (id: string) => {
    if (visibleGoalIds.has(id)) return
    visibleGoalIds.add(id)
    for (const child of visibleChildrenByParent.get(id) ?? []) visit(child)
  }
  rootGoals.forEach(goal => visit(goal.id))
  const input = { rootGoals, goalIndexAll, visibleGoalIds, visibleChildrenByParent, canonicalGoalIndexAll, language }
  const preview = deriveLearnerUnitMapPreview({ ...input, landscapeSources: canonical })
  const fixture = buildLearnerUnitMapProjection({ ...input, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  return { fixture, goalIndexAll, visibleChildrenByParent }
}

const focusId = (viewId: string, nodeId: string) => `composition:${viewId}:structure:${nodeId}`
const units = (fixture: LearnerUnitMapFixture) => Object.values(fixture.entries).filter(entry => entry.kind === 'unit')

/** The arrows the map draws on a board, named by the fixture's keys ("unit:<id>" or a goal key). */
function boardEdges(fixture: LearnerUnitMapFixture, boardId: string, viewId: string): string[] {
  const name = (id: string) => id.startsWith(`composition:${viewId}:structure:`) ? `unit:${id.slice(`composition:${viewId}:structure:`.length)}`
    : Object.entries(G).find(([, goalId]) => goalId === id)?.[0] ?? id
  return getLearningScopeRelations(fixture, boardId).filter(relation => !relation.backward)
    .map(relation => `${name(relation.source)} -> ${name(relation.target)}`).sort()
}

let boards = 0
// The fixture's own subject, and the same subject under the Physics landscape ID, where undeclared sections stand in for units.
for (const landscapeId of [subject.landscapeId, PHYSICS])
for (const fixtureCase of expected.cases.filter(item => item.views.length === 1)) {
  for (const selection of fixtureCase.selections) {
    const authored = read(`${FIXTURE}/${fixtureCase.views[0]}`) as Record<string, unknown> & { viewId: string }
    const source = { ...authored, landscapeId }
    const view = selectCompositionViewExtensions(source, selectionValue[selection])
    const { fixture, goalIndexAll, visibleChildrenByParent } = map(view, 'de', { ...subject, landscapeId })
    const tree = buildSortedChildrenMap(new Map([...visibleChildrenByParent].map(([id, children]) => [id, [...children]])), goalIndexAll, 'learner', fixture)
    const label = `${fixtureCase.id} (${selection}, ${landscapeId === PHYSICS ? 'Physics ID' : 'own ID'})`
    assert.deepEqual(fixture.findings, [], `${label}: map findings`)
    // Exactly the declared nodes are units; the grouping node and the undeclared section of this subject only group.
    assert.deepEqual(units(fixture).map(entry => entry.id).sort(),
      fixtureCase.units.map(unit => focusId(source.viewId, unit.id)).sort(), `${label}: the map's units are the declared nodes`)
    for (const unit of fixtureCase.units) {
      const id = focusId(source.viewId, unit.id)
      const entry = fixture.entries[id]
      assert.equal(entry.presentationGroup, undefined, `${label}/${unit.id}: no stand-in mark`)
      assert.equal(entry.title, unit.label)
      assert.equal(entry.orientationGoalId, unit.openingGoalId, `${label}/${unit.id}: its own opening`)
      assert.equal(fixture.unitOpeningIds?.[id], unit.openingGoalId)
      assert.equal(entry.boardOrder, true, `${label}/${unit.id}: the board draws its modelled order`)
      const parent = fixture.entryPaths![id].at(-2)
      assert.equal(parent, unit.parentUnitId ? focusId(source.viewId, unit.parentUnitId) : fixture.rootId, `${label}/${unit.id}: parent unit`)
      // The board: the opening, the child units in their order, then the unit's other own goals (here no preparation is placed).
      const childUnits = fixtureCase.units.filter(child => child.parentUnitId === unit.id).sort((left, right) => left.order - right.order)
      const children = entry.children!
      assert.equal(children[0], unit.openingGoalId, `${label}/${unit.id}: the board starts at its opening`)
      assert.deepEqual(children.slice(1, 1 + childUnits.length), childUnits.map(child => focusId(source.viewId, child.id)))
      assert.deepEqual(children.filter(child => fixture.entries[child].kind !== 'unit').sort(), unit.ownGoalIds,
        `${label}/${unit.id}: the board's goals are the unit's own goals`)
      // Exactly the arrows of the board's Hasse diagram, as written down by hand in the fixture (not derived from the map).
      assert.deepEqual(boardEdges(fixture, id, source.viewId), [...unit.boardEdges].map(([from, to]) => `${from} -> ${to}`).sort(),
        `${label}/${unit.id}: the board draws exactly its Hasse diagram`)
      boards++
      // The goal tree follows the board: the opening first, a declared child unit after the units it comes after.
      const sorted = tree.get(id) ?? []
      assert.equal(sorted[0], unit.openingGoalId, `${label}/${unit.id}: the tree starts at the opening`)
      for (const child of childUnits) for (const before of child.after) {
        assert(sorted.indexOf(focusId(source.viewId, before)) < sorted.indexOf(focusId(source.viewId, child.id)),
          `${label}/${child.id}: the tree puts ${before} before it`)
      }
    }
  }
}

// Without a childOrder the declared siblings stay unordered: no declared arrow, each starts from the opening.
const unordered = read(`${FIXTURE}/units-gk.view.json`)
delete (unordered.rootNodes[0].children[0] as Record<string, unknown>).childOrder
const independent = { ...subject, goals: subject.goals.map(goal => goal.id === G.G3 ? { ...goal, requires: [] } : goal) }
for (const landscapeId of [subject.landscapeId, PHYSICS]) {
  const { fixture } = map({ ...unordered, landscapeId }, 'de', { ...independent, landscapeId })
  assert.deepEqual(boardEdges(fixture, 'composition:units-gk:structure:mechanik', 'units-gk'), [
    'G0 -> T0', 'O1 -> unit:bewegung', 'O1 -> unit:kraft', 'unit:bewegung -> D', 'unit:bewegung -> G0', 'unit:kraft -> G0'],
    'independent declared siblings gain no order')
}

// An explicit childOrder pair between a declared unit and a stand-in (Werkstatt after Mechanik) stays on the map.
const standIn = read(`${FIXTURE}/units-gk.view.json`)
const fach = standIn.rootNodes[0] as Record<string, unknown>
fach.childOrder = { after: [{ unit: 'werkstatt', after: 'mechanik' }] }
;(fach.children as Record<string, unknown>[])[1].children = [{ kind: 'goalEntry', goalId: G.W }, { kind: 'goalEntry', goalId: G.P }]
{
  const { fixture } = map({ ...standIn, landscapeId: PHYSICS }, 'de', { ...subject, landscapeId: PHYSICS })
  assert.deepEqual(getLearningScopeRelations(fixture, fixture.rootId).filter(relation => relation.unitOrder === 'declared')
    .map(relation => `${relation.source} -> ${relation.target}`),
  ['composition:units-gk:structure:mechanik -> composition:units-gk:structure:werkstatt'], 'the declared pair to the stand-in is drawn')
}

// English labels come from labelEn.
const english = map(read(`${FIXTURE}/units-lk.view.json`), 'en').fixture
assert.equal(english.entries[focusId('units-lk', 'bewegung')].title, 'Motion')

// The map covers a subject whose view states complete coverage (checked), not one with a partial view.
const covered = (file: string) => {
  const { goalIndexAll } = map(read(`${FIXTURE}/${file}`))
  return learnerUnitMapSubjectIds([], goalIndexAll).includes(subject.landscapeId)
}
assert.equal(covered('units-lk.view.json'), true)
assert.equal(covered('units-gk.view.json'), false)
const falseStatement = { ...read(`${FIXTURE}/units-gk.view.json`), learningUnitCoverage: 'complete' }
assert.equal(learnerUnitMapSubjectIds([], map(falseStatement).goalIndexAll).includes(subject.landscapeId), false,
  'A complete statement with a target outside the units is not trusted')

console.log(`View learning units in the map passed: ${boards} declared boards draw their opening, order and Hasse diagram; `
  + 'the tree follows; English labels; the coverage statement is checked.')
