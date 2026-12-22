import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { UiGoal } from '../src/goalTypes'
import { buildLearnerUnitMapProjection, filterLearnerUnitMapToSubjects, orderDecksByCardOrigins, type LearnerMapUnitIdentity,
  type LearnerUnitMapFixture, type LearnerUnitMapProjectionInput } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { cardOriginGoalIds, type MemoryCardOriginFields } from '../src/utils/memoryCardOrigins'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { deriveLearnerUnitMapPreview, learnerUnitMapSubjectIds, MATHEMATICS_LANDSCAPE_ID,
  PHYSICS_LANDSCAPE_ID } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildSortedChildrenMap } from '../src/utils/learnerNavigation/treeSiblingOrder'
import { buildTreeCompletionProgressMap } from '../src/utils/treeCompletionProgress'
import { buildUnitFlashcardActions, mapDeckGoalIds, unitStudyScopeGoalId } from '../src/components/learningUnitMap/unitLearningMaterialActions'
import { computeLearningScopeLayout } from '../src/components/learningUnitMap/learningScopeLayoutCore'
import Elk from 'elkjs/lib/elk.bundled.js'
import { isFlashcardDeckGoal } from '../src/utils/srsTags'
import { getOutsideConnections } from '../src/components/learningUnitMap/outsideConnections'
import { defaultMapScopePath } from '../src/components/learningUnitMap/mapEntryPath'
import { getLearningScopeRelations } from '../src/components/learningUnitMap/scopeRelations'
import { deriveBoardOrder } from '../src/utils/boardOrder'
import { withCatalogLearningUnits } from '../src/utils/catalogLearningUnits'
import { convertCourseUnitsToClusters } from './lib/courseUnitsOnClusters'

// Small hand-made learner trees: every cluster is a tree node, every leaf an atomic goal.
const subjectA = 'subject-a'
const subjectB = 'subject-b'
const goal = (id: string, contains: string[] = [], requires: string[] = [], landscapeId = subjectA): UiGoal => ({
  id, title: id, description: `Die lernende Person kann ${id}.`, phase: 'GLOBAL', themenfeld: '', area: '', level: 0, core: true,
  weight: 1, tags: [], leitideen: [], kompetenzen: [], sourceRef: '', requires, contains, examples: [],
  effectiveRequires: [...requires], inheritedRequires: [], type: contains.length ? 'cluster' : 'atomic', nodeKind: 'tutor', landscapeId,
})
const preparationCluster = (id: string, contains: string[]): UiGoal => ({ ...goal(id, contains),
  personalCurriculumProjection: { revision: 'atomic-prerequisite-learning-v1', role: 'structure', presentationOnly: true } })
const tree = (goals: UiGoal[], rootIds: string[]) => {
  const goalIndexAll = new Map(goals.map(item => [item.id, item]))
  const visibleChildrenByParent = buildDirectChildrenMap(goalIndexAll)
  const visibleGoalIds = new Set<string>()
  const visit = (id: string) => { if (visibleGoalIds.has(id)) return; visibleGoalIds.add(id); (visibleChildrenByParent.get(id) ?? []).forEach(visit) }
  rootIds.forEach(visit)
  return { rootGoals: rootIds.map(id => goalIndexAll.get(id)!), goalIndexAll, canonicalGoalIndexAll: goalIndexAll, visibleGoalIds, visibleChildrenByParent }
}

// The actual UI may select one overview root above its subject roots. Existing
// subject sections remain units, and foreign preparation keeps its identity.
{
  const preparationIds = ['chem-orientation', 'chem-safety', 'chem-lab', 'chem-substances',
    'chem-observed-states', 'chem-particles', 'chem-diffusion']
  const chemistryId = 'foreign-chemistry'
  const foreign = preparationIds.map((id, index) => goal(id, [], index ? [preparationIds[index - 1]] : [], chemistryId))
  const section: UiGoal = { ...goal('physics-section', [...preparationIds, 'membrane-model'], [], PHYSICS_LANDSCAPE_ID),
    tags: ['synthetic:program-unit'], extendedData: { syntheticStructureKind: 'compositionView',
      compositionViewId: 'authored-physics', compositionNodeId: 'physics-sekii-gk' } }
  const foreignSection: UiGoal = { ...goal('foreign-section', ['foreign-extra'], [], chemistryId),
    tags: ['synthetic:program-unit'], extendedData: { syntheticStructureKind: 'compositionView',
      compositionViewId: 'not-selected-chemistry', compositionNodeId: 'chemistry-year' } }
  const input = tree([goal('overview', ['physics-root', 'foreign-section'], [], 'overview-landscape'),
    { ...goal('physics-root', [section.id], [], PHYSICS_LANDSCAPE_ID),
      tags: ['root', 'synthetic:program-unit'], extendedData: { syntheticStructureKind: 'compositionView',
        compositionViewId: 'authored-physics', compositionNodeId: 'physics-root' } }, section, foreignSection,
    ...foreign, goal('membrane-model', [], [preparationIds.at(-1)!], PHYSICS_LANDSCAPE_ID),
    goal('foreign-extra', [], [], chemistryId)], ['overview'])
  const before = JSON.stringify([...input.goalIndexAll])
  const preview = deriveLearnerUnitMapPreview(input)
  // Since 3 December 2026 every view section that holds a regular target is a unit, in every subject: the root
  // section of the Physics view (it holds the membrane model) and the Chemistry section are units, the stage below.
  assert.equal(preview.maxStep, 2, 'A transparent overview must not conceal the existing subject unit.')
  assert(preview.units.has(section.id))
  assert.equal(preview.units.get('physics-root')?.boardOrder, true, 'The root section of the view is a unit by the rule.')
  assert.equal(preview.units.get(foreignSection.id)?.boardOrder, true, 'A section of another subject is a unit by the rule, without a stage identity.')
  assert.equal(preview.units.get(section.id)?.key, 'sek2', 'The stage identity of a preview subject takes precedence.')
  const fixture = buildLearnerUnitMapProjection({ ...input, units: preview.units, after: preview.after })
  for (const id of preparationIds) assert(fixture.entryPaths![id].includes(fixture.unitEntryIds.sek2))
  assert.equal(Object.keys(fixture.entries).filter(id => preparationIds.includes(id)).length, 7)
  assert.equal(JSON.stringify([...input.goalIndexAll]), before, 'Overview traversal cannot change the canonical learning basis.')
  assert(Object.values(fixture.entries).every(entry => entry.courseLevel === undefined && entry.question === undefined),
    'a unit of a Gymnasium view stays a unit, without a course level or a big question')
}
const unitsOf = (entries: Record<string, string>) => new Map<string, LearnerMapUnitIdentity>(Object.entries(entries).map(([node, key]) => [node, { key }]))
const project = (input: Omit<LearnerUnitMapProjectionInput, 'units'> & { units?: LearnerUnitMapProjectionInput['units'] }) =>
  buildLearnerUnitMapProjection({ units: new Map(), ...input })
const children = (fixture: LearnerUnitMapFixture, id: string) => fixture.entries[id].children
const rootChildren = (fixture: LearnerUnitMapFixture) => children(fixture, fixture.rootId)
const relations = (fixture: LearnerUnitMapFixture, scopeId: string) => fixture.scopeRelations?.[scopeId] ?? []
const findRelation = (fixture: LearnerUnitMapFixture, scopeId: string, source: string, target: string) =>
  relations(fixture, scopeId).find(relation => relation.source === source && relation.target === target)
/** Arrows exist only between the children of one unit (or of the root). */
const assertArrowsAmongChildren = (fixture: LearnerUnitMapFixture, label: string) => {
  for (const [scopeId, list] of Object.entries(fixture.scopeRelations ?? {})) for (const relation of list) {
    assert(fixture.entries[scopeId]?.children?.includes(relation.source) && fixture.entries[scopeId].children!.includes(relation.target),
      `${label}: relation ${relation.source} -> ${relation.target} lies on board ${scopeId} without both ends being its children`)
  }
}
/** Only units and atomic goals remain, and each unit contains exactly its children. */
const assertOnlyUnitsAndGoals = (fixture: LearnerUnitMapFixture, label: string) => {
  for (const entry of Object.values(fixture.entries)) {
    if (entry.id === fixture.rootId) continue
    assert(entry.kind === 'unit' ? entry.children!.length > 0 : !entry.children?.length, `${label}: ${entry.id} is neither a unit nor a goal`)
  }
}

// Sibling units of unequal depth, and a non-unit cluster between a unit and its sub-unit.
const depth = tree([
  goal('subject', ['U', 'W']), goal('U', ['C', 'u1']), goal('C', ['V', 'c1']), goal('V', ['v1', 'v2']), goal('W', ['w1']),
  goal('u1'), goal('c1'), goal('v1'), goal('v2'), goal('w1'),
], ['subject'])
const depthMap = project({ ...depth, units: unitsOf({ U: 'u', V: 'v', W: 'w' }) })
assertOnlyUnitsAndGoals(depthMap, 'unequal depth')
assert.deepEqual(rootChildren(depthMap), ['U', 'W'], 'the subject root is no node; its units are children of the root')
assert.deepEqual(children(depthMap, 'U'), ['V', 'c1', 'u1'], 'a removed cluster hands its sub-unit and goals to the nearest unit')
assert.deepEqual(children(depthMap, 'V'), ['v1', 'v2'])
assert.deepEqual(children(depthMap, 'W'), ['w1'], 'a sibling unit may contain goals only')
assert.equal(depthMap.entries.C, undefined, 'the cluster between a unit and its sub-unit is removed')
assert.equal(depthMap.entries.subject, undefined)
assert.deepEqual(depthMap.entryPaths?.C, [depthMap.rootId, 'U', 'C'], 'a removed cluster still leads to the board holding its content')
assert.deepEqual(depthMap.entryPaths?.v1, [depthMap.rootId, 'U', 'V', 'v1'])
assert.equal(depthMap.entries.U.kind, 'unit')
assert.equal(depthMap.entries.U.unitType, 'unit', 'a unit from the tree is named a plain unit')
assert.deepEqual(depthMap.findings, [])

// One subject can leave a single actionable goal inside an otherwise useful view group.
const scoped = tree([goal('parent', ['group']), goal('group', ['left', 'subtree']), goal('subtree', ['right']),
  goal('left', [], [], subjectB), goal('right', [], ['left'])], ['parent'])
const unfiltered = project({ ...scoped, units: new Map([['group', { key: 'group', presentationGroup: true }]]) })
const filtered = filterLearnerUnitMapToSubjects(unfiltered, new Set([subjectA]))
assert.deepEqual(children(unfiltered, 'group'), ['left', 'right'])
assert.deepEqual(rootChildren(filtered), ['right'])
assert.deepEqual(filtered.entryPaths?.group, [filtered.rootId, 'right'])
assert.deepEqual(filtered.entryPaths?.subtree, [filtered.rootId, 'right'], 'a canonical subtree alias reveals the promoted goal')
assert.deepEqual(filtered.scopeContext?.[filtered.rootId]?.right.map(value => value.sourceGoalIds), [['left']])
assert.equal(filtered.entries.right.kind, 'goal')
assert.deepEqual(filterLearnerUnitMapToSubjects(filtered, new Set([subjectA])), filtered)

// With an empty units map, every atomic goal is a child of the root.
const flat = project(depth)
assert.deepEqual(rootChildren(flat), ['v1', 'v2', 'c1', 'u1', 'w1'], 'an empty units map yields all atomic goals at the root, in tree order')
assert.equal(Object.values(flat.entries).filter(entry => entry.kind === 'unit').length, 0)
assertOnlyUnitsAndGoals(flat, 'empty units map')

// Two tree nodes with one key under two subject roots merge into one map node.
const merged = tree([
  goal('subject-1', ['X1', 'free']), goal('X1', ['x1']), goal('x1', [], ['x2']), goal('free'),
  goal('subject-2', ['X2', 'Y2'], [], subjectB), goal('X2', ['x2'], [], subjectB), goal('x2', [], [], subjectB),
  goal('Y2', ['y2'], [], subjectB), goal('y2', [], [], subjectB),
], ['subject-1', 'subject-2'])
const mergedMap = project({ ...merged, units: new Map([['X1', { key: 'stage', label: 'Stufe' }], ['X2', { key: 'stage', label: 'Stufe' }], ['Y2', { key: 'y' }]]) })
const stage = mergedMap.unitEntryIds.stage
assert.equal(stage, '__unit__:stage', 'a key with several tree nodes becomes one synthetic map node')
assert.deepEqual(rootChildren(mergedMap), [stage, 'free', 'Y2'], 'the merged unit appears once at the root')
assert.deepEqual(children(mergedMap, stage), ['x1', 'x2'], 'the merged unit holds the union of both tree nodes')
assert.equal(mergedMap.entries[stage].title, 'Stufe')
assert.deepEqual(mergedMap.entries[stage].subjects, [subjectA, subjectB], 'subjects come from the goals, not from titles')
assert.deepEqual(mergedMap.subjectIds, [subjectA, subjectB])
assert.deepEqual(mergedMap.entryPaths?.X2, [mergedMap.rootId, stage, 'X2'], 'each merged tree node leads to the merged board')
assert.equal(findRelation(mergedMap, stage, 'x2', 'x1')?.kind, 'requirement', 'goal demand inside the merged unit stays a direct arrow')

// The subject filter keeps units that still contain goals; hidden demand becomes outside context.
const onlyA = filterLearnerUnitMapToSubjects(mergedMap, new Set([subjectA]))
assert.deepEqual(rootChildren(onlyA), [stage, 'free'], 'a unit holding only goals of a hidden subject disappears')
assert.deepEqual(children(onlyA, stage), ['x1'])
assert.equal(onlyA.entries.x2, undefined)
assert.equal(relations(onlyA, stage).length, 0, 'no arrow leads to a hidden goal')
assert.deepEqual(onlyA.scopeContext?.[stage]?.x1?.map(requirement => requirement.sourceGoalIds), [['x2']],
  'demand on a hidden goal stays visible as outside context')
assert.deepEqual(onlyA.subjectIds, [subjectA])
assert.deepEqual(onlyA.entries[stage].subjects, [subjectA])
assert.deepEqual(children(mergedMap, stage), ['x1', 'x2'], 'filtering leaves the unfiltered fixture untouched')
assert.equal(findRelation(mergedMap, stage, 'x2', 'x1')?.provenance.length, 1)
const onlyB = filterLearnerUnitMapToSubjects(mergedMap, new Set([subjectB]))
assert.deepEqual(rootChildren(onlyB), [stage, 'Y2'])
assert.deepEqual(children(onlyB, stage), ['x2'])

// A shared stage can reference a deck from another stage. Keep all topical actions
// and the full deck, and keep the overview shortcut if any card needs it.
for (const language of ['de', 'en'] as const) for (const [overview, home] of [['sek1', 'sek2'], ['sek2', 'sek1']]) {
  const input = tree([
    goal('one', ['overview', 'home']), goal('overview', ['topic', 'other', 'direct']),
    goal('topic', ['subtopic']), goal('subtopic', ['mass']), goal('mass'),
    goal('other', ['force']), goal('force'), goal('direct'),
    goal('home', ['deck']), { ...goal('deck'), nodeKind: 'memory', extendedData: { vocabularySource: '/data/cards.json' } },
    goal('two', ['shared'], [], subjectB), goal('shared', ['extra'], [], subjectB), goal('extra', [], [], subjectB),
  ], ['one', 'two'])
  const map = project({ ...input, units: unitsOf({
    overview, shared: overview, topic: 'topic', subtopic: 'subtopic', other: 'other', home,
  }) })
  for (const fixture of [map, filterLearnerUnitMapToSubjects(map, new Set([subjectA]))]) {
    const actions = (...ids: string[]) => buildUnitFlashcardActions('deck', fixture, input.goalIndexAll,
      input.visibleGoalIds, ids.map(id => ({ originGoalIds: [id] })), language)
    const topics = actions('mass', 'force')
    assert(!topics.has(fixture.unitEntryIds[overview]))
    assert.deepEqual(topics.get('topic')?.goalIds, ['mass'])
    assert.deepEqual(topics.get('subtopic')?.goalIds, ['mass'])
    assert.deepEqual(topics.get('other')?.goalIds, ['force'])
    assert.equal(topics.get('home')?.title, language === 'de' ? 'Gesamten Lernkartenstapel üben' : 'Practice the full deck')
    assert(actions('mass', 'force', 'direct').get(fixture.unitEntryIds[overview])?.goalIds?.includes('direct'))
  }
}

// Declared sibling calendars survive a subject filter through hidden units.
// Derived/backward demand and another board never supply calendar bridges.
{
  const calendarTree = tree([
    goal('subjects', ['LEFT', 'RIGHT']), goal('LEFT', ['S', 'H1', 'H2', 'M', 'T', 'H3', 'U']),
    goal('RIGHT', ['F', 'G']), goal('S', ['s', 's2']), goal('H1', ['h1'], [], subjectB),
    goal('H2', ['h2'], [], subjectB), goal('M', ['m']), goal('T', ['t', 't2']), goal('H3', ['h3'], [], subjectB), goal('U', ['u']),
    goal('F', ['f'], [], subjectB), goal('G', ['g']),
    goal('s', [], ['t']), goal('s2'), goal('h1', [], [], subjectB), goal('h2', [], [], subjectB), goal('h3', [], [], subjectB),
    goal('m', [], ['h1']), goal('t'), goal('t2', [], ['s2']), goal('u'), goal('f', [], [], subjectB), goal('g'),
  ], ['subjects'])
  const calendarUnits = unitsOf({ LEFT: 'left', RIGHT: 'right', S: 's', H1: 'h1', H2: 'h2', H3: 'h3', M: 'm', T: 't', U: 'u', F: 'f', G: 'g' })
  const calendarOrder = [{ unit: 'h1', after: 's' }, { unit: 'h2', after: 'h1' }, { unit: 't', after: 'h2' },
    { unit: 'h3', after: 't' }, { unit: 'u', after: 'h3' }, { unit: 'g', after: 'f' }]
  const calendar = project({ ...calendarTree, units: calendarUnits, after: calendarOrder })
  // Preserve an independently supplied requirement relation at the same pair
  // as the newly contracted calendar, without changing its actual provenance.
  const existingDemand = { source: 'S', target: 'T', kind: 'summary' as const, unitOrder: 'derived' as const,
    provenance: [{ requiredGoalId: 's2', dependentGoalId: 't2', inherited: false, sourceGoalIds: ['s2'], unresolved: false }] }
  calendar.scopeRelations!.LEFT.push(existingDemand)
  const beforeCalendar = JSON.stringify(calendar)
  const filtered = filterLearnerUnitMapToSubjects(calendar, new Set([subjectA]))
  const declaredPairs = (fixture: LearnerUnitMapFixture) => relations(fixture, 'LEFT')
    .filter(relation => relation.unitOrder === 'declared').map(relation => [relation.source, relation.target]).sort()
  assert.deepEqual(declaredPairs(filtered), [['S', 'T'], ['T', 'U']], 'Several hidden calendar units contract to the next retained sibling.')
  const bridge = relations(filtered, 'LEFT').find(relation => relation.source === 'T' && relation.target === 'U'
    && relation.unitOrder === 'declared')
  assert.deepEqual(bridge?.provenance, [], 'New calendar bridges have no invented requirements.')
  const enriched = relations(filtered, 'LEFT').filter(relation => relation.source === 'S' && relation.target === 'T')
  assert.equal(enriched.length, 1, 'One endpoint pair retains one renderer edge, even when it already carries demand.')
  assert.deepEqual(enriched[0], { ...existingDemand, unitOrder: 'declared' },
    'Calendar enrichment changes only order metadata; kind, backward marker and actual provenance stay intact.')
  assert.deepEqual(relations(filtered, 'LEFT').find(relation => relation.backward),
    relations(calendar, 'LEFT').find(relation => relation.backward), 'Backward demand remains unchanged.')
  assert(!relations(filtered, 'LEFT').some(relation => relation.source === 'S' && relation.target === 'M'
    && relation.unitOrder === 'declared'), 'A hidden derived demand is not a declared calendar path.')
  assert.deepEqual(filtered.scopeContext?.M?.m?.map(requirement => requirement.sourceGoalIds), [['h1']],
    'The hidden requirement retains its existing outside context.')
  assert.equal(relations(filtered, 'RIGHT').length, 0, 'A separate sibling board supplies no cross-board calendar relation.')
  assertArrowsAmongChildren(filtered, 'contracted calendar')
  for (const [id, entry] of Object.entries(filtered.entries)) assert.deepEqual(entry.requires, calendar.entries[id].requires)
  assert.deepEqual(filterLearnerUnitMapToSubjects(filtered, new Set([subjectA])), filtered)
  assert.equal(JSON.stringify(calendar), beforeCalendar, 'Filtering never mutates the full fixture.')
  assert.deepEqual(filterLearnerUnitMapToSubjects(calendar, new Set([subjectA, subjectB])).scopeRelations, calendar.scopeRelations,
    'Keeping all subjects preserves the original calendar and all existing relations exactly.')
  const redundantInput = { ...calendar, scopeRelations: structuredClone(calendar.scopeRelations) }
  const authoredRedundant = { source: 'S', target: 'U', kind: 'summary' as const, provenance: [], unitOrder: 'declared' as const }
  redundantInput.scopeRelations!.LEFT.push(authoredRedundant)
  assert.deepEqual(relations(filterLearnerUnitMapToSubjects(redundantInput, new Set([subjectA])), 'LEFT')
    .find(relation => relation.source === 'S' && relation.target === 'U'), authoredRedundant,
  'An existing declared relation is preserved even when redundant; reduction applies only to newly contracted bridges.')
  const branch = project({ ...calendarTree, units: calendarUnits, after: [...calendarOrder,
    { unit: 'm', after: 's' }, { unit: 't', after: 'm' }] })
  const filteredBranch = filterLearnerUnitMapToSubjects(branch, new Set([subjectA]))
  assert.deepEqual(declaredPairs(filteredBranch), [['M', 'T'], ['S', 'M'], ['T', 'U']],
    'An alternative retained branch prevents a redundant new S -> T shortcut.')
}

// A goal reachable through two removed clusters appears once; one under two units is reported.
const twice = tree([
  goal('subject', ['U', 'U2']), goal('U', ['C1', 'C2']), goal('C1', ['g', 'h']), goal('C2', ['g']), goal('U2', ['g', 'k']),
  goal('g'), goal('h'), goal('k'),
], ['subject'])
const twiceMap = project({ ...twice, units: unitsOf({ U: 'u', U2: 'u2' }) })
assert.deepEqual(children(twiceMap, 'U'), ['g', 'h'], 'a goal under two removed clusters of one unit appears once')
assert.deepEqual(children(twiceMap, 'U2'), ['k'], 'a goal under two units keeps its first place')
assert.deepEqual(twiceMap.findings.map(finding => [finding.kind, finding.goalIds]), [['goalInTwoPlaces', ['g']]])

// Order: declared `after`, transitive reduction, Rückgriff, derived dependency, bad declarations.
const order = tree([
  goal('subject', ['P', 'Q', 'R', 'Z']),
  goal('P', ['p1', 'P1']), goal('P1', ['p11']), goal('Q', ['q1', 'q2']), goal('R', ['r1']), goal('Z', ['z1']),
  goal('p1'), goal('p11', [], ['r1', 'p1']), goal('q1', [], ['p1']), goal('q2', [], ['q1']), goal('r1', [], ['q2']), goal('z1', [], ['p1']),
], ['subject'])
const orderMap = project({ ...order, units: unitsOf({ P: 'p', P1: 'p1u', Q: 'q', R: 'r', Z: 'z' }), after: [
  { unit: 'q', after: 'p' }, { unit: 'r', after: 'q' }, { unit: 'r', after: 'p' },
  { unit: 'p1u', after: 'q' }, { unit: 'nope', after: 'p' }, { unit: 'p', after: 'r' }, { unit: 'q', after: 'q' },
] })
assertArrowsAmongChildren(orderMap, 'order')
assertOnlyUnitsAndGoals(orderMap, 'order')
const pq = findRelation(orderMap, orderMap.rootId, 'P', 'Q')
assert.equal(pq?.unitOrder, 'declared', 'a declared after is drawn between the two units')
assert.deepEqual(pq?.provenance.map(requirement => [requirement.dependentGoalId, requirement.sourceGoalIds]), [['q1', ['p1']]],
  'demand covered by the declared order is its provenance')
assert.equal(findRelation(orderMap, orderMap.rootId, 'Q', 'R')?.unitOrder, 'declared')
assert.equal(findRelation(orderMap, orderMap.rootId, 'P', 'R'), undefined, 'a declared after that follows from the others is not drawn')
const backward = findRelation(orderMap, orderMap.rootId, 'R', 'P')
assert.equal(backward?.backward, true, 'a goal of an earlier unit needing a goal of a later unit is a Rückgriff')
assert.deepEqual(backward?.provenance.map(requirement => [requirement.dependentGoalId, requirement.sourceGoalIds]), [['p11', ['r1']]])
assert.equal(backward?.unitOrder, undefined)
const derived = findRelation(orderMap, orderMap.rootId, 'P', 'Z')
assert.equal(derived?.unitOrder, 'derived', 'demand between sibling units without after is a derived dependency')
assert.equal(derived?.backward, undefined)
assert.equal(findRelation(orderMap, 'Q', 'q1', 'q2')?.kind, 'requirement', 'demand between two goals of one unit is a direct arrow')
assert.equal(findRelation(orderMap, 'P', 'p1', 'P1')?.kind, 'summary', 'demand from a goal into a sibling unit is a summary arrow')
assert.equal(findRelation(orderMap, orderMap.rootId, 'Q', 'P'), undefined, 'covered demand never adds a reverse arrow')
assert.deepEqual(orderMap.findings.map(finding => [finding.kind, finding.unitKeys]).sort(), [
  ['afterNotSiblings', ['p1u', 'q']],
  ['contradictoryAfter', ['p', 'r']],
  ['redundantAfter', ['r', 'p']],
  ['selfAfter', ['q']],
  ['unknownUnit', ['nope']],
], 'bad declarations are reported and not applied, never thrown')
assert(!relations(orderMap, orderMap.rootId).some(relation => relation.source === 'Q' && relation.target === 'P1'))
assert.equal(orderMap.scopeContext?.P1?.p11?.some(requirement => requirement.sourceGoalIds.includes('r1')), true,
  'demand leaving a board stays outside context on the inner board')

// Preparation goals stand in the unit that first needs them.
const preparation = tree([
  goal('subject', ['E', 'L', 'M', 'N', 'prep']),
  goal('E', ['e1', 'E1']), goal('E1', ['e11']), goal('L', ['l1']), goal('M', ['m1']), goal('N', ['n1']),
  goal('e1', [], ['pa']), goal('e11', [], ['pd']), goal('l1', [], ['pa']), goal('m1', [], ['pc']), goal('n1', [], ['pc']),
  preparationCluster('prep', ['pa', 'pb', 'pc', 'pd', 'pe']),
  goal('pa', [], ['pb']), goal('pb'), goal('pc'), goal('pd'), goal('pe'),
], ['subject'])
const preparationMap = project({ ...preparation, units: unitsOf({ E: 'e', E1: 'e1u', L: 'l', M: 'm', N: 'n' }),
  after: [{ unit: 'l', after: 'e' }] })
const parentOf = (fixture: LearnerUnitMapFixture, id: string) => fixture.entryPaths?.[id]?.at(-2)
const requiredFoundations = preparationMap.unitEntryIds['required-foundations:e']
assert(requiredFoundations)
assert.equal(parentOf(preparationMap, requiredFoundations), 'E', 'preparation stays in the earliest actual acquisition unit')
assert.equal(parentOf(preparationMap, 'pa'), requiredFoundations, 'needed by two ordered units: grouped beside topics in the earlier unit')
assert.equal(parentOf(preparationMap, 'pb'), requiredFoundations, 'transitively needed preparation shares the same actual acquisition place')
assert.deepEqual(preparationMap.entries[requiredFoundations].children, ['pb', 'pa'], 'foundations retain prerequisite-first order')
assert.equal(parentOf(preparationMap, 'pc'), preparationMap.rootId, 'needed by two units without order: beside them')
assert.equal(parentOf(preparationMap, 'pd'), 'E1', 'descends while exactly one earliest child unit needs it')
assert.equal(parentOf(preparationMap, 'pe'), preparationMap.rootId, 'needed by no placed goal: at the root')
for (const id of ['pa', 'pb', 'pc', 'pd', 'pe']) assert.equal(preparationMap.entries[id].preparation, true, `${id} is marked as preparation`)
assert.equal(preparationMap.entries.e1.preparation, undefined)
assert.equal(preparationMap.entries.prep, undefined, 'the synthetic preparation cluster is no map node')
assertArrowsAmongChildren(preparationMap, 'preparation')
assert.equal(findRelation(preparationMap, 'E', requiredFoundations, 'e1')?.kind, 'summary')
assert(findRelation(preparationMap, 'E', requiredFoundations, 'e1')?.provenance.some(cause => cause.sourceGoalIds.includes('pa')),
  'the grouping retains the actual prerequisite witness to its consumer')
assert.equal(findRelation(preparationMap, requiredFoundations, 'pb', 'pa')?.kind, 'requirement',
  'internal prerequisites remain visible inside the preparation group')
const preparationFlat = project(preparation)
for (const id of ['pa', 'pb', 'pc', 'pd', 'pe']) assert.equal(parentOf(preparationFlat, id), preparationFlat.rootId)

// Coarsening all preparation into one group would create a false cycle:
// p0 -> topic A -> p1 -> topics B/C, with p0 also needed by C.
const interleavedPreparation = tree([
  goal('subject', ['E', 'prep']), goal('E', ['A', 'B', 'C']),
  goal('A', ['a']), goal('B', ['b']), goal('C', ['c']),
  goal('a', [], ['p0']), goal('b', [], ['p1']), goal('c', [], ['p0', 'p1']),
  goal('p0'), goal('p1', [], ['a']), preparationCluster('prep', ['p0', 'p1']),
], ['subject'])
const interleavedSnapshot = JSON.stringify([...interleavedPreparation.goalIndexAll])
const stratified = project({ ...interleavedPreparation, units: unitsOf({ E: 'e', A: 'a', B: 'b', C: 'c' }) })
assert.equal(parentOf(stratified, 'p0'), 'E')
assert.equal(parentOf(stratified, 'p1'), 'E')
assert(findRelation(stratified, 'E', 'p0', 'A'))
assert(findRelation(stratified, 'E', 'A', 'p1'))
assert(findRelation(stratified, 'E', 'p1', 'B'))
assert(!findRelation(stratified, 'E', 'A', 'p0'))
assert(!findRelation(stratified, 'E', 'p1', 'A'))
assert.equal(JSON.stringify([...interleavedPreparation.goalIndexAll]), interleavedSnapshot)
assertArrowsAmongChildren(stratified, 'stratified preparation')

// Units declared by their own goals (learning units) where all of them share one parent.
const memberMap = project({ ...depth, units: unitsOf({ U: 'u', V: 'v', W: 'w' }), memberUnits: [
  { key: 'lu', label: 'Lerneinheit', goalIds: ['v1', 'v2'], withAssessments: true },
  { key: 'split', label: 'Geteilt', goalIds: ['v1', 'w1'] },
  { key: 'absent', label: 'Fehlt', goalIds: ['missing'] },
] })
assert.deepEqual(children(memberMap, 'V'), ['__unit__:lu'])
assert.deepEqual(children(memberMap, '__unit__:lu'), ['v1', 'v2'])
assert.equal(memberMap.entries['__unit__:lu'].unitType, 'unitWithAssessments', 'a unit whose entry names assessment reviews is a unit with assessments')
const plainMember = project({ ...depth, units: unitsOf({ U: 'u', V: 'v', W: 'w' }), memberUnits: [{ key: 'plain', label: 'Ohne', goalIds: ['v1', 'v2'] }] })
assert.equal(plainMember.entries['__unit__:plain'].unitType, 'unit', 'a declared unit without assessment reviews is a plain unit')
const singleMember = project({ ...depth, units: unitsOf({ U: 'u', V: 'v', W: 'w' }), memberUnits: [
  { key: 'reviewed', label: 'Deklarierte Einheit', goalIds: ['v1'], withAssessments: true },
] })
assert.deepEqual(children(singleMember, '__unit__:reviewed'), ['v1'], 'a unit with its own assessment contract keeps its board')
assert.deepEqual(memberMap.findings.map(finding => finding.kind), ['memberUnitSplit', 'memberUnitAbsent'])

// A course outside the two preview subjects gets the map from its own data: it qualifies
// when it declares a learning unit for every atomic goal, and only then.
{
  const courseId = 'course-with-declared-units'
  const course = tree([goal('course-root', ['c-u0', 'c-u1'], [], courseId), goal('c-u0', ['c-start', 'c-a'], [], courseId),
    goal('c-u1', ['c-b', 'c-task'], [], courseId), goal('c-start', [], [], courseId), goal('c-a', [], ['c-start'], courseId),
    goal('c-b', [], ['c-a'], courseId), goal('c-task', [], ['c-b'], courseId)], ['course-root'])
  const meta = { landscapeId: courseId, title: 'Course', learningUnitCoverage: 'complete' as const,
    programUnits: [{ id: 'u0', kind: 'learningUnit' as const, label: 'Auffrischung', labelEn: 'Refresher' },
      { id: 'u1', kind: 'learningUnit' as const, label: 'Systeme', labelEn: 'Systems' }],
    goalPlacements: [['c-start', 'u0'], ['c-a', 'u0'], ['c-b', 'u1'], ['c-task', 'u1']]
      .map(([goalId, unitId]) => ({ goalId, unitId, relation: 'own' as const })) }
  assert.deepEqual(learnerUnitMapSubjectIds(), [MATHEMATICS_LANDSCAPE_ID, PHYSICS_LANDSCAPE_ID], 'without course data the map keeps its two subjects')
  assert(learnerUnitMapSubjectIds([{ meta }]).includes(courseId))
  for (const [label, incomplete] of [['partial coverage', { ...meta, learningUnitCoverage: 'partial' as const }],
    ['no coverage statement', { ...meta, learningUnitCoverage: undefined }], ['no learning unit', { ...meta, programUnits: [] }]] as const) {
    assert(!learnerUnitMapSubjectIds([{ meta: incomplete }]).includes(courseId), `${label} does not qualify a course for the map`)
    assert.equal(deriveLearnerUnitMapPreview({ ...course, landscapeSources: [{ meta: incomplete }] }).memberUnits.length, 0, label)
  }
  // The statement alone is not trusted: with its delivered goals the source is checked goal by goal.
  const delivered = [...course.goalIndexAll.values()]
  assert(learnerUnitMapSubjectIds([{ goals: delivered, meta }]).includes(courseId))
  assert(!learnerUnitMapSubjectIds([{ goals: delivered, meta: { ...meta, goalPlacements: meta.goalPlacements.slice(1) } }]).includes(courseId),
    'an atomic goal without an owning unit disqualifies a course that states complete coverage')
  assert(!learnerUnitMapSubjectIds([{ goals: delivered, meta: { ...meta,
    goalPlacements: [...meta.goalPlacements, { goalId: 'c-a', unitId: 'u1', relation: 'own' as const }] } }]).includes(courseId),
  'an atomic goal owned by two units disqualifies the course')
  for (const [label, placement] of [['an own placement into a unit the course does not declare', { goalId: 'c-a', unitId: 'missing' }],
    ['a placement of a goal the course does not deliver', { goalId: 'missing-goal', unitId: 'u1' }]] as const) {
    assert(!learnerUnitMapSubjectIds([{ goals: delivered, meta: { ...meta,
      goalPlacements: [...meta.goalPlacements, { ...placement, relation: 'own' as const }] } }]).includes(courseId), `${label} disqualifies the course`)
  }
  assert(learnerUnitMapSubjectIds([{ goals: delivered.filter(item => item.id !== 'c-task'), meta: { ...meta,
    goalPlacements: meta.goalPlacements.filter(placement => placement.goalId !== 'c-task') } }]).includes(courseId),
  'a learner scope that leaves a goal and its placement out keeps the course on the map')
  const preview = deriveLearnerUnitMapPreview({ ...course, landscapeSources: [{ meta }], language: 'en' })
  assert.deepEqual(preview.memberUnits.map(unit => [unit.label, unit.goalIds]), [['Refresher', ['c-start', 'c-a']], ['Systems', ['c-b', 'c-task']]])
  // Beside a Gymnasium subject the course keeps its declared units, and the stage stays a stage.
  const stageSection = (id: string, landscapeId: string, contains: string[]): UiGoal => ({ ...goal(id, contains, [], landscapeId),
    tags: ['synthetic:program-unit'], extendedData: { syntheticStructureKind: 'compositionView', compositionViewId: `view-${landscapeId}`, compositionNodeId: 'sek1' } })
  const mathStage = [stageSection('math-stage', MATHEMATICS_LANDSCAPE_ID, ['m-1']), goal('m-1', [], [], MATHEMATICS_LANDSCAPE_ID)]
  const beside = tree([goal('overview', ['math-stage', 'course-root'], [], 'overview-landscape'), ...mathStage, ...delivered], ['overview'])
  const besidePreview = deriveLearnerUnitMapPreview({ ...beside, landscapeSources: [{ goals: delivered, meta }] })
  assert.deepEqual([...besidePreview.units.keys()], ['math-stage'])
  assert.deepEqual(besidePreview.memberUnits.map(unit => unit.goalIds.length), [2, 2])
  // A course whose tree comes through a composition view does not qualify yet, and its
  // section never joins a stage of the Gymnasium, whatever its node id.
  const viewed = tree([goal('overview', ['math-stage', 'course-stage'], [], 'overview-landscape'), ...mathStage,
    stageSection('course-stage', courseId, ['c-start', 'c-a', 'c-b', 'c-task']),
    ...['c-start', 'c-a', 'c-b', 'c-task'].map(id => goal(id, [], [], courseId))], ['overview'])
  assert(!learnerUnitMapSubjectIds([{ meta }], viewed.goalIndexAll).includes(courseId), 'a course under a composition view is not covered yet')
  const viewedPreview = deriveLearnerUnitMapPreview({ ...viewed, landscapeSources: [{ meta }] })
  // Its section is a unit by the rule of 3 December 2026, under its own key: only the Mathematics section is a stage unit.
  assert.deepEqual([...viewedPreview.units].map(([id, identity]) => [id, identity.key]),
    [['math-stage', 'sek1'], ['course-stage', `${courseId}:view-${courseId}:sek1`]], 'only the Mathematics section is a stage unit')
  assert.deepEqual(viewedPreview.memberUnits, [])
  const fixture = buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  assert.deepEqual(fixture.subjectIds, [courseId])
  assert.deepEqual(children(fixture, fixture.rootId)!.map(id => fixture.entries[id].title), ['Refresher', 'Systems'],
    'the clusters that merely wrap the declared units are not shown beside them')
  const [refresherBoard, systemsBoard] = children(fixture, fixture.rootId)!
  assert.deepEqual([fixture.entryPaths!['c-u0'], fixture.entryPaths!['c-u1']],
    [[fixture.rootId, refresherBoard, 'c-u0'], [fixture.rootId, systemsBoard, 'c-u1']],
    'a wrapping cluster selected in the tree opens the board of its unit, not the board above')
  assert.deepEqual(fixture.findings, [])
}

// The shipped linear algebra course (MIT 18.06 aligned) is such a course, with flat or nested units.
{
  const courseDirectory = new URL('../../curricula/US/MIT_OCW/18.06-aligned/json/', import.meta.url)
  const source = JSON.parse(readFileSync(new URL('US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json', courseDirectory), 'utf8'))
  // Since step S2 (1 December 2026) the course declares its units on its clusters; the map reads them through the one
  // course model, each unit under its cluster ID. Below a unit is named by its cluster's short key without the course
  // prefix ('u0', 'part-1', 'what-elimination-reveals').
  assert.equal(source.programUnits, undefined, 'the course has no programUnits since step S2')
  const { goals: rawGoals, ...meta } = withCatalogLearningUnits(source)
  type RawGoal = { id: string; title: string; type: string; tags?: string[]; contains?: string[]; requires?: string[]
    nodeKind?: UiGoal['nodeKind']; semanticKind?: string; extendedData?: Record<string, unknown> }
  const goals = (rawGoals as RawGoal[])
    .map(raw => ({ ...goal(raw.id, raw.contains ?? [], raw.requires ?? [], meta.landscapeId), title: raw.title, tags: raw.tags ?? [],
      type: raw.type as UiGoal['type'], nodeKind: raw.nodeKind ?? 'tutor', semanticKind: raw.semanticKind, extendedData: raw.extendedData }))
  const course = tree(goals, goals.filter(item => item.tags.includes('root')).map(item => item.id))
  assert(learnerUnitMapSubjectIds([{ goals, meta }]).includes(meta.landscapeId), 'every atomic goal of the shipped course has exactly one unit')
  assert(!learnerUnitMapSubjectIds([{ goals, meta: { ...meta, goalPlacements: meta.goalPlacements.slice(1) } }]).includes(meta.landscapeId),
    'the shipped course without the placement of its first goal would not get the map')
  const preview = deriveLearnerUnitMapPreview({ ...course, landscapeSources: [{ goals, meta }], language: 'en' })
  const fixture = buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  type CourseUnit = { id: string; labelEn: string; order?: number; parentUnitId?: string; after?: string[] }
  const programUnits = meta.programUnits as CourseUnit[]
  const clusterByName = new Map((rawGoals as (RawGoal & { shortKey?: string; learningUnit?: unknown })[]).filter(item => item.learningUnit)
    .map(item => [item.shortKey === 'linear-algebra-root' ? 'course' : String(item.shortKey).replace('linear-algebra-', ''), item.id]))
  assert.equal(clusterByName.size, 42, 'the course, its three parts and 38 building blocks')
  const unitIdOf = (name: string) => clusterByName.get(name) ?? name
  const boardOf = (id: string) => fixture.unitEntryIds[`learning-unit:${meta.landscapeId}:${unitIdOf(id)}`]
  const byOrder = (units: CourseUnit[]) => [...units].sort((left, right) => (left.order ?? 0) - (right.order ?? 0))
  const keyGoal = (shortKey: string) => (rawGoals as (RawGoal & { shortKey?: string })[]).find(item => item.shortKey === shortKey)!.id
  const courseGraphReaches = (from: string, to: string) => {
    const seen = new Set<string>(), pending = [...course.goalIndexAll.get(from)!.requires]
    while (pending.length) {
      const next = pending.pop()!
      if (seen.has(next)) continue
      seen.add(next)
      pending.push(...course.goalIndexAll.get(next)?.requires ?? [])
    }
    return seen.has(to)
  }
  assert.deepEqual(children(fixture, fixture.rootId)!.map(id => [fixture.entries[id].kind, fixture.entries[id].title]),
    byOrder(programUnits.filter(unit => !unit.parentUnitId)).map(unit => ['unit', unit.labelEn]),
    'the map shows the top-level units of the course in their declared order')
  for (const unit of programUnits) {
    const parent = fixture.entryPaths![boardOf(unit.id)].at(-2)
    assert.equal(parent, unit.parentUnitId ? boardOf(unit.parentUnitId) : fixture.rootId, `${unit.id} lies in its parent`)
  }
  for (const parent of programUnits) {
    const childUnits = byOrder(programUnits.filter(unit => unit.parentUnitId === parent.id)).map(unit => boardOf(unit.id))
    assert.deepEqual(children(fixture, boardOf(parent.id))!.filter(id => childUnits.includes(id)), childUnits, `${parent.id}: child units in order`)
  }
  const atomsBelow = (id: string): string[] => children(fixture, id)?.length ? children(fixture, id)!.flatMap(atomsBelow) : [id]
  const clusters = goals.filter(item => item.type === 'cluster' && !item.tags.includes('root'))
  for (const cluster of clusters) {
    const board = fixture.entryPaths![cluster.id]?.at(-2)
    assert(board && fixture.entries[board].kind === 'unit', `${cluster.id} leads to a unit board`)
    const clusterAtoms = (id: string): string[] => course.goalIndexAll.get(id)!.type === 'atomic' ? [id]
      : course.goalIndexAll.get(id)!.contains.flatMap(clusterAtoms)
    assert.deepEqual(atomsBelow(board).sort(), clusterAtoms(cluster.id).sort(), `${cluster.title} leads to the board of its unit`)
  }
  const atoms = goals.filter(item => item.type === 'atomic').map(item => item.id).sort()
  assert.deepEqual(atomsBelow(fixture.rootId).sort(), atoms, 'every atomic goal of the course lies in one of its units')
  assert.deepEqual(fixture.findings, [])
  assert.equal(fixture.startScopeId, boardOf('course'), 'the course is the single top-level unit, so the map opens on its board')
  // The three parts are units that contain their building blocks, and the whole course is one unit that contains
  // the refresher and the three parts and starts at its own opening (since 17 December 2026 only these folders open).
  const ownedBy = (unitId: string) => new Set((meta.goalPlacements as { goalId: string; unitId: string }[])
    .filter(placement => placement.unitId === unitIdOf(unitId)).map(placement => placement.goalId))
  assert.deepEqual(children(fixture, fixture.rootId), [boardOf('course')], 'one top-level board: the course')
  const courseOpening = fixture.unitOpeningIds?.[boardOf('course')]
  assert(courseOpening && ownedBy('course').has(courseOpening), 'the course has its own opening')
  assert.deepEqual(children(fixture, boardOf('course')), [courseOpening, ...['u0', 'part-1', 'part-2', 'part-3'].map(boardOf)],
    'the course board: its opening, then the refresher and the three parts')
  // A box names where it stands in the course; a part and a building block carry their big question, the course none.
  type PromisedUnit = CourseUnit & { promiseEn: string }
  for (const unit of programUnits as PromisedUnit[]) {
    const entry = fixture.entries[boardOf(unit.id)]
    const level = !unit.parentUnitId ? 'course' : programUnits.some(other => other.parentUnitId === unit.id) ? 'part' : 'block'
    assert.equal(entry.courseLevel, level, `${unit.labelEn} is a ${level}`)
    assert.equal(entry.question, level === 'course' ? undefined : unit.promiseEn, `${unit.labelEn}: its big question`)
  }
  assert.equal(Object.values(fixture.entries).filter(entry => entry.courseLevel === 'block').length, 38, '38 building blocks')
  const partChildren = {
    'part-1': ['row-picture-column-picture-and-matrix-form', 'what-elimination-reveals', 'four-ways-to-multiply-matrices',
      'laws-of-multiplication-and-inverses', 'elimination-as-lu', 'transposes-permutations-and-symmetry', 'subspaces-and-the-column-space',
      'solvability-and-the-nullspace', 'pivots-special-solutions-and-r', 'the-complete-solution-and-the-rank',
      'independence-basis-and-dimension', 'the-four-subspaces', 'matrix-spaces-sums-and-rank-one', 'a-graph-and-its-incidence-matrix',
      'connecting-part-i'],
    'part-2': ['orthogonal-vectors-and-subspaces', 'ata-and-projections', 'least-squares', 'orthonormal-directions', 'gram-schmidt-and-qr',
      'determinants-properties-elimination-and-the-big-formula', 'cofactors-the-inverse-cramer-s-rule-and-volume',
      'eigenvectors-the-characteristic-equation-and-the-trace', 'diagonalization-powers-and-difference-equations', 'connecting-part-ii'],
    'part-3': ['solving-du-dt-equals-au', 'markov-matrices-and-steady-states', 'symmetric-matrices-q-lambda-qt-and-the-signs-of-pivots',
      'positive-definite-matrices-ellipses-and-ata', 'similar-matrices-and-the-jordan-form', 'the-singular-value-decomposition',
      'linear-transformations-their-matrices-and-a-change-of-basis', 'compression-in-a-good-basis',
      'compression-one-sided-inverses-and-the-pseudoinverse',
      'complex-numbers-complex-vectors-and-hermitian-matrices', 'fourier-series-the-fourier-matrix-and-the-fft', 'connecting-part-iii'],
  }
  const sorted = buildSortedChildrenMap(course.visibleChildrenByParent, course.goalIndexAll, 'learner', fixture)
  const elk = new Elk()
  for (const [part, units] of Object.entries(partChildren)) {
    const board = children(fixture, boardOf(part))!
    const opening = fixture.unitOpeningIds?.[boardOf(part)]
    assert(opening && ownedBy(part).has(opening), `${part} has its own opening`)
    assert.deepEqual(board.slice(0, units.length + 1), [opening, ...units.map(boardOf)], `${part}: opening, then its units in order`)
    assert.deepEqual(board.slice(units.length + 1), [keyGoal(`linear-algebra-${part}-deck`)], `${part}: its deck comes after its units`)
    assert.equal(fixture.entries[boardOf(part)].declaredChildOrder, true)
    // The tree rows of the part cluster follow the same order.
    const cluster = clusters.find(item => fixture.entryPaths![item.id]?.at(-2) === boardOf(part))!
    const rows = sorted.get(cluster.id)!
    const unitRows = units.map(unit => clusters.find(item => fixture.entryPaths![item.id]?.at(-2) === boardOf(unit))!.id)
    assert.deepEqual(rows.slice(0, units.length + 1), [opening, ...unitRows], `${part}: tree rows start at the opening, then the unit clusters`)
    // The laid-out board puts the opening first; the card deck, which closes the part, stands in the last column.
    const { positions } = await computeLearningScopeLayout(elk, fixture, boardOf(part), 'RIGHT', { wrap: false })
    for (const id of units.map(boardOf)) assert(positions[opening].x < positions[id].x, `${part}: the opening comes before ${id}`)
    for (const id of board.slice(units.length + 1)) for (const unit of units.map(boardOf)) assert(positions[unit].x <= positions[id].x,
      `${part}: ${course.goalIndexAll.get(id)?.title} stands before ${unit}`)
  }
  // Since 30 November 2026 the course declares the order of its sibling units (`after`): each board
  // draws exactly these pairs as solid declared arrows, and no derived arrow that the order implies.
  const unitArrows = (board: string) => (fixture.scopeRelations?.[board] ?? [])
    .filter(relation => fixture.entries[relation.source].kind === 'unit' && fixture.entries[relation.target].kind === 'unit')
    .map(relation => `${relation.source} -> ${relation.target}${relation.backward ? ' backward' : relation.unitOrder === 'derived' ? ' derived' : ''}`).sort()
  // The root holds only the course unit; the refresher and the three parts are its children and keep their order.
  assert.deepEqual(unitArrows(fixture.rootId), [], 'the root draws no unit arrow')
  const boards = ['course', 'part-1', 'part-2', 'part-3'] as const
  for (const parent of boards) {
    const declared = programUnits.filter(unit => unit.parentUnitId === unitIdOf(parent))
      .flatMap(unit => (unit.after ?? []).map(previous => `${boardOf(previous)} -> ${boardOf(unit.id)}`)).sort()
    assert.deepEqual(unitArrows(boardOf(parent)), declared, `${parent}: the unit arrows are the declared order`)
    for (const relation of fixture.scopeRelations?.[boardOf(parent)] ?? []) {
      if (fixture.entries[relation.source].kind === 'unit' && fixture.entries[relation.target].kind === 'unit') assert.equal(relation.unitOrder, 'declared')
    }
  }
  assert.deepEqual(boards.map(parent => unitArrows(boardOf(parent)).length), [3, 21, 10, 12],
    'the course, Part I, Part II and Part III draw 3, 21, 10 and 12 unit arrows')
  const step = (parent: string, from: string, to: string) => findRelation(fixture, boardOf(parent), boardOf(from), boardOf(to))
  // Every declared step of the building blocks carries the demand between them. A part's connecting block comes after
  // every block that no other follows; since 18 December 2026 the part exams of Parts I and III also need the goals of
  // the three blocks whose step into the connecting block once was drawn without atomic provenance.
  const nameOfBoard = (board: string) => [...clusterByName].find(([, id]) => boardOf(id) === board)?.[0] ?? board
  assert.deepEqual(['part-1', 'part-2', 'part-3'].flatMap(parent => (fixture.scopeRelations?.[boardOf(parent)] ?? [])
    .filter(relation => fixture.entries[relation.source].kind === 'unit' && fixture.entries[relation.target].kind === 'unit'
      && relation.provenance.length === 0).map(relation => `${nameOfBoard(relation.source)} -> ${nameOfBoard(relation.target)}`)),
  [])
  assert(step('part-1', 'row-picture-column-picture-and-matrix-form', 'what-elimination-reveals')!.provenance.length > 0,
    'a declared step carries the demand between its two units')
  assert.equal(step('part-1', 'row-picture-column-picture-and-matrix-form', 'laws-of-multiplication-and-inverses'), undefined,
    'demand that the declared order implies draws no arrow of its own')
  // The order of a board (rule E2, 30 November 2026): every board of the course draws exactly its modelled
  // order, the Hasse diagram of the order that the declared `after`, the demand lifted from `requires`, the
  // opening rule and the closing rule generate. The opening's arrows are drawn on every board (Product
  // Owner, 2 December 2026), and a card deck that needs nothing on its board closes it (19 December 2026). The
  // expectation is derived here from the
  // course data, not from the map.
  const pair = (edge: { source: string; target: string }) => `${edge.source} -> ${edge.target}`
  const scopeOf = (unitId: string): string[] => [...ownedBy(unitId),
    ...programUnits.filter(unit => unit.parentUnitId === unitIdOf(unitId)).flatMap(unit => scopeOf(unit.id))]
  const drawnBy = (unitId: string) => getLearningScopeRelations(fixture, boardOf(unitId))
  for (const unit of programUnits) {
    const childUnits = programUnits.filter(child => child.parentUnitId === unit.id)
    const own = [...ownedBy(unit.id)]
    const openings = own.filter(id => course.goalIndexAll.get(id)!.semanticKind === 'orientation')
    const order = deriveBoardOrder({
      nodes: [...childUnits.map(child => ({ id: boardOf(child.id), goalIds: scopeOf(child.id) })),
        ...own.map(id => ({ id, ...(course.goalIndexAll.get(id)!.nodeKind === 'memory' ? { deck: true } : {}) }))],
      after: childUnits.flatMap(child => (child.after ?? []).map(previous => ({ unit: boardOf(child.id), after: boardOf(previous) }))),
      requiresOf: id => course.goalIndexAll.get(id)!.requires, openingId: openings[0] })
    assert.deepEqual(order.cycles, [], `${unit.id}: the board order has no cycle`)
    const modelled = order.hasse
    assert.deepEqual(drawnBy(unit.id).map(pair).sort(), modelled.map(pair).sort(), `${unit.id}: the board draws exactly its modelled order`)
    assert.equal(fixture.entries[boardOf(unit.id)].boardOrder, true)
    const closingOnly = new Set(modelled.filter(edge => edge.kinds.join() === 'closing').map(pair))
    for (const relation of drawnBy(unit.id)) {
      const kinds = [relation.source, relation.target].map(id => fixture.entries[id].kind === 'unit')
      assert.equal(relation.unitOrder, relation.kind === 'unitEntry' ? undefined : kinds[0] && kinds[1] ? 'declared'
        : kinds[0] === kinds[1] ? undefined : closingOnly.has(pair(relation)) ? 'closing' : 'lifted',
      `${unit.id}: ${pair(relation)} is the opening's arrow, declared order, order lifted from the goals, the closing rule alone, or a requirement between goals`)
      assert.equal(relation.backward, undefined)
    }
    // The closing rule: the closing goals of a parent come after all its child units. Every unit but the last leads on to
    // another unit, and the closing goals hang on the last.
    if (!childUnits.length) continue
    const chain = [...childUnits].sort((left, right) => (left.order ?? 0) - (right.order ?? 0)).map(child => boardOf(child.id))
    assert.deepEqual(chain.filter(child => !drawnBy(unit.id).some(relation => relation.source === child && fixture.entries[relation.target].kind === 'unit')),
      [chain.at(-1)], `${unit.id}: every unit but the last leads on to another unit`)
    for (const relation of drawnBy(unit.id)) {
      if (fixture.entries[relation.target].kind !== 'unit' && fixture.entries[relation.source].kind === 'unit') {
        assert.equal(relation.source, chain.at(-1), `${unit.id}: ${fixture.entries[relation.target].title} hangs on the last unit`)
      }
    }
  }
  // On the course board the refresher and the three parts form one declared chain: exactly one arrow leaves each, to the next.
  const courseChain = ['u0', 'part-1', 'part-2', 'part-3'].map(boardOf)
  courseChain.slice(0, -1).forEach((child, index) => assert.deepEqual(drawnBy('course').filter(relation => relation.source === child)
    .map(relation => relation.target), [courseChain[index + 1]], `course: exactly one arrow leaves ${fixture.entries[child].title}, to the next unit`))
  assert.deepEqual(boards.map(parent => drawnBy(parent).length), [4, 23, 12, 18],
    'the course, Part I, Part II and Part III draw 4, 23, 12 and 18 arrows, each part one to its deck')
  // Every part ends with its connecting building block (its three integrating goals and its exam), from which no arrow
  // leads to another unit; only the part's deck hangs on it.
  // The Product Owner's case is "Measure areas and volumes" in Part II, which needs goals of the cofactor block: the
  // connecting block comes after the diagonalization block, so one arrow leaves the cofactor block.
  for (const [part, units] of Object.entries(partChildren)) {
    const connecting = units.at(-1)!
    assert.deepEqual([...ownedBy(connecting)].map(id => (rawGoals as (RawGoal & { shortKey?: string })[]).find(item => item.id === id)!.shortKey)
      .filter(key => !String(key).endsWith('-exam')).length, 3, `${part}: the connecting block holds the three integrating goals`)
    assert(ownedBy(connecting).has(keyGoal(`linear-algebra-${part}-exam`)), `${part}: the connecting block closes with the part's exam`)
    assert.deepEqual(drawnBy(part).filter(relation => relation.source === boardOf(connecting)).map(relation => relation.target),
      [keyGoal(`linear-algebra-${part}-deck`)], `${part}: only the arrow to the deck leaves ${connecting}`)
  }
  assert(courseGraphReaches(keyGoal('linear-algebra-part-2-gram-schmidt-volume'), keyGoal('linear-algebra-u9-volume')),
    '"Measure areas and volumes" needs the volume goal of the cofactor block')
  assert.deepEqual(drawnBy('part-2').filter(relation => relation.source === boardOf('cofactors-the-inverse-cramer-s-rule-and-volume'))
    .map(relation => relation.target), [boardOf('eigenvectors-the-characteristic-equation-and-the-trace')],
  'exactly one arrow leaves the cofactor block')
  // The opening of a part leads to the building blocks that follow no other: in Part I its first block only. Its deck
  // closes the part until the goals of its cards are known.
  for (const part of ['part-1', 'part-2', 'part-3']) {
    assert.deepEqual(drawnBy(part).filter(relation => relation.kind === 'unitEntry').map(relation => relation.target).sort(),
      programUnits.filter(unit => unit.parentUnitId === unitIdOf(part) && !unit.after?.length).map(unit => boardOf(unit.id)).sort(),
      `${part}: the opening leads to the building blocks that follow no other`)
  }
  assert.deepEqual(drawnBy('part-1').filter(relation => relation.kind === 'unitEntry').map(relation => relation.target),
    [boardOf('row-picture-column-picture-and-matrix-form')], 'the opening of Part I leads to its first building block only')
  // A building block has no opening (17 December 2026): its board draws only the requires between its goals, in their
  // order, and its closing task comes last: no arrow leaves it, and every other goal leads somewhere.
  const buildingBlocks = programUnits.filter(unit => !programUnits.some(child => child.parentUnitId === unit.id))
  assert.equal(buildingBlocks.length, 38)
  for (const block of buildingBlocks) {
    const drawn = drawnBy(block.id)
    const task = [...ownedBy(block.id)].filter(id => course.goalIndexAll.get(id)!.nodeKind === 'exam')
    assert.equal(task.length, 1, `${block.id}: one closing task`)
    assert.equal(fixture.unitOpeningIds?.[boardOf(block.id)], undefined, `${block.id}: no opening`)
    assert(drawn.every(relation => relation.kind === 'requirement'), `${block.id}: only requires are drawn`)
    assert(!drawn.some(relation => relation.source === task[0]), `${block.id}: no arrow leaves the closing task`)
    for (const id of ownedBy(block.id)) if (id !== task[0]) assert(drawn.some(relation => relation.source === id), `${block.id}: ${id} leads on`)
    assert.equal(children(fixture, boardOf(block.id))!.at(-1), task[0], `${block.id}: the closing task is the last child`)
  }
  assert.deepEqual([...new Set(drawnBy('u0').filter(relation => !drawnBy('u0').some(other => other.target === relation.source)).map(relation => relation.source))],
    [keyGoal('linear-algebra-u0-coordinates')], 'on the refresher only "Komponenten eines Vektors lesen und schreiben" follows no other goal')
  for (const part of ['part-1', 'part-2', 'part-3']) {
    const deck = keyGoal(`linear-algebra-${part}-deck`)
    const last = partChildren[part as keyof typeof partChildren].at(-1)!
    assert.deepEqual(drawnBy(part).filter(relation => relation.source === deck || relation.target === deck)
      .map(relation => `${relation.source} -> ${relation.target} ${relation.unitOrder}`), [`${boardOf(last)} -> ${deck} closing`],
    `${part}: its deck hangs on the connecting block by the closing rule`)
    // Once its cards are loaded, the deck follows the latest building blocks that hold the goals of its cards instead.
    const deckGoal = course.goalIndexAll.get(deck)!
    const cards = JSON.parse(readFileSync(new URL(String(deckGoal.extendedData!.vocabularySource).replace(/^\/data\//u, ''),
      courseDirectory), 'utf8')).cards as MemoryCardOriginFields[]
    const origins = [...new Set(cards.flatMap(cardOriginGoalIds))]
    const placed = orderDecksByCardOrigins(fixture, new Map([[deck, origins]]))
    const into = getLearningScopeRelations(placed, boardOf(part)).filter(relation => relation.target === deck)
    const holders = new Set(origins.map(id => fixture.entryPaths![id]?.[fixture.entryPaths![deck].length - 1]))
    assert(into.length > 0 && into.every(relation => holders.has(relation.source) && relation.unitOrder === 'lifted' && relation.provenance.length > 0),
      `${part}: the deck follows building blocks that hold goals of its cards`)
    const reachesOnBoard = (from: string, to: string): boolean => getLearningScopeRelations(placed, boardOf(part))
      .some(relation => relation.source === from && !relation.backward && (relation.target === to || reachesOnBoard(relation.target, to)))
    assert(!into.some(relation => into.some(other => other !== relation && reachesOnBoard(relation.source, other.source))),
      `${part}: only the latest of them leads to the deck`)
    assert.deepEqual(getLearningScopeRelations(placed, boardOf(part)).filter(relation => relation.target !== deck),
      drawnBy(part).filter(relation => relation.target !== deck), `${part}: the other arrows stay`)
    // Card practice on a building block's board waits for the opening of its part, the nearest unit that has one.
    const opening = fixture.unitOpeningIds![boardOf(part)]
    for (const block of partChildren[part as keyof typeof partChildren]) {
      assert.equal(unitStudyScopeGoalId(fixture, boardOf(block), deck, course.goalIndexAll), opening,
        `${part}/${block}: card practice waits for the part's opening`)
    }
    assert.equal(unitStudyScopeGoalId(fixture, boardOf(part), deck, course.goalIndexAll), opening, `${part}: card practice waits for its opening`)
  }
  assert.deepEqual(filterLearnerUnitMapToSubjects(fixture, new Set(fixture.subjectIds)).scopeRelations, fixture.scopeRelations,
    'the subject filter keeps the modelled order of a course that stays')
  // The atomic detail stays available on request: the rails of a selected goal still list the implied demand.
  const subspaces = keyGoal('linear-algebra-u4-subspaces'), rowPicture = keyGoal('linear-algebra-u1-row-picture')
  assert(getOutsideConnections(fixture, boardOf('subspaces-and-the-column-space'), subspaces).needs
    .some(connection => connection.goalId === rowPicture && !connection.backward),
  'the rail of a goal of the subspaces block names its prerequisite in the first block of Part I')
  // Issue #234: each course deck lies in the unit of its own goals and offers the full deck there.
  const decks = goals.filter(item => item.nodeKind === 'memory')
  assert(decks.length > 0 && decks.every(isFlashcardDeckGoal) && decks.every(item => !item.tags.some(tag => tag.startsWith('srs-deck'))))
  for (const deckGoal of decks) {
    const file = String(deckGoal.extendedData!.vocabularySource).replace(/^\/data\//u, '')
    const cards = JSON.parse(readFileSync(new URL(file, courseDirectory), 'utf8')).cards
    const actions = buildUnitFlashcardActions(deckGoal.id, fixture, course.goalIndexAll, course.visibleGoalIds, cards, 'en')
    const home = fixture.entryPaths![deckGoal.id].at(-2)!
    assert.equal(actions.get(home)?.title, 'Practice the full deck', `${deckGoal.title} offers its full deck on its unit board`)
    assert.equal(fixture.entries[home].kind, 'unit')
  }
}

// Learning units declared on catalog clusters (Product Owner, 1 December 2026): the old and the new form of the
// same course draw the same boards. A unit's key names its cluster in the new form; the rest is equal, and a unit
// of the new form carries its cluster's title. Checked on the nested backend fixture.
{
  type RawGoal = { id: string; title: string; type?: string; tags?: string[]; contains?: string[]; requires?: string[]
    nodeKind?: UiGoal['nodeKind']; semanticKind?: string; extendedData?: Record<string, unknown>; learningUnit?: unknown }
  const mapOf = (source: { landscapeId: string; goals: RawGoal[] }) => {
    const { goals: rawGoals, ...meta } = withCatalogLearningUnits(source)
    const goals = rawGoals.map(raw => ({ ...goal(raw.id, raw.contains ?? [], raw.requires ?? [], source.landscapeId), title: raw.title,
      tags: raw.tags ?? [], type: (raw.type ?? ((raw.contains ?? []).length ? 'cluster' : 'atomic')) as UiGoal['type'],
      nodeKind: raw.nodeKind ?? 'tutor', semanticKind: raw.semanticKind as UiGoal['semanticKind'], extendedData: raw.extendedData }))
    const course = tree(goals, goals.filter(item => item.tags.includes('root')).map(item => item.id))
    const landscapeSources = [{ goals, meta: meta as never }]
    assert(learnerUnitMapSubjectIds(landscapeSources).includes(source.landscapeId), 'the course gets the map in either form')
    const preview = deriveLearnerUnitMapPreview({ ...course, landscapeSources, language: 'en' })
    return buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  }
  const sameBoards = (label: string, oldSource: { landscapeId: string; goals: RawGoal[] }) => {
    const { converted, clusterOf } = convertCourseUnitsToClusters(oldSource)
    const before = JSON.stringify(oldSource)
    const oldMap = mapOf(oldSource), newMap = mapOf(converted)
    assert.equal(JSON.stringify(oldSource), before, `${label}: the conversion changes nothing in place`)
    const keyOf = (unitId: string) => `learning-unit:${oldSource.landscapeId}:${unitId}`
    // The entry of each unit gets one neutral name, the cluster's, in both maps.
    const renames = (fixture: LearnerUnitMapFixture, unitIdOf: (oldUnitId: string) => string) => [...clusterOf].map(([unitId, clusterId]) => {
      const entry = fixture.unitEntryIds[keyOf(unitIdOf(unitId))]
      assert(entry, `${label}: unit ${unitId} has its board`)
      return [entry, `board:${clusterId}`, fixture.entries[entry].title] as const
    }).sort((left, right) => right[0].length - left[0].length)
    const normalized = (fixture: LearnerUnitMapFixture, unitIdOf: (oldUnitId: string) => string) => {
      const table = renames(fixture, unitIdOf)
      const rename = (value: string) => table.reduce((text, [entry, name]) =>
        text.replace(new RegExp(`${entry.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}(?![A-Za-z0-9_-])`, 'gu'), name), value)
      const walk = (value: unknown): unknown => typeof value === 'string' ? rename(value)
        : Array.isArray(value) ? value.map(walk)
          : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value)
            .filter(([, entry]) => typeof entry !== 'function').map(([key, entry]) => [rename(key), walk(entry)])) : value
      const { unitEntryIds: _keys, ...rest } = fixture
      void _keys
      const result = walk(rest) as { entries: Record<string, { kind?: string; title?: string }> }
      for (const entry of Object.values(result.entries)) if (entry.kind === 'unit') delete entry.title
      return { result, titles: new Map(table.map(([, name, title]) => [name, title])) }
    }
    const left = normalized(oldMap, unitId => unitId), right = normalized(newMap, unitId => clusterOf.get(unitId)!)
    assert.deepEqual(right.result, left.result, `${label}: the same boards, openings, orders, arrows and paths in both forms`)
    assert.deepEqual(oldMap.findings, [])
    for (const [unitId, clusterId] of clusterOf) {
      const cluster = oldSource.goals.find(item => item.id === clusterId) as RawGoal & { titleEn?: string }
      assert.equal(right.titles.get(`board:${clusterId}`), cluster.titleEn ?? cluster.title,
        `${label}/${unitId}: a unit of the new form is named by its cluster (an English map)`)
    }
  }
  sameBoards('the nested fixture', JSON.parse(readFileSync(new URL('../../backend/src/test/resources/nested-unit-course/json/course.en.json',
    import.meta.url), 'utf8')))
  const newForm = JSON.parse(readFileSync(new URL('../../backend/src/test/resources/nested-unit-course-clusters/json/course.en.json',
    import.meta.url), 'utf8'))
  assert.deepEqual(Object.keys(mapOf(newForm).unitEntryIds).length, 4, 'the new-form fixture draws its four units')
  // The Linear Algebra course declares its units on its clusters since step S2; its boards are checked above and in
  // testLinearAlgebraUnitsOnClusters.ts.
}

// Nested declared units (issue #234): a unit naming a parentUnitId is drawn inside its parent,
// siblings follow their declared order, and a parent starts at its own opening, then shows its
// child units, then its other goals. A parent without goals of its own still holds its children.
{
  const courseId = 'course-with-nested-units'
  const node = (id: string, contains: string[], requires: string[] = [], extra: Partial<UiGoal> = {}, treeOrder?: number): UiGoal => ({
    ...goal(id, contains, requires, courseId), ...extra,
    extendedData: { ...extra.extendedData, ...(treeOrder === undefined ? {} : { treeOrder }) } })
  const opening = (id: string, treeOrder: number) => node(id, [], [], { semanticKind: 'orientation', tags: ['orientation'] }, treeOrder)
  const deck = (id: string, requires: string[], treeOrder: number) => node(id, [], requires,
    { nodeKind: 'memory', semanticKind: 'memory', extendedData: { vocabularySource: `/data/${id}.json` } }, treeOrder)
  // A deck named only by its deck file, and an opening named only by the legacy tag, follow the backend's rules.
  const fileDeck = (id: string, requires: string[], treeOrder: number) => node(id, [], requires,
    { extendedData: { vocabularySource: `/data/${id}.json` } }, treeOrder)
  const legacyOpening = (id: string, treeOrder: number) => node(id, [], [], { tags: ['orientation'] }, treeOrder)
  // The authored contains and tree hints put the part's opening after its child units and
  // child B before child A; the declared units decide the order.
  const goals = [
    node('n-root', ['n-part', 'n-u0', 'n-box'], [], { tags: ['root'] }),
    node('n-u0', ['u0-open', 'u0-a'], [], {}, 1), opening('u0-open', 2), node('u0-a', [], [], {}, 3),
    node('n-part', ['n-cb', 'p-int', 'n-ca', 'p-open', 'p-deck', 'p-exam'], [], {}, 10),
    node('n-ca', ['ca-open', 'ca-goal', 'ca-deck'], [], {}, 11), opening('ca-open', 12), node('ca-goal', [], ['u0-a'], {}, 13),
    fileDeck('ca-deck', ['ca-goal'], 14),
    node('n-cb', ['cb-open', 'cb-goal'], [], {}, 15), opening('cb-open', 16), node('cb-goal', [], ['ca-goal'], {}, 17),
    legacyOpening('p-open', 20), node('p-int', [], ['ca-goal', 'cb-goal'], {}, 21), deck('p-deck', ['p-int'], 22),
    node('p-exam', [], ['p-int'], { nodeKind: 'exam' }, 23),
    node('n-box', ['n-inner'], [], {}, 30), node('n-inner', ['box-a', 'box-b'], [], {}, 31),
    node('box-a', [], [], {}, 32), node('box-b', [], ['box-a'], {}, 33),
  ]
  const course = tree(goals, ['n-root'])
  const unit = (id: string, label: string, order: number, parentUnitId?: string) =>
    ({ id, kind: 'learningUnit' as const, label, labelEn: label, order, ...(parentUnitId ? { parentUnitId } : {}) })
  const meta = { landscapeId: courseId, title: 'Nested course', learningUnitCoverage: 'complete' as const,
    programUnits: [unit('part', 'Part', 1), unit('u0', 'Refresher', 0), unit('cb', 'Child B', 1, 'part'),
      unit('ca', 'Child A', 0, 'part'), unit('box', 'Box', 2), unit('inner', 'Inner', 0, 'box')],
    goalPlacements: [['u0-open', 'u0'], ['u0-a', 'u0'], ['p-open', 'part'], ['p-int', 'part'], ['p-deck', 'part'], ['p-exam', 'part'],
      ['ca-open', 'ca'], ['ca-goal', 'ca'], ['ca-deck', 'ca'], ['cb-open', 'cb'], ['cb-goal', 'cb'], ['box-a', 'inner'], ['box-b', 'inner']]
      .map(([goalId, unitId]) => ({ goalId, unitId, relation: 'own' as const })) }
  const delivered = [...course.goalIndexAll.values()]
  assert(learnerUnitMapSubjectIds([{ goals: delivered, meta }]).includes(courseId), 'a nested course with an owner for every atom qualifies')
  const preview = deriveLearnerUnitMapPreview({ ...course, landscapeSources: [{ goals: delivered, meta }], language: 'en' })
  const keyOf = (id: string) => `learning-unit:${courseId}:${id}`
  assert.deepEqual(preview.memberUnits.map(entry => [entry.label, entry.goalIds.length, entry.parentKey, entry.order]), [
    ['Part', 4, undefined, 1], ['Refresher', 2, undefined, 0], ['Child B', 2, keyOf('part'), 1], ['Child A', 3, keyOf('part'), 0],
    ['Box', 0, undefined, 2], ['Inner', 2, keyOf('box'), 0]], 'the preview carries parentUnitId and order, and keeps a parent without own goals')
  const before = JSON.stringify(delivered)
  const fixture = buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  assert.equal(JSON.stringify(delivered), before, 'the projection never changes the goals')
  assert.deepEqual(fixture.findings, [])
  assertOnlyUnitsAndGoals(fixture, 'nested units')
  assertArrowsAmongChildren(fixture, 'nested units')
  const board = (id: string) => fixture.unitEntryIds[keyOf(id)]
  const titles = (id: string) => children(fixture, id)!.map(child => fixture.entries[child].title)
  assert.deepEqual(titles(fixture.rootId), ['Refresher', 'Part', 'Box'], 'top-level units follow their declared order')
  assert.deepEqual(children(fixture, board('part')), ['p-open', board('ca'), board('cb'), 'p-int', 'p-deck', 'p-exam'],
    'a parent shows its opening first, then its child units in their order, then its other own goals')
  assert.equal(fixture.entries[board('part')].orientationGoalId, 'p-open', 'guided entry into the parent starts at its own opening')
  assert.deepEqual(children(fixture, board('ca')), ['ca-open', 'ca-goal', 'ca-deck'])
  assert.deepEqual(children(fixture, board('cb')), ['cb-open', 'cb-goal'])
  assert.deepEqual(children(fixture, board('box')), [board('inner')], 'a parent without goals of its own appears with its children')
  assert.deepEqual(children(fixture, board('inner')), ['box-a', 'box-b'])
  assert.deepEqual(fixture.entryPaths!['ca-goal'], [fixture.rootId, board('part'), board('ca'), 'ca-goal'], 'a child unit lies inside its parent')
  assert.deepEqual(fixture.entryPaths!['n-ca'], [fixture.rootId, board('part'), board('ca'), 'n-ca'], 'a child cluster opens its own board')
  assert.deepEqual(fixture.entryPaths!['n-part'], [fixture.rootId, board('part'), 'n-part'], 'a part cluster opens the part board')
  assert.deepEqual(fixture.entryPaths!['n-inner'], [fixture.rootId, board('box'), board('inner'), 'n-inner'])
  assert.deepEqual(fixture.entryPaths!['n-box'], [fixture.rootId, board('box'), 'n-box'],
    'containment decides between two clusters with equal goals: the enclosing cluster opens the enclosing unit')
  assert.equal(fixture.entries[fixture.rootId].declaredChildOrder, true)
  assert.equal(fixture.entries[board('part')].declaredChildOrder, true)
  assert.equal(fixture.entries[board('ca')].declaredChildOrder, undefined, 'a board without declared children keeps the free layout')
  assert.deepEqual({ ...fixture.unitOpeningIds }, { [board('u0')]: 'u0-open', [board('part')]: 'p-open', [board('cb')]: 'cb-open',
    [board('ca')]: 'ca-open' }, 'each declared unit names its own opening; a parent without goals has none')
  assert.equal(fixture.entries['ca-deck'].kind, 'memory', 'a goal with a deck file is a deck on the map without nodeKind')
  assert.equal(findRelation(fixture, board('part'), board('ca'), board('cb'))?.unitOrder, 'derived', 'demand between child units stays on the parent board')
  assert(findRelation(fixture, board('part'), board('cb'), 'p-int'), 'an integrating goal of the parent depends on its child units')
  assert.equal(findRelation(fixture, fixture.rootId, board('u0'), board('part'))?.unitOrder, 'derived', 'demand into a child unit leads to its parent on the board above')
  // Progress of a parent is derived from every atom in its total scope.
  const childrenOf = new Map(Object.values(fixture.entries).map(entry => [entry.id, entry.children ?? []]))
  const progressGoals = new Map(Object.keys(fixture.entries).map(id => [id, course.goalIndexAll.get(id)
    ?? ({ id, type: 'cluster', contains: [], weight: 1 } as unknown as UiGoal)]))
  const mastered = new Set(['ca-open', 'ca-goal', 'p-open'])
  const progress = buildTreeCompletionProgressMap(progressGoals, childrenOf, id => mastered.has(id) ? 1 : 0, new Map())
  assert.deepEqual([progress.get(board('part'))?.totalCount, progress.get(board('part'))?.explicitCount], [9, 3])
  assert.deepEqual([progress.get(board('ca'))?.totalCount, progress.get(board('ca'))?.explicitCount], [3, 2])
  assert.deepEqual([progress.get(board('box'))?.totalCount, progress.get(board('box'))?.explicitCount], [2, 0])
  // The tree follows contains and its own tree hints; inside a part cluster it starts at the part's opening.
  const sorted = buildSortedChildrenMap(course.visibleChildrenByParent, course.goalIndexAll, 'learner', fixture)
  assert.deepEqual(sorted.get('n-part'), ['p-open', 'n-ca', 'n-cb', 'p-int', 'p-deck', 'p-exam'],
    'a part cluster in the tree: opening, the clusters of its child units, then its other own goals')
  assert.deepEqual(sorted.get('n-root'), ['n-u0', 'n-part', 'n-box'])
  assert.deepEqual(sorted.get('n-ca'), ['ca-open', 'ca-goal', 'ca-deck'])
  assert.notEqual(buildSortedChildrenMap(course.visibleChildrenByParent, course.goalIndexAll, 'learner')
    .get('n-part')![0], 'p-open', 'without the map the tree hints alone would put the opening after the child units')
  // Card practice: a deck in the unit of its own goals offers the full deck there; a parent's deck
  // also offers the cards of a child unit's goals on that child's board.
  const deckCards = { 'ca-deck': [{ id: 'a1', originGoalIds: ['ca-goal'] }],
    'p-deck': [{ id: 'p1', originGoalIds: ['p-int'] }, { id: 'p2', originGoalIds: ['ca-goal'] }] }
  const actions = (deckId: keyof typeof deckCards) => [...buildUnitFlashcardActions(deckId, fixture, course.goalIndexAll,
    course.visibleGoalIds, deckCards[deckId], 'en')].map(([scope, action]) => [scope, action.title, action.goalIds?.length])
  assert.deepEqual(actions('ca-deck'), [[board('ca'), 'Practice the full deck', undefined]])
  assert.deepEqual(actions('p-deck'), [[board('part'), 'Practice the full deck', undefined],
    [board('ca'), 'Practice flashcards for Child A', 1]])
  assert.equal(buildUnitFlashcardActions('ca-deck', fixture, course.goalIndexAll, course.visibleGoalIds,
    [{ id: 'other', originGoalIds: ['outside-the-map'] }], 'de').size, 0, 'a deck without a card of a shown unit offers nothing')
  assert.deepEqual([...mapDeckGoalIds(fixture, course.visibleGoalIds, course.goalIndexAll)].sort(), ['ca-deck', 'p-deck'])
  // Study started on a board waits for the opening of that board's unit, never only for the practised deck's.
  assert.equal(unitStudyScopeGoalId(fixture, board('ca'), 'p-deck', course.goalIndexAll), 'ca-open',
    'practising the parent deck in Child A is gated by the opening of Child A')
  assert.equal(unitStudyScopeGoalId(fixture, board('part'), 'p-deck', course.goalIndexAll), 'p-open')
  assert.equal(unitStudyScopeGoalId(fixture, board('inner'), 'box-a', course.goalIndexAll), 'box-a',
    'a unit without an opening keeps the requested goal')
  // Without parentUnitId the same units stand side by side, as before.
  const flatUnits = preview.memberUnits.map(entry => ({ key: entry.key, label: entry.label, goalIds: entry.goalIds, withAssessments: entry.withAssessments }))
  const flat = buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: flatUnits })
  assert.deepEqual(children(flat, flat.rootId)!.map(id => flat.entries[id].title), ['Child B', 'Part', 'Child A', 'Refresher', 'Inner'])
  assert.deepEqual(flat.findings.map(finding => [finding.kind, finding.unitKeys]), [['memberUnitAbsent', [keyOf('box')]]])
  // A cycle of parent declarations nests nothing and is reported.
  const cyclic = preview.memberUnits.map(entry => entry.key === keyOf('part') ? { ...entry, parentKey: keyOf('ca') } : entry)
  const cycleMap = buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: cyclic })
  assert.deepEqual(cycleMap.findings.map(finding => [finding.kind, finding.unitKeys]), [['memberUnitCycle', [keyOf('part'), keyOf('ca')]]])
  assert.deepEqual(cycleMap.entryPaths!['cb-goal'], [cycleMap.rootId, cycleMap.unitEntryIds[keyOf('part')],
    cycleMap.unitEntryIds[keyOf('cb')], 'cb-goal'], 'a child outside the cycle stays nested')
  assert.equal(cycleMap.entryPaths!['ca-goal'].length, 3, 'a unit on the cycle stands where its own goals lie')
  const selfParent = preview.memberUnits.map(entry => entry.key === keyOf('u0') ? { ...entry, parentKey: keyOf('u0') } : entry)
  assert.deepEqual(buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: selfParent })
    .findings.map(finding => [finding.kind, finding.unitKeys]), [['memberUnitCycle', [keyOf('u0')]]], 'a self-parent is reported')
}

// Declared order reaches what the learner reads as a list: two independent child units swap their places in the
// map's children and the tree rows when their `order` swaps. The laid-out board shows that neither waits for the
// other: both stand side by side, between the opening and the parent's other goals.
{
  const courseId = 'course-with-independent-children'
  const node = (id: string, contains: string[], extra: Partial<UiGoal> = {}, treeOrder?: number): UiGoal => ({
    ...goal(id, contains, [], courseId), ...extra, extendedData: treeOrder === undefined ? undefined : { treeOrder } })
  const goals = [node('i-root', ['i-part'], { tags: ['root'] }), node('i-part', ['i-open', 'i-a', 'i-b', 'i-int'], {}, 1),
    node('i-open', [], { semanticKind: 'orientation' }, 2), node('i-a', ['a-1'], {}, 3), node('i-b', ['b-1'], {}, 4),
    node('a-1', [], {}, 5), node('b-1', [], {}, 6), node('i-int', [], {}, 7)]
  const course = tree(goals, ['i-root'])
  const project = (orderA: number, orderB: number) => {
    const meta = { landscapeId: courseId, learningUnitCoverage: 'complete' as const, programUnits: [
      { id: 'part', kind: 'learningUnit' as const, label: 'Part', order: 0 },
      { id: 'a', kind: 'learningUnit' as const, label: 'A', parentUnitId: 'part', order: orderA },
      { id: 'b', kind: 'learningUnit' as const, label: 'B', parentUnitId: 'part', order: orderB }],
    goalPlacements: [['i-open', 'part'], ['i-int', 'part'], ['a-1', 'a'], ['b-1', 'b']]
      .map(([goalId, unitId]) => ({ goalId, unitId, relation: 'own' as const })) }
    const preview = deriveLearnerUnitMapPreview({ ...course, landscapeSources: [{ meta }], language: 'en' })
    return buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  }
  const elk = new Elk()
  for (const [orderA, orderB] of [[0, 1], [1, 0]]) {
    const fixture = project(orderA, orderB)
    const part = fixture.unitEntryIds[`learning-unit:${courseId}:part`]
    const [a, b] = ['a', 'b'].map(id => fixture.unitEntryIds[`learning-unit:${courseId}:${id}`])
    const first = orderA < orderB ? a : b, second = orderA < orderB ? b : a
    assert.deepEqual(children(fixture, part), ['i-open', first, second, 'i-int'])
    const rows = buildSortedChildrenMap(course.visibleChildrenByParent, course.goalIndexAll, 'learner', fixture).get('i-part')
    assert.deepEqual(rows, ['i-open', ...orderA < orderB ? ['i-a', 'i-b'] : ['i-b', 'i-a'], 'i-int'], 'the tree rows follow the declared order')
    for (const direction of ['RIGHT', 'DOWN'] as const) {
      const { positions } = await computeLearningScopeLayout(elk, fixture, part, direction, { wrap: false })
      const axis = direction === 'RIGHT' ? 'x' : 'y'
      assert(positions['i-open'][axis] < positions[first][axis], `${direction}: the opening comes first`)
      assert.equal(positions[first][axis], positions[second][axis], `${direction}: independent children stand side by side`)
      assert(positions[second][axis] < positions['i-int'][axis], `${direction}: the parent's other goals follow its children`)
    }
  }
}

// Declared order of course units (`after`, 30 November 2026): the map draws the declared pairs as solid
// arrows, no derived arrow between siblings that the order implies, the red backward mark for demand
// against it and the dashed derived arrow for demand between siblings without a declared order.
{
  const courseId = 'course-with-unit-order'
  const node = (id: string, contains: string[] = [], requires: string[] = []) => goal(id, contains, requires, courseId)
  const course = tree([node('o-root', ['o-a', 'o-b', 'o-c', 'o-d'], []), node('o-a', ['a-goal', 'a-late']), node('o-b', ['b-goal']),
    node('o-c', ['c-goal']), node('o-d', ['d-goal']), node('a-goal'), node('a-late', [], ['c-goal']), node('b-goal', [], ['a-goal']),
    node('c-goal', [], ['a-goal', 'b-goal']), node('d-goal', [], ['a-goal'])].map(item => item.id === 'o-root' ? { ...item, tags: ['root'] } : item), ['o-root'])
  const unit = (id: string, order: number, after?: string[]) => ({ id, kind: 'learningUnit' as const, label: id.toUpperCase(), order, ...(after ? { after } : {}) })
  const placements = [['a-goal', 'a'], ['a-late', 'a'], ['b-goal', 'b'], ['c-goal', 'c'], ['d-goal', 'd']]
    .map(([goalId, unitId]) => ({ goalId, unitId, relation: 'own' as const }))
  const map = (programUnits: ReturnType<typeof unit>[]) => {
    const meta = { landscapeId: courseId, learningUnitCoverage: 'complete' as const, programUnits, goalPlacements: placements }
    const preview = deriveLearnerUnitMapPreview({ ...course, landscapeSources: [{ meta }], language: 'en' })
    return buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  }
  const arrows = (fixture: LearnerUnitMapFixture) => {
    const title = (id: string) => fixture.entries[id].title
    return (fixture.scopeRelations?.[fixture.rootId] ?? []).map(relation => `${title(relation.source)}->${title(relation.target)} `
      + `${relation.backward ? 'backward' : relation.unitOrder} ${relation.provenance.length}`).sort()
  }
  const ordered = map([unit('a', 0), unit('b', 1, ['a']), unit('c', 2, ['b']), unit('d', 3)])
  assert.deepEqual(ordered.findings, [])
  assert.deepEqual(arrows(ordered), ['A->B declared 1', 'A->D derived 1', 'B->C declared 1', 'C->A backward 1'],
    'declared pairs are solid, A->C is implied and not drawn, demand against the order is backward, unordered demand stays derived')
  assert.deepEqual(arrows(map([unit('a', 0), unit('b', 1), unit('c', 2), unit('d', 3)])),
    ['A->B derived 1', 'A->C derived 1', 'A->D derived 1', 'B->C derived 1', 'C->A derived 1'], 'without after every demand is a derived arrow')
  assertArrowsAmongChildren(ordered, 'declared course order')
}

// The order of a board (rule E2): the board of a course unit draws the Hasse diagram of its order. Part P has
// the opening, the child units A and B (B after A) and own goals: x requires a goal of A and a goal of B, the
// exam requires nothing on the board, one deck requires x and one deck requires nothing. No child unit follows
// x and the exam, so they are closing goals of P and come after both units. A deck follows the goals it needs:
// the deck that requires x comes after x, and the deck that needs nothing on the board closes it (19 December 2026).
{
  const courseId = 'course-with-board-order'
  const node = (id: string, contains: string[] = [], requires: string[] = [], extra: Partial<UiGoal> = {}) => ({ ...goal(id, contains, requires, courseId), ...extra })
  const deck = (id: string, requires: string[] = []) => node(id, [], requires, { nodeKind: 'memory', extendedData: { vocabularySource: `/data/${id}.json` } })
  const project = (aRequires: string[]) => {
    const course = tree([node('r-root', ['r-part'], [], { tags: ['root'] }), node('r-part', ['r-open', 'r-a', 'r-b', 'x', 'r-exam', 'r-deck', 'r-free-deck']),
      node('r-open', [], [], { semanticKind: 'orientation' }), node('r-a', ['a']), node('r-b', ['b']), node('a', [], aRequires), node('b', [], ['a']),
      node('x', [], ['a', 'b']), node('r-exam', [], [], { nodeKind: 'exam' }), deck('r-deck', ['x']), deck('r-free-deck')], ['r-root'])
    const meta = { landscapeId: courseId, learningUnitCoverage: 'complete' as const, programUnits: [
      { id: 'p', kind: 'learningUnit' as const, label: 'P', order: 0 }, { id: 'a', kind: 'learningUnit' as const, label: 'A', parentUnitId: 'p', order: 0 },
      { id: 'b', kind: 'learningUnit' as const, label: 'B', parentUnitId: 'p', order: 1, after: ['a'] }],
    goalPlacements: [['r-open', 'p'], ['x', 'p'], ['r-exam', 'p'], ['r-deck', 'p'], ['r-free-deck', 'p'], ['a', 'a'], ['b', 'b']]
      .map(([goalId, unitId]) => ({ goalId, unitId, relation: 'own' as const })) }
    const preview = deriveLearnerUnitMapPreview({ ...course, landscapeSources: [{ meta }], language: 'en' })
    assert(preview.memberUnits.every(unit => unit.boardOrder), 'every unit of a course follows the board order')
    const fixture = buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
    const board = fixture.unitEntryIds[`learning-unit:${courseId}:p`]
    const title = (id: string) => fixture.entries[id].title
    return { fixture, board, arrows: getLearningScopeRelations(fixture, board).map(relation => `${title(relation.source)}->${title(relation.target)} `
      + `${relation.backward ? 'backward' : relation.unitOrder ?? relation.kind}`).sort() }
  }
  const sound = project([])
  assert.deepEqual(sound.arrows, ['A->B declared', 'B->r-exam closing', 'B->r-free-deck closing', 'B->x lifted', 'r-open->A unitEntry',
    'x->r-deck requirement'],
  'A->x follows from A->B->x; the exam needs nothing and still follows the last unit as a closing goal; the opening leads to the first unit only; '
    + 'a deck follows the goal it needs, and a deck that needs nothing on the board closes it')
  // Once the deck files are loaded, a deck follows the latest node that holds a goal of its cards: the free deck's cards come
  // from a and b, so it hangs on B instead of closing the board; the deck that requires x keeps x.
  const loaded = orderDecksByCardOrigins(sound.fixture, new Map([['r-free-deck', ['a', 'b']], ['r-deck', ['a']]]))
  assert.deepEqual(getLearningScopeRelations(loaded, sound.board).filter(relation => relation.target.endsWith('deck'))
    .map(relation => `${loaded.entries[relation.source].title}->${loaded.entries[relation.target].title} ${relation.unitOrder ?? relation.kind}`).sort(),
  ['B->r-free-deck lifted', 'x->r-deck requirement'], 'the goals of its cards place a deck; a node they lead through adds no arrow')
  assert.equal(sound.fixture.entries[sound.board].boardOrder, true)
  assertArrowsAmongChildren(sound.fixture, 'board order')
  // A goal of A that requires x closes a cycle A -> B -> x -> A: there is no order to reduce, the board keeps every arrow.
  const cyclic = project(['x'])
  assert.equal(cyclic.fixture.entries[cyclic.board].boardOrder, undefined)
  assert.deepEqual(cyclic.arrows, ['A->B declared', 'A->x summary', 'B->x summary', 'x->A summary', 'x->r-deck requirement'])
}

// A course whose top level is one declared unit opens on that unit's board: the root would show a
// single box. The breadcrumb keeps the root above it, and going up still reaches the root.
{
  const courseId = 'course-with-one-top-unit'
  const node = (id: string, contains: string[] = [], requires: string[] = []) => goal(id, contains, requires, courseId)
  const course = tree([{ ...node('s-root', ['s-course']), tags: ['root'] }, node('s-course', ['s-open', 's-a', 's-b']),
    { ...node('s-open'), semanticKind: 'orientation' }, node('s-a', ['a-1']), node('s-b', ['b-1']), node('a-1'), node('b-1', [], ['a-1'])], ['s-root'])
  const unit = (id: string, order: number, extra: Record<string, unknown> = {}) => ({ id, kind: 'learningUnit' as const, label: id, order, ...extra })
  const placements = [['s-open', 'course'], ['a-1', 'a'], ['b-1', 'b']].map(([goalId, unitId]) => ({ goalId, unitId, relation: 'own' as const }))
  const map = (programUnits: ReturnType<typeof unit>[], goalPlacements = placements) => {
    const meta = { landscapeId: courseId, learningUnitCoverage: 'complete' as const, programUnits, goalPlacements }
    const preview = deriveLearnerUnitMapPreview({ ...course, landscapeSources: [{ meta }], language: 'en' })
    return buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  }
  const single = map([unit('course', 0), unit('a', 1, { parentUnitId: 'course' }), unit('b', 2, { parentUnitId: 'course', after: ['a'] })])
  const courseBoard = single.unitEntryIds[`learning-unit:${courseId}:course`]
  assert.deepEqual(single.findings, [])
  assert.deepEqual(children(single, single.rootId), [courseBoard], 'the top level holds one declared unit')
  assert.deepEqual(children(single, courseBoard)!.map(id => single.entries[id].title), ['s-open', 'a', 'b'], 'its board holds its opening and its two children')
  assert.equal(single.unitOpeningIds?.[courseBoard], 's-open')
  assert.equal(single.startScopeId, courseBoard, 'the map opens on the board of the single top-level unit')
  assert.deepEqual(defaultMapScopePath(single), [single.rootId, courseBoard], 'the breadcrumb keeps the root above the course board')
  assert.deepEqual(defaultMapScopePath(filterLearnerUnitMapToSubjects(single, new Set([courseId]))), [single.rootId, courseBoard])
  // Several top-level units keep the root.
  const several = map([unit('course', 0), unit('a', 1), unit('b', 2, { after: ['a'] })],
    [['s-open', 'course'], ['a-1', 'a'], ['b-1', 'b']].map(([goalId, unitId]) => ({ goalId, unitId, relation: 'own' as const })))
  assert.equal(several.startScopeId, undefined)
  assert.deepEqual(defaultMapScopePath(several), [several.rootId])
  assert.deepEqual(defaultMapScopePath({ ...single, startScopeId: 'unknown' }), [single.rootId], 'an unknown start board falls back to the root')
}

// A goal never precedes the branch of its visible prerequisite: a part's tree order is
// group, exam, opening, child; the group holds the part's goals x and y, and the exam requires x.
{
  const courseId = 'course-with-grouped-goals'
  const node = (id: string, contains: string[], requires: string[] = [], extra: Partial<UiGoal> = {}, treeOrder?: number): UiGoal => ({
    ...goal(id, contains, requires, courseId), ...extra, extendedData: treeOrder === undefined ? undefined : { treeOrder } })
  const goals = [node('g-root', ['g-part'], [], { tags: ['root'] }), node('g-part', ['group', 'exam', 'opening', 'child'], [], {}, 1),
    node('group', ['x', 'y'], [], {}, 2), node('exam', [], ['x'], { nodeKind: 'exam' }, 3),
    node('opening', [], [], { semanticKind: 'orientation' }, 4), node('child', ['c-1'], [], {}, 5),
    node('x', [], [], {}, 6), node('y', [], [], {}, 7), node('c-1', [], [], {}, 8)]
  const course = tree(goals, ['g-root'])
  const meta = { landscapeId: courseId, learningUnitCoverage: 'complete' as const, programUnits: [
    { id: 'part', kind: 'learningUnit' as const, label: 'Part', order: 0 },
    { id: 'child', kind: 'learningUnit' as const, label: 'Child', parentUnitId: 'part', order: 0 }],
  goalPlacements: [['opening', 'part'], ['x', 'part'], ['y', 'part'], ['exam', 'part'], ['c-1', 'child']]
    .map(([goalId, unitId]) => ({ goalId, unitId, relation: 'own' as const })) }
  const preview = deriveLearnerUnitMapPreview({ ...course, landscapeSources: [{ meta }], language: 'en' })
  const fixture = buildLearnerUnitMapProjection({ ...course, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  const rows = buildSortedChildrenMap(course.visibleChildrenByParent, course.goalIndexAll, 'learner', fixture).get('g-part')!
  assert.equal(rows[0], 'opening')
  assert(rows.indexOf('group') < rows.indexOf('exam'), `the exam follows the branch of its prerequisite x: ${rows.join(', ')}`)
  assert.deepEqual(rows, ['opening', 'child', 'group', 'exam'])
}

// One deck recognition for the Cockpit, as in the backend: a deck file, an srs-deck tag or the memorization tag.
{
  const courseDeck = { ...goal('course-deck'), nodeKind: 'memory' as const, extendedData: { vocabularySource: '/data/course_deck.en.json' } }
  assert.equal(isFlashcardDeckGoal(courseDeck), true, 'a course deck without an srs-deck tag is a deck')
  assert.equal(isFlashcardDeckGoal({ ...goal('tagged'), tags: ['srs-deck:gym_physics'] }), true, 'srs-deck tags keep working')
  assert.equal(isFlashcardDeckGoal({ ...goal('memorized'), tags: ['memorization'] }), true)
  assert.equal(isFlashcardDeckGoal({ ...goal('memory-without-deck'), nodeKind: 'memory' }), false, 'without a deck file or tag there is no deck to practice')
  assert.equal(isFlashcardDeckGoal(goal('ordinary')), false)
  assert.equal(isFlashcardDeckGoal(undefined), false)
}

console.log('Learner unit map projection passed: units and goals only, unequal depth, removed clusters, merged keys, '
  + 'subject filter, arrows among children, declared/derived/backward order, bad after, preparation, member units, '
  + 'courses with declared units, nested declared units with their order, declared course unit order (after), '
  + 'the modelled order of course boards (rule E2), '
  + 'the start board of a course with one top-level unit, '
  + 'course deck practice and deck recognition.')
