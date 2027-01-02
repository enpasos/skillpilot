import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { UiGoal } from '../goalTypes'
import { convertLearningGoal } from '../goalTypes'
import type { SkillLandscape } from '../landscapeTypes'
import {
  buildCoursePlanTopicTree,
  analyzeCoursePlanTaskCoverage,
  filterCoursePlanTopicTree,
  findCoursePlanMatchingTasks,
  normalizeCoursePlanTopicGoalIds,
  planBlocksInCourse,
  resolveCoursePlanReferencedTopics,
  resolveCoursePlanTopicSelection,
  setCoursePlanTopicSelected,
  sectionOfTopics,
} from './coursePlanTopicSelection'

function goal(id: string, contains: string[] = [], title = id): UiGoal {
  return {
    id, title, contains, description: title, phase: 'E', themenfeld: '', area: '', level: 1,
    core: true, weight: 1, leitideen: [], kompetenzen: [], sourceRef: '', requires: [], examples: [],
    type: contains.length > 0 ? 'cluster' : 'atomic',
  }
}
const index = (...goals: UiGoal[]) => new Map(goals.map((entry) => [entry.id, entry]))
const treeGoals = index(
  goal('root', ['fall', 'throw'], 'Bewegungen'),
  goal('fall', ['a', 'b'], 'Freier Fall'),
  goal('throw', ['c', 'd'], 'Senkrechter Wurf'),
  goal('a', [], 'Fallzeit'), goal('b', [], 'Fallstrecke'),
  goal('c', [], 'Steigzeit'), goal('d', [], 'Höhe'),
  { ...goal('outside', [], 'Mathematische Voraussetzung'), requires: [] },
)
treeGoals.get('fall')!.requires = ['outside']

assert.deepEqual(resolveCoursePlanTopicSelection(['root', 'fall', 'a'], treeGoals), {
  atomicGoalIds: ['a', 'b', 'c', 'd'], invalidGoalIds: [],
}, 'Overlapping roots count each contained atom once and never add requires')

const withoutFall = setCoursePlanTopicSelected(['root'], 'fall', false, treeGoals)
assert.deepEqual(withoutFall, ['throw'], 'Removing a child of a selected parent persists the remaining branch')
assert.deepEqual(resolveCoursePlanTopicSelection(JSON.parse(JSON.stringify(withoutFall)), treeGoals).atomicGoalIds, ['c', 'd'])
const withoutOneAtom = setCoursePlanTopicSelected(['root'], 'b', false, treeGoals)
assert.deepEqual(withoutOneAtom, ['a', 'throw'])
assert.deepEqual(resolveCoursePlanTopicSelection(withoutOneAtom, treeGoals).atomicGoalIds, ['a', 'c', 'd'])
assert.deepEqual(setCoursePlanTopicSelected(withoutOneAtom, 'root', true, treeGoals), ['root'], 'Selecting a parent compacts redundant roots')
assert.deepEqual(setCoursePlanTopicSelected(['root'], 'fall', true, treeGoals), ['root'])

const overlapping = index(goal('left', ['a', 'b']), goal('right', ['b', 'c']), goal('a'), goal('b'), goal('c'))
assert.deepEqual(resolveCoursePlanTopicSelection(['left', 'right'], overlapping).atomicGoalIds, ['a', 'b', 'c'])
assert.deepEqual(setCoursePlanTopicSelected(['left', 'right'], 'b', false, overlapping), ['a', 'c'], 'A shared deselected atom must disappear from both selected branches')
assert.deepEqual(setCoursePlanTopicSelected(['left', 'right'], 'left', false, overlapping), ['c'])

const projectedChildren = new Map([['root', ['fall']], ['fall', ['a']]])
assert.deepEqual(resolveCoursePlanTopicSelection(['root'], treeGoals, projectedChildren).atomicGoalIds, ['a'], 'The authored learner-facing contains projection wins')
assert.deepEqual(setCoursePlanTopicSelected([], 'root', true, treeGoals, projectedChildren), ['root'])
const compositionGoals = new Map(treeGoals)
compositionGoals.set('composition:phase', {
  ...goal('composition:phase', ['fall', 'throw']), tags: ['synthetic:program-unit'],
  extendedData: { syntheticStructureKind: 'compositionView' },
})
assert.deepEqual(setCoursePlanTopicSelected([], 'composition:phase', true, compositionGoals), ['fall', 'throw'], 'Selecting a synthetic structure persists canonical subtree IDs')
assert.deepEqual(setCoursePlanTopicSelected(['composition:phase'], 'b', false, compositionGoals), ['a', 'throw'])
assert.deepEqual(normalizeCoursePlanTopicGoalIds(['composition:phase'], compositionGoals), ['fall', 'throw'], 'An untouched legacy synthetic root is canonicalized before save')
assert.deepEqual(normalizeCoursePlanTopicGoalIds(['fall', 'a', 'composition:phase', 'throw'], compositionGoals), ['fall', 'throw'], 'Canonicalization removes duplicate and subsumed roots')
assert.deepEqual(resolveCoursePlanTopicSelection(
  normalizeCoursePlanTopicGoalIds(['composition:phase'], compositionGoals), compositionGoals,
), resolveCoursePlanTopicSelection(['composition:phase'], compositionGoals), 'Canonicalization preserves the selected atomic scope')
assert.deepEqual(normalizeCoursePlanTopicGoalIds(['left', 'right', 'b', 'left'], overlapping), ['left', 'right'], 'Partially overlapping roots remain represented once each')
assert.deepEqual(normalizeCoursePlanTopicGoalIds(['old-goal', 'fall', 'old-goal'], treeGoals), ['old-goal', 'fall'], 'Normalization preserves unavailable saved roots')
assert.deepEqual(normalizeCoursePlanTopicGoalIds(['composition:phase'], compositionGoals,
  new Map([['composition:phase', ['fall']], ['fall', ['a']]])), ['fall'], 'Normalization uses the current visible subtree rather than canonical hidden descendants')
compositionGoals.set('opaque', { ...goal('opaque'), type: 'cluster', extendedData: { compositionEntryKind: 'goalEntry' } })
compositionGoals.get('composition:phase')!.contains.push('opaque')
assert.deepEqual(normalizeCoursePlanTopicGoalIds(['composition:phase'], compositionGoals), ['fall', 'throw'], 'Opaque projection containers do not become invalid selected children')
assert.deepEqual(normalizeCoursePlanTopicGoalIds([], compositionGoals), [])

assert.deepEqual(resolveCoursePlanTopicSelection(['fall', 'old-goal'], treeGoals), {
  atomicGoalIds: ['a', 'b'], invalidGoalIds: ['old-goal'],
})
assert.deepEqual(setCoursePlanTopicSelected(['fall', 'old-goal'], 'throw', true, treeGoals), ['fall', 'old-goal', 'throw'], 'Unrelated edits retain unavailable saved references')
assert.deepEqual(setCoursePlanTopicSelected(['fall', 'old-goal'], 'old-goal', false, treeGoals), ['fall'], 'An unavailable reference can be explicitly removed')
const broken = index(goal('missing-child', ['missing']), goal('cycle-a', ['cycle-b']), goal('cycle-b', ['cycle-a']))
assert.deepEqual(resolveCoursePlanTopicSelection(['missing-child', 'cycle-a'], broken), { atomicGoalIds: [], invalidGoalIds: ['missing-child', 'cycle-a'] })
assert.equal(buildCoursePlanTopicTree(broken).length, 2, 'Malformed cyclic components cannot recurse forever')

const tree = buildCoursePlanTopicTree(treeGoals)
const fallSearch = filterCoursePlanTopicTree(tree, 'Freier Fall', treeGoals, 'de')
assert.equal(fallSearch.length, 1)
assert.equal(fallSearch[0].goalId, 'root')
assert.equal(fallSearch[0].selectable, false, 'A path-only search ancestor cannot select hidden siblings')
assert.deepEqual(fallSearch[0].children.map((node) => node.goalId), ['fall'])
assert.equal(fallSearch[0].children[0].selectable, true)
assert.deepEqual(fallSearch[0].children[0].children.map((node) => node.goalId), ['a', 'b'], 'A matched topic shows all descendants that its checkbox selects')
assert(fallSearch[0].children[0].children.every((node) => node.selectable))
const heightSearch = filterCoursePlanTopicTree(tree, 'HÖHE', treeGoals, 'de')
assert.equal(heightSearch[0].selectable, false)
assert.equal(heightSearch[0].children[0].selectable, false)
assert.equal(heightSearch[0].children[0].children[0].selectable, true)
assert.deepEqual(filterCoursePlanTopicTree(tree, 'kein treffer', treeGoals, 'de'), [])
assert.deepEqual(filterCoursePlanTopicTree(tree, ' ', treeGoals, 'de'), tree)
assert.deepEqual(resolveCoursePlanTopicSelection(['fall', 'throw'], treeGoals).atomicGoalIds, ['a', 'b', 'c', 'd'], 'Filtering a tree never mutates the selection or original goal index')

function assessment(id: string, coveredGoalIds?: string[], reviewStatus?: string): UiGoal {
  return {
    ...goal(id),
    examData: {
      ...(reviewStatus === undefined ? {} : { reviewStatus }), coveredGoalIds,
      taskContent: 'Aufgabe', solutionContent: 'Lösung',
      scoring: { maxPoints: 2, passingPoints: 2, steps: [{ id: 'step', points: 2, description: 'Bewertung' }] },
    },
  }
}
const tasks = index(...treeGoals.values(), assessment('fall-task', ['a', 'b'], 'released'),
  assessment('combined-task', ['fall', 'throw'], 'released'), assessment('draft-task', ['a'], 'draft'),
  assessment('legacy-task', ['a']), assessment('no-coverage'), assessment('bad-coverage', ['missing']),
  { ...assessment('requires-only'), requires: ['fall'] },
  { ...goal('placeholder'), nodeKind: 'exam', requires: ['fall'] },
)
assert.deepEqual(findCoursePlanMatchingTasks(['fall'], tasks).map((entry) => entry.id), ['fall-task', 'legacy-task'], 'Only explicit, fully covered authored assessments match')
assert.deepEqual(findCoursePlanMatchingTasks(['a'], tasks).map((entry) => entry.id), ['legacy-task'], 'Partial coverage is insufficient')
assert.deepEqual(findCoursePlanMatchingTasks(['root'], tasks).map((entry) => entry.id), ['fall-task', 'combined-task', 'legacy-task'])
assert.deepEqual(findCoursePlanMatchingTasks(['no-coverage', 'draft-task'], tasks).map((entry) => entry.id), ['no-coverage'], 'Direct assessment selection supports legacy tasks but never bypasses release gates')
tasks.get('fall-task')!.examData!.taskContent = ' '
tasks.get('legacy-task')!.examData!.scoring.maxPoints = 0
assert.deepEqual(findCoursePlanMatchingTasks(['fall'], tasks), [], 'Empty task payloads or invalid scoring are not advertised as usable tasks')

const coverageGoals = index(...treeGoals.values(),
  { ...assessment('selected-task', ['a', 'b'], 'released'), requires: ['outside'] },
  assessment('unknown-task'), assessment('unavailable-task', ['missing'], 'released'),
  assessment('overlapping-task', ['fall', 'a'], 'released'), assessment('blocked-task', ['c'], 'draft'))
assert.deepEqual(analyzeCoursePlanTaskCoverage(['a', 'c', 'selected-task'], coverageGoals), {
  topicGoalIds: ['a', 'c'], taskGoalIds: ['selected-task'], coveredGoalIds: ['a', 'b'],
  uncoveredGoalIds: ['c'], additionalGoalIds: ['b'], unknownTaskIds: [], unavailableGoalIds: [],
}, 'Coverage compares both directions, counts assessments separately, and never calls a prerequisite assessed')
const unknownCoverage = analyzeCoursePlanTaskCoverage(['unknown-task', 'unavailable-task', 'blocked-task'], coverageGoals)
assert.deepEqual(unknownCoverage.unknownTaskIds, ['unknown-task', 'unavailable-task', 'blocked-task'])
assert.deepEqual(unknownCoverage.coveredGoalIds, [])
assert.deepEqual(unknownCoverage.unavailableGoalIds, ['missing'])
assert.deepEqual(analyzeCoursePlanTaskCoverage(['fall', 'selected-task', 'overlapping-task'], coverageGoals).coveredGoalIds, ['a', 'b'],
  'Overlapping contains coverage counts each canonical content goal once')
assert.deepEqual(analyzeCoursePlanTaskCoverage(['fall'], coverageGoals).uncoveredGoalIds, ['a', 'b'],
  'Available packages do not count as selected assessment coverage')

// HE-LK places these two content atoms directly in the learner tree. The
// published task also references their canonical parent, which is not visible.
const canonicalPhysics = JSON.parse(readFileSync(new URL(
  '../../../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json', import.meta.url,
), 'utf8')) as SkillLandscape
const physicsReferences = new Map(canonicalPhysics.goals.map((entry) => {
  const converted = convertLearningGoal(entry, { landscapeId: canonicalPhysics.landscapeId })
  return [converted.id, converted] as const
}))
const kinematicsTaskIds = ['a8dc0290-9f80-5763-8943-e16b8d2aa860', 'c5807a37-129e-5df6-8989-482bc7f5683e']
const kinematicsTopics = ['e4b38061-1f28-43ad-8371-a3e7c0e81856', 'd6dc0e02-831d-4894-a61a-852bcc74f147']
const matchingKinematics = new Set(findCoursePlanMatchingTasks(kinematicsTopics, physicsReferences).map(({ id }) => id))
assert(kinematicsTaskIds.every((id) => matchingKinematics.has(id)),
  'both current whole-competence kinematics assessments must be usable candidates in the course planner')
const withdrawnKinematicsCoverageId = '4ab1cf6d-b808-5b86-9291-85df0b9f2496'
assert.deepEqual(physicsReferences.get(withdrawnKinematicsCoverageId)?.examData?.coveredGoalIds, [])
assert.equal(matchingKinematics.has(withdrawnKinematicsCoverageId), false,
  'historical practice with withdrawn coverage must not be advertised as whole-competence evidence')
assert.deepEqual(findCoursePlanMatchingTasks([withdrawnKinematicsCoverageId], physicsReferences).map(({ id }) => id),
  [withdrawnKinematicsCoverageId], 'the historical task remains usable when selected directly')
assert.deepEqual(analyzeCoursePlanTaskCoverage([...kinematicsTopics, ...kinematicsTaskIds], physicsReferences).uncoveredGoalIds, [],
  'the written kinematics packages cover their explicitly mapped model competencies')
// Isolated reference-resolution case: this is not a content review of a
// historical task or evidence that a written answer proves an experiment.
const freeFallClusterId = 'fixture-canonical-wrapper'
const physicsTaskId = 'fixture-wrapper-task'
const physicsContentIds = ['measurement', 'model', 'experiment', 'application', 'transfer']
const wrapperReferences = index(
  ...physicsContentIds.map((id) => goal(id)),
  goal(freeFallClusterId, ['model', 'experiment']),
  assessment(physicsTaskId, ['measurement', 'model', 'experiment', 'application', 'transfer', freeFallClusterId], 'released'),
)
const physicsTargets = new Map([physicsTaskId, ...physicsContentIds].map((id) => [id, wrapperReferences.get(id)!]))
assert.equal(physicsTargets.has(freeFallClusterId), false)
assert.equal(wrapperReferences.get(physicsTaskId)?.examData?.coveredGoalIds?.length, 6)
assert.deepEqual(analyzeCoursePlanTaskCoverage([physicsTaskId], physicsTargets).unknownTaskIds, [physicsTaskId],
  'the projected tree alone cannot resolve an omitted canonical coverage wrapper')
const physicsCoverage = analyzeCoursePlanTaskCoverage([physicsTaskId], physicsTargets, undefined, wrapperReferences)
assert.deepEqual(physicsCoverage.coveredGoalIds, physicsContentIds,
  'six fixture references resolve to five unique, already-visible atoms')
assert.deepEqual(physicsCoverage.unavailableGoalIds, [])
assert.deepEqual(physicsCoverage.unknownTaskIds, [])
assert.deepEqual(findCoursePlanMatchingTasks(physicsContentIds, physicsTargets, undefined, wrapperReferences)
  .map((task) => task.id), [physicsTaskId],
  'matching assessment candidates resolve canonical wrappers through the same target-safe lookup')
assert.deepEqual(resolveCoursePlanReferencedTopics([`physics:${freeFallClusterId}`], physicsTargets, undefined, wrapperReferences), {
  atomicGoalIds: ['model', 'experiment'], invalidGoalIds: [],
}, 'qualified references use the same canonical cluster while retaining visible target IDs')
const partialOutsideReferences = new Map(wrapperReferences)
partialOutsideReferences.set('outside-course', goal('outside-course'))
partialOutsideReferences.set(freeFallClusterId, {
  ...wrapperReferences.get(freeFallClusterId)!,
  contains: [...wrapperReferences.get(freeFallClusterId)!.contains, 'outside-course'],
})
assert.deepEqual(resolveCoursePlanReferencedTopics([freeFallClusterId], physicsTargets, undefined, partialOutsideReferences), {
  atomicGoalIds: [], invalidGoalIds: [freeFallClusterId],
}, 'one hidden atom invalidates the entire fallback reference instead of producing partial coverage')
assert.deepEqual(analyzeCoursePlanTaskCoverage([physicsTaskId], physicsTargets, undefined, partialOutsideReferences).unknownTaskIds,
  [physicsTaskId], 'a partially out-of-scope canonical cluster remains an unknown task mapping')
assert.deepEqual(resolveCoursePlanReferencedTopics(['outside-course'], physicsTargets, undefined, partialOutsideReferences), {
  atomicGoalIds: [], invalidGoalIds: ['outside-course'],
}, 'known canonical text cannot promote an unavailable atom into the course target')
assert(analyzeCoursePlanTaskCoverage([freeFallClusterId, physicsTaskId], physicsTargets, undefined, wrapperReferences)
  .unavailableGoalIds.includes(freeFallClusterId), 'fallback resolution does not make an invisible root selectable')

const projectedReferences = index(goal('visible-root', ['a', 'hidden']), goal('hidden'),
  goal('reference-wrapper', ['visible-root']), goal('cycle-left', ['cycle-right']), goal('cycle-right', ['cycle-left']))
const projectedTargets = index(goal('visible-root', ['a', 'hidden']), { ...goal('a'), requires: ['outside'] })
const projectedEdges = new Map([['visible-root', ['a']]])
assert.deepEqual(resolveCoursePlanReferencedTopics(['visible-root', 'reference-wrapper'], projectedTargets, projectedEdges, projectedReferences), {
  atomicGoalIds: ['a'], invalidGoalIds: [],
}, 'visible cluster references always honor the authoritative projection and never add their hidden canonical siblings or requires')
assert.deepEqual(resolveCoursePlanReferencedTopics(['cycle-left'], projectedTargets, projectedEdges, projectedReferences), {
  atomicGoalIds: [], invalidGoalIds: ['cycle-left'],
}, 'canonical reference cycles terminate and cannot create complete coverage')

{ // The basic and the advanced course have the same sections under other addresses. A plan finds them again when the level changes.
  const at = (course: string, section: string) => `composition:de-he-gym-${course}:structure:${section}`
  const advanced = index(goal(at('chemistry-lk', 'chemistry-lk-acids'), ['a']), goal(at('chemistry-lk', 'q1'), ['b']), goal('a'), goal('b'), goal('fields', ['a']))
  const block = (id: string, chosen: Record<string, unknown>) => ({ id, kind: 'learning', startDate: '2027-01-04', endDate: '2027-01-15', ...chosen }) as never
  const inAdvanced = (...chosen: string[]) => (planBlocksInCourse([block('x', { goalId: chosen[0], goalIds: chosen })], advanced)[0] as { goalId: string; goalIds: string[] })
  assert.deepEqual(inAdvanced(at('chemistry-gk', 'chemistry-gk-acids')).goalIds, [at('chemistry-lk', 'chemistry-lk-acids')])
  assert.deepEqual(inAdvanced(at('chemistry-gk', 'q1')).goalIds, [at('chemistry-lk', 'q1')])
  assert.deepEqual(inAdvanced('a', at('chemistry-lk', 'q1')).goalIds, ['a', at('chemistry-lk', 'q1')], 'what the course has stays as it is')
  assert.deepEqual(inAdvanced(at('chemistry-gk', 'q1'), at('chemistry-lk', 'q1')).goalIds, [at('chemistry-lk', 'q1')], 'two addresses of one section are one topic')
  // What the course does not have keeps its own name: a section, and a goal, which has no place that could be compared.
  for (const gone of [at('chemistry-gk', 'chemistry-gk-aromatics'), 'goal-of-the-basic-course', 'composition:']) assert.deepEqual(inAdvanced(gone), { ...inAdvanced(gone), goalId: gone, goalIds: [gone] })
  // In a course for both levels one section can stand there twice. Then each plan finds its own.
  const both = index(goal(at('both', 'lk-aromatics'), ['a']), goal(at('both', 'gk-aromatics'), ['b']), goal('a'), goal('b'))
  const found = (section: string) => (planBlocksInCourse([block('x', { goalId: at('one', section) })], both)[0] as { goalId: string }).goalId
  assert.deepEqual(['gk-aromatics', 'lk-aromatics'].map(found), [at('both', 'gk-aromatics'), at('both', 'lk-aromatics')])
  // A milestone names its topics in the same way, and free time names none.
  const others = [{ id: 'm', kind: 'milestone', title: 'Klausur', date: '2027-02-01', goalIds: [at('chemistry-gk', 'q1')] }, { id: 'e', kind: 'milestone', title: 'Elternabend', date: '2027-02-02' }, { id: 'b', kind: 'buffer', title: 'Ferien', startDate: '2027-02-08', endDate: '2027-02-12' }] as never[]
  assert.deepEqual(planBlocksInCourse(others, advanced), [{ ...(others[0] as object), goalIds: [at('chemistry-lk', 'q1')] }, others[1], others[2]])
}

{ // The topics of a whole section carry its name. Part of it, or a topic that the course does not have, belongs to no section.
  const atoms = new Map([['part', ['a', 'b', 'c']], ['forces', ['a', 'b']], ['a', ['a']], ['b', ['b']], ['c', ['c']]])
  const sections = ([['a', 'b'], ['b', 'a'], ['forces', 'c'], ['a', 'forces'], ['a', 'c'], ['a', 'gone'], ['a'], []] as const).map((goalIds) => sectionOfTopics(goalIds, atoms))
  assert.deepEqual(sections, ['forces', 'forces', 'part', 'forces', undefined, undefined, undefined, undefined])
}

console.log('coursePlanTopicSelection tests passed')
