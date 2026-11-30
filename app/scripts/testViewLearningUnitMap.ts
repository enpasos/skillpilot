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
import { deriveBoardOrder } from '../src/utils/boardOrder'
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
  cases: Array<{ id: string; views: string[]; selections: string[]
    units: Array<{ id: string; label: string; labelEn: string; parentUnitId: string | null; order: number; after: string[]
      openingGoalId: string; ownGoalIds: string[] }> }>
}
const selectionValue: Record<string, ExtensionSelection> = { absent: undefined, basis: [], maximum: 'maximum' }

/** The learner map of one view, as the Cockpit builds it. */
function map(view: Record<string, unknown>, language: 'de' | 'en' = 'de') {
  const canonical: LandscapeEntry[] = prepareLandscapeEntries([structuredClone(subject)])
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

let boards = 0
for (const fixtureCase of expected.cases.filter(item => item.views.length === 1)) {
  for (const selection of fixtureCase.selections) {
    const source = read(`${FIXTURE}/${fixtureCase.views[0]}`) as Record<string, unknown> & { viewId: string }
    const view = selectCompositionViewExtensions(source, selectionValue[selection])
    const { fixture, goalIndexAll, visibleChildrenByParent } = map(view)
    const tree = buildSortedChildrenMap(new Map([...visibleChildrenByParent].map(([id, children]) => [id, [...children]])), goalIndexAll, 'learner', fixture)
    const label = `${fixtureCase.id} (${selection})`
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
      // Exactly the Hasse diagram of the board order (declared order, lifted demand, opening, closing rule).
      const relations = getLearningScopeRelations(fixture, id)
      const isUnit = (node: string) => fixture.entries[node].kind === 'unit'
      const order = deriveBoardOrder({ nodes: children.map(node => ({ id: node, unit: isUnit(node) })),
        after: relations.filter(relation => relation.unitOrder === 'declared').map(relation => ({ unit: relation.target, after: relation.source })),
        demand: relations.filter(relation => relation.kind === 'requirement' || relation.kind === 'summary'),
        openingId: unit.openingGoalId })
      assert.deepEqual(order.cycles, [])
      const drawn = new Set(relations.filter(relation => !relation.backward).map(relation => `${relation.source} ${relation.target}`))
      // A deck has no place in the order by rule alone (no rule draws an arrow to it), only through its demand.
      const hasse = new Set(order.hasse.filter(edge => fixture.entries[edge.target].kind !== 'memory' || edge.kinds.includes('demand'))
        .map(edge => `${edge.source} ${edge.target}`))
      assert.deepEqual([...drawn].sort(), [...hasse].sort(), `${label}/${unit.id}: the board draws exactly its Hasse diagram`)
      boards++
      // The goal tree follows the board: the opening first, a declared child unit after the units it comes after.
      const sorted = tree.get(id) ?? []
      assert.equal(sorted[0], unit.openingGoalId, `${label}/${unit.id}: the tree starts at the opening`)
      for (const child of childUnits) for (const before of child.after) {
        assert(sorted.indexOf(focusId(source.viewId, before)) < sorted.indexOf(focusId(source.viewId, child.id)),
          `${label}/${child.id}: the tree puts ${before} before it`)
      }
    }
    // Ordered siblings: kraft comes after bewegung on the board of mechanik, as declared.
    const mechanik = focusId(source.viewId, 'mechanik')
    const declared = getLearningScopeRelations(fixture, mechanik).filter(relation => relation.unitOrder === 'declared')
      .map(relation => `${relation.source} -> ${relation.target}`)
    assert.deepEqual(declared, selection === 'basis' ? [] : [`${focusId(source.viewId, 'bewegung')} -> ${focusId(source.viewId, 'kraft')}`])
  }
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
