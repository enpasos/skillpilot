// SPDX-License-Identifier: Apache-2.0
// The learner map and goal tree read the learning units of view sections (rule of 3 December 2026: every section that
// holds a regular target is a unit, in every view format) through the projection of the unit validator: each section
// keeps its map entry (its focus ID), carries no stand-in mark, starts at its own opening where it has one and draws
// exactly the Hasse diagram of its board, as a course unit does; a board whose order has a cycle keeps the tree's order.
// An undeclared section that would merely wrap one atomic goal stays a unit in the model, but the map presents that goal
// directly in its place (Product Owner, 21 November 2026), as before the rule. Asserts the shared fixture.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getLearningScopeRelations } from '../src/components/learningUnitMap/scopeRelations'
import { prepareLandscapeEntries, type LandscapeEntry } from '../src/hooks/useLandscapes'
import type { SkillLandscape } from '../src/landscapeTypes'
import { selectCompositionViewExtensions, type ExtensionSelection } from '../src/utils/authoring/compositionViewLearningUnits'
import { applyCompositionViewProjection } from '../src/utils/compositionViewRuntime'
import { deriveLearnerUnitMapPreview, learnerMapSubjectFilter, learnerUnitMapSubjectIds } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildLearnerUnitMapProjection, filterLearnerUnitMapToSubjects, type LearnerUnitMapFixture } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildLearnerNavigationProjection, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { buildSortedChildrenMap } from '../src/utils/learnerNavigation/treeSiblingOrder'
import { applyTaskUnitPlacement } from '../src/utils/taskUnitPlacement'
import type { UiGoal } from '../src/goalTypes'
import { UnitGraph } from './lib/learningUnitContracts'
import { checkViewLearningUnits } from './lib/viewLearningUnits'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const FIXTURE = 'contracts/composition-view/v1.4/examples/units'
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
const subject = read(`${FIXTURE}/subject.json`) as SkillLandscape
const expected = read(`${FIXTURE}/expected-units.json`) as {
  goals: Record<string, string>
  cases: Array<{ id: string; subject?: string; views: string[]; selections: string[]
    units: Array<{ id: string; label: string; labelEn: string | null; declared: boolean; parentUnitId: string | null; order: number; after: string[]
      openingGoalId: string | null; ownGoalIds: string[]; boardOrder: 'built' | 'cycle'; boardEdges: string[][] }> }>
}
const G = expected.goals
const PHYSICS = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'

// With only Physics selected, a Mathematics filter by itself would show Physics
// headings over the mathematical prerequisites placed in those units.
{
  const subjects = [PHYSICS, 'math']
  const source = (landscapeId: string, seedAtomicGoalIds: string[]) => ({ meta: { landscapeId, personalCurriculumProjection: {
    revision: 'atomic-prerequisite-learning-v1' as const, rootLandscapeId: 'root', scopeRevision: '1',
    seedAtomicGoalIds, targetGoalIds: [landscapeId + '-goal'], requiredByPaths: {},
  } } })
  const physics = source(PHYSICS, [PHYSICS + '-goal'])
  const alone = [physics, source('math', [])]
  assert.deepEqual(learnerMapSubjectFilter(subjects, [], alone),
    { shown: subjects, preparation: new Set(['math']), locked: PHYSICS })
  assert.deepEqual(learnerMapSubjectFilter(subjects, ['math'], alone).shown, [PHYSICS])
  assert.deepEqual(learnerMapSubjectFilter(subjects, [PHYSICS], alone).shown, subjects, 'stale filter after course change')
  for (const sources of [undefined, [physics, source('math', ['math-goal'])]]) {
    assert.deepEqual(learnerMapSubjectFilter(subjects, [PHYSICS], sources),
      { shown: ['math'], preparation: new Set(), locked: 'math' })
  }
}

const selectionValue: Record<string, ExtensionSelection> = { absent: undefined, basis: [], maximum: 'maximum' }

/** The learner map of one view, as the Cockpit builds it. */
function map(view: Record<string, unknown>, language: 'de' | 'en' = 'de', source: SkillLandscape = subject) {
  const canonical: LandscapeEntry[] = prepareLandscapeEntries([structuredClone(source)])
  const canonicalGoalIndexAll = new Map(canonical.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  // The Cockpit's learner tree: after the rule that a task belongs to the unit of what it examines (3 December 2026).
  const projected = applyTaskUnitPlacement(normalizeLearnerProjectedEntries(applyCompositionViewProjection(canonical, view)),
    { canonicalGoals: canonical.flatMap(entry => entry.goals) })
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

/** The unit's single goal, where the map presents it directly instead of the unit: an undeclared section that has no
 * child unit and owns exactly one atomic goal (the fixture places no preparation). */
type ExpectedUnit = (typeof expected.cases)[number]['units'][number]
const presentedGoal = (unit: ExpectedUnit, all: readonly ExpectedUnit[]) => !unit.declared && unit.ownGoalIds.length === 1
  && !all.some(child => child.parentUnitId === unit.id) ? unit.ownGoalIds[0] : undefined

/** The arrows the map draws on a board, named by the fixture's keys ("unit:<id>" or a goal key; a goal presented
 * directly in place of its section by that section's key); an arrow against the order (backward) only on request. */
function boardEdges(fixture: LearnerUnitMapFixture, boardId: string, viewId: string, withBackward = false,
  sectionOfGoal: ReadonlyMap<string, string> = new Map()): string[] {
  const name = (id: string) => id.startsWith(`composition:${viewId}:structure:`) ? `unit:${id.slice(`composition:${viewId}:structure:`.length)}`
    : sectionOfGoal.has(id) ? `unit:${sectionOfGoal.get(id)}`
    : Object.entries(G).find(([, goalId]) => goalId === id)?.[0] ?? id
  return getLearningScopeRelations(fixture, boardId).filter(relation => withBackward || !relation.backward)
    .map(relation => `${name(relation.source)} -> ${name(relation.target)}`).sort()
}

let boards = 0, cycleBoards = 0, directGoals = 0
// The fixture's own subject, and the same subject under the Physics landscape ID (a preview subject with shared stage
// identities: the root node sek1 of the format 1.2 view would join the stage Sekundarstufe I there, see below).
for (const landscapeId of [subject.landscapeId, PHYSICS])
// A case with its own catalog (the unwrapped root) is a case of the unit projection, not of this subject's map.
for (const fixtureCase of expected.cases.filter(item => item.views.length === 1 && !item.subject && !(landscapeId === PHYSICS && item.id.startsWith('sek1')))) {
  for (const selection of fixtureCase.selections) {
    const authored = read(`${FIXTURE}/${fixtureCase.views[0]}`) as Record<string, unknown> & { viewId: string }
    const source = { ...authored, landscapeId }
    const view = selectCompositionViewExtensions(source, selectionValue[selection])
    const { fixture, goalIndexAll, visibleChildrenByParent } = map(view, 'de', { ...subject, landscapeId })
    const tree = buildSortedChildrenMap(new Map([...visibleChildrenByParent].map(([id, children]) => [id, [...children]])), goalIndexAll, 'learner', fixture)
    const label = `${fixtureCase.id} (${selection}, ${landscapeId === PHYSICS ? 'Physics ID' : 'own ID'})`
    assert.deepEqual(fixture.findings, [], `${label}: map findings`)
    // Exactly the sections that hold a regular target are units, declared or not; one that would merely wrap a single
    // goal shows that goal in its place.
    const direct = new Map(fixtureCase.units.flatMap(unit => {
      const goalId = presentedGoal(unit, fixtureCase.units)
      return goalId ? [[unit.id, goalId] as const] : []
    }))
    const sectionOfGoal = new Map([...direct].map(([unitId, goalId]) => [goalId, unitId]))
    const shown = (unitId: string) => direct.get(unitId) ?? focusId(source.viewId, unitId)
    assert.deepEqual(units(fixture).map(entry => entry.id).sort(),
      fixtureCase.units.filter(unit => !direct.has(unit.id)).map(unit => focusId(source.viewId, unit.id)).sort(), `${label}: the map's units are the sections`)
    for (const [unitId, goalId] of direct) {
      const id = focusId(source.viewId, unitId)
      const unit = fixtureCase.units.find(item => item.id === unitId)!
      assert.equal(fixture.entries[id], undefined, `${label}/${unitId}: no box around its single goal`)
      assert.equal(fixture.entries[goalId].sourceSections?.[0]?.id, id, `${label}/${unitId}: the goal names its section`)
      assert.equal(fixture.entryPaths![id].at(-1), goalId, `${label}/${unitId}: the section's ID leads to its goal`)
      assert.equal(fixture.entryPaths![goalId].at(-2), unit.parentUnitId ? focusId(source.viewId, unit.parentUnitId) : fixture.rootId,
        `${label}/${unitId}: the goal stands on the board of the section's parent`)
      assert.equal(fixture.unitOpeningIds?.[id], undefined, `${label}/${unitId}: no opening of a removed box`)
      directGoals++
    }
    for (const unit of fixtureCase.units.filter(item => !direct.has(item.id))) {
      const id = focusId(source.viewId, unit.id)
      const entry = fixture.entries[id]
      const built = unit.boardOrder === 'built'
      const opening = unit.openingGoalId ?? undefined
      assert.equal(entry.presentationGroup, undefined, `${label}/${unit.id}: no stand-in mark`)
      assert.equal(entry.title, unit.label)
      // A unit without opening is a valid unit; a board with a cycle keeps the tree's order but its opening still leads the entry.
      assert.equal(entry.orientationGoalId, built ? opening : undefined, `${label}/${unit.id}: its own opening`)
      assert.equal(fixture.unitOpeningIds?.[id], opening)
      assert.equal(entry.boardOrder, built ? true : undefined, `${label}/${unit.id}: the board draws its modelled order`)
      const parent = fixture.entryPaths![id].at(-2)
      assert.equal(parent, unit.parentUnitId ? focusId(source.viewId, unit.parentUnitId) : fixture.rootId, `${label}/${unit.id}: parent unit`)
      // The board: the opening, the child units in their order, then the unit's other own goals (here no preparation is placed).
      const childUnits = fixtureCase.units.filter(child => child.parentUnitId === unit.id).sort((left, right) => left.order - right.order)
      const children = entry.children!
      if (built) {
        const lead = opening !== undefined ? [opening] : []
        assert.deepEqual(children.slice(0, lead.length + childUnits.length), [...lead, ...childUnits.map(child => shown(child.id))],
          `${label}/${unit.id}: the board starts at its opening, then its child units`)
      }
      assert.deepEqual(children.filter(child => fixture.entries[child].kind !== 'unit' && !sectionOfGoal.has(child)).sort(), unit.ownGoalIds,
        `${label}/${unit.id}: the board's goals are the unit's own goals`)
      // Exactly the arrows of the board's Hasse diagram, as written down by hand in the fixture (not derived from the map);
      // on a board with a cycle every arrow of today's map, the one against the tree order included.
      assert.deepEqual(boardEdges(fixture, id, source.viewId, !built, sectionOfGoal), [...unit.boardEdges].map(([from, to]) => `${from} -> ${to}`).sort(),
        `${label}/${unit.id}: the board draws exactly its Hasse diagram`)
      if (built) boards++
      else cycleBoards++
      // The goal tree follows the board: the opening first, a child unit after the units it comes after.
      const sorted = tree.get(id) ?? []
      if (built && opening !== undefined) assert.equal(sorted[0], opening, `${label}/${unit.id}: the tree starts at the opening`)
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

// An explicit childOrder pair between a declared unit and an undeclared section unit (Werkstatt after Mechanik) is drawn
// on the board of their parent, the root section Fach.
const standIn = read(`${FIXTURE}/units-gk.view.json`)
const fach = standIn.rootNodes[0] as Record<string, unknown>
fach.childOrder = { after: [{ unit: 'werkstatt', after: 'mechanik' }] }
;(fach.children as Record<string, unknown>[])[1].children = [{ kind: 'goalEntry', goalId: G.W }, { kind: 'goalEntry', goalId: G.P }]
{
  const { fixture } = map({ ...standIn, landscapeId: PHYSICS }, 'de', { ...subject, landscapeId: PHYSICS })
  assert.deepEqual(getLearningScopeRelations(fixture, focusId('units-gk', 'fach')).filter(relation => relation.unitOrder === 'declared')
    .map(relation => `${relation.source} -> ${relation.target}`),
  ['composition:units-gk:structure:mechanik -> composition:units-gk:structure:werkstatt'], 'the declared pair to the undeclared unit is drawn')
}

// English labels come from labelEn.
const english = map(read(`${FIXTURE}/units-lk.view.json`), 'en').fixture
assert.equal(english.entries[focusId('units-lk', 'bewegung')].title, 'Motion')

// M1: coverage is a derived fact. The map covers a subject whose view places every delivered target in exactly one unit,
// whatever the view states: the Leistungskurs states it, the Grundkurs states "partial" from the earlier model.
const covered = (file: string) => {
  const { goalIndexAll } = map(read(`${FIXTURE}/${file}`))
  return learnerUnitMapSubjectIds([], goalIndexAll).includes(subject.landscapeId)
}
assert.equal(covered('units-lk.view.json'), true)
assert.equal(covered('units-gk.view.json'), true, 'a derived complete coverage qualifies although the view states partial')
// Every section is a unit: the Grundkurs view's complete statement holds; one with a target outside every section does not.
const trueStatement = { ...read(`${FIXTURE}/units-gk.view.json`), learningUnitCoverage: 'complete' }
assert.equal(learnerUnitMapSubjectIds([], map(trueStatement).goalIndexAll).includes(subject.landscapeId), true,
  'A complete statement over sections that are all units holds')
const falseStatement = structuredClone(trueStatement)
const werkstatt = falseStatement.rootNodes[0].children.find((child: { id?: string }) => child.id === 'werkstatt')
falseStatement.rootNodes[0].children = falseStatement.rootNodes[0].children.filter((child: unknown) => child !== werkstatt)
falseStatement.rootNodes.push(...werkstatt.children)
assert.equal(learnerUnitMapSubjectIds([], map(falseStatement).goalIndexAll).includes(subject.landscapeId), false,
  'A complete statement with a target outside every section is not trusted')
// A view of format 1.2 declares nothing and states nothing: its derived coverage is complete, so the subject qualifies
// like a course that states it; with a target outside every section it does not, and the learner keeps the tree only.
assert.equal(covered('units-sek1.view.json'), true, 'M1: a format 1.2 view with complete derived coverage qualifies for the map')
{
  const partial = read(`${FIXTURE}/units-sek1.view.json`)
  partial.rootNodes.push({ kind: 'goalEntry', goalId: G.W })
  assert.equal(learnerUnitMapSubjectIds([], map(partial).goalIndexAll).includes(subject.landscapeId), false,
    'M1: a view with a target outside every section does not qualify')
}

// M2: an authored order against the actual demand between two children (Rechnen after Messen, while a goal of Messen needs
// one of Rechnen) is a cycle of the board for the unit validator (LU-E2) and for the map: the board keeps the tree's order.
{
  const contradicted = read(`${FIXTURE}/units-sek1.view.json`)
  contradicted.rootNodes[0].childOrder = { after: [{ unit: 'rechnen', after: 'messen' }] }
  const validator = checkViewLearningUnits([contradicted], new Map([[subject.landscapeId, subject]]), new UnitGraph([subject as never]))
  assert.deepEqual(validator.unitFindings.filter(finding => finding.code === 'LU-E2' || finding.code === 'LU-E3').map(finding => `${finding.code} ${finding.unitId}`).sort(),
    ['LU-E2 sek1', 'LU-E3 messen'])
  const { fixture } = map(contradicted)
  assert.equal(fixture.entries[focusId('units-sek1', 'sek1')].boardOrder, undefined, 'M2: the map agrees with the validator: the board has a cycle')
}

// M3 and M4, the review's synthetic trees: sections of a fixture view under a Physics root, no catalog behind them.
{
  const MATHEMATICS = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
  const atom = (id: string, contains: string[] = [], landscapeId = PHYSICS, requires: string[] = []) => ({ id, title: id, description: id,
    phase: 'GLOBAL', themenfeld: '', area: '', level: 0, core: true, weight: 1, tags: [] as string[], leitideen: [], kompetenzen: [], sourceRef: '',
    requires, contains, examples: [], effectiveRequires: requires, inheritedRequires: [], type: contains.length ? 'cluster' : 'atomic',
    nodeKind: 'tutor', landscapeId }) as unknown as UiGoal
  const section = (id: string, children: string[]) => ({ ...atom(id, children), tags: ['synthetic:program-unit'],
    extendedData: { syntheticStructureKind: 'compositionView', compositionViewId: 'fixture', compositionNodeId: id } }) as UiGoal
  const project = (items: UiGoal[]) => {
    const goals = new Map(items.map(item => [item.id, item]))
    const visibleChildrenByParent = new Map(items.map(item => [item.id, [...item.contains]]))
    const input = { rootGoals: [items[0]], goalIndexAll: goals, canonicalGoalIndexAll: goals, visibleChildrenByParent,
      visibleGoalIds: new Set(goals.keys()), language: 'de' as const }
    const preview = deriveLearnerUnitMapPreview(input)
    const fixture = buildLearnerUnitMapProjection({ ...input, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
    return { fixture, tree: buildSortedChildrenMap(visibleChildrenByParent, goals, 'learner', fixture, []) }
  }
  // M4: three independent sections keep their authored order Zulu, Alpha, Gamma in the tree; the board draws no arrow between them.
  const independents = project([atom('Root', ['E']), section('E', ['Zulu', 'Alpha', 'Gamma']), section('Zulu', ['Zulu Goal']),
    section('Alpha', ['a', 'b']), section('Gamma', ['c', 'd']), ...['Zulu Goal', 'a', 'b', 'c', 'd'].map(id => atom(id))])
  assert.deepEqual(independents.tree.get('E'), ['Zulu', 'Alpha', 'Gamma'], 'M4: independent siblings keep the authored order')
  assert.deepEqual(independents.fixture.scopeRelations?.E ?? [], [], 'M4: no arrow between independent siblings')
  // M3: after another subject is filtered out, an undeclared section left with one goal shows that goal directly.
  const filtered = project([atom('Root', ['E', 'Prep']), section('E', ['one']), atom('one', [], PHYSICS, ['other']),
    { ...atom('Prep', ['other']), personalCurriculumProjection: { revision: 'atomic-prerequisite-learning-v1', role: 'structure', presentationOnly: true } } as UiGoal,
    atom('other', [], MATHEMATICS)])
  assert.deepEqual(filtered.fixture.entries.E?.children, ['one', 'other'])
  const physicsOnly = filterLearnerUnitMapToSubjects(filtered.fixture, new Set([PHYSICS]))
  assert.deepEqual([physicsOnly.entries[physicsOnly.rootId].children, physicsOnly.entries.E, physicsOnly.entryPaths?.E],
    [['one'], undefined, [physicsOnly.rootId, 'one']], 'M3: no box around the single goal left by the subject filter')
}

// Under the Physics landscape ID the root node sek1 of the format 1.2 view joins the provisional stage Sekundarstufe I,
// which takes precedence over the section's own unit (the stage table is removable after this package).
{
  const sek1 = read(`${FIXTURE}/units-sek1.view.json`)
  const { fixture } = map({ ...sek1, landscapeId: PHYSICS }, 'de', { ...subject, landscapeId: PHYSICS })
  const stage = fixture.entries[fixture.unitEntryIds.sek1]
  assert.equal(stage.title, 'Sekundarstufe I')
  assert.equal(stage.boardOrder, undefined, 'a stage identity keeps the tree order')
  assert.deepEqual(stage.children!.filter(child => fixture.entries[child].kind === 'unit').sort(),
    [focusId('units-sek1', 'messen')], 'its sections are units on the stage board')
  assert(stage.children!.includes(G.G2) && fixture.entries[G.G2].sourceSections?.[0]?.id === focusId('units-sek1', 'rechnen'),
    'the undeclared section Rechnen with its single goal shows that goal on the stage board')
}

console.log(`View learning units in the map passed: ${boards} boards draw their opening, order and Hasse diagram, `
  + `${cycleBoards} boards with a cycle keep the tree's order, ${directGoals} single goals of undeclared sections shown directly; `
  + 'the tree follows; English labels; the coverage statement is checked.')
