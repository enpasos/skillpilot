// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import {
  mathDurationViewSha256, replayMathCoursePrerequisites, replayMathDurationStagePlacements,
  type MathCoursePrerequisiteDelta, type MathDurationStagePlacementPolicy,
} from './mathDurationStagePlacementPolicy'

const base = { viewId: 'duration-policy-fixture', rootNodes: [
  { kind: 'structure', id: 'year8', children: [{ kind: 'goalEntry', goalId: 'algebra' }] },
] }
const expected = { viewId: base.viewId, rootNodes: [
  { kind: 'structure', id: 'year8', children: [
    { kind: 'goalEntry', goalId: 'algebra' }, { kind: 'goalEntry', goalId: 'assessment' },
  ] },
] }
const policy: MathDurationStagePlacementPolicy = {
  schemaVersion: 1, canonicalSha256WithoutLearningUnitLayer: 'canonical-fixture',
  nodes: { assessment: { kind: 'goalEntry', goalId: 'assessment' } },
  views: [{ fileName: 'fixture.view.json', viewId: base.viewId,
    generatedSha256: mathDurationViewSha256(base), resultSha256: mathDurationViewSha256(expected),
    operations: [{ parentId: 'year8', index: 1, deleteCount: 0, insertNodeKeys: ['assessment'] }],
  }],
}
const replay = (p = policy, v = base, canonical = 'canonical-fixture', file = 'fixture.view.json') =>
  replayMathDurationStagePlacements(v, file, canonical, p)
const original = structuredClone({ base, policy })
assert.deepEqual(replay(), expected)
assert.deepEqual({ base, policy }, original, 'Replay must not mutate its source or policy')
let negatives = 0
const rejects = (edit: (p: MathDurationStagePlacementPolicy) => void, pattern: RegExp) => {
  const p = structuredClone(policy); edit(p); assert.throws(() => replay(p), pattern); negatives++
}
rejects(p => { p.schemaVersion = 2 }, /policy input/)
assert.throws(() => replay(policy, base, 'changed-canonical'), /policy input/); negatives++
assert.throws(() => replay(policy, base, 'canonical-fixture', 'other.view.json'), /Missing or duplicate/); negatives++
rejects(p => { p.views.push(structuredClone(p.views[0])) }, /Missing or duplicate/)
rejects(p => { p.views[0].viewId = 'wrong-view' }, /Missing or duplicate/)
assert.throws(() => replay(policy, { ...base, rootNodes: [] }), /before stage placements/); negatives++
rejects(p => { p.views[0].operations[0].parentId = 'absent' }, /Invalid stage-placement parent/)
rejects(p => { p.views[0].operations[0].index = -1 }, /Invalid stage-placement splice/)
rejects(p => { p.views[0].operations[0].index = 0.5 }, /Invalid stage-placement splice/)
rejects(p => { p.views[0].operations[0].deleteCount = 2 }, /Invalid stage-placement splice/)
rejects(p => { p.views[0].operations[0].insertNodeKeys = ['absent'] }, /Unknown stage-placement node/)
rejects(p => { p.views[0].resultSha256 = 'wrong-result' }, /stage-placement result/)
// The published calendar predates the new prerequisites. Only the replay copy
// may recover the old graph, and its complete predecessor digest must match.
const stochasticsDeck = { goalId: 'ffbdd7a9-45c6-54f1-988c-58256ca05eeb',
  previousRequires: ['858113c5-e53b-57bb-b01f-ba95c3ddcb6f'] }
const linearAlgebraDeck = { goalId: 'bd55594a-3e06-5097-8324-4f2f1349fd2a',
  previousRequires: ['b9bbd2a8-1379-5ffb-817f-41467d48abef'] }
const dimensions = 'f4df008d-fcd4-5ba3-821b-2ee8bd8a1180'
const originalText = { description: 'Prüfen', descriptionEn: 'Check' }
const busModel = '0c44524c-f617-5076-8acf-729cd5515c14'
const introId = '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'
const outlook = (value: string) => ({
  learningOutlook: value, learningOutlookEn: value, practicalContextsEn: [value],
  entryGoalIds: [value], milestoneGoalIds: [value],
})
const intro = (prior: boolean) => ({ id: introId, semanticKind: 'orientation', extendedData: {
  orientationOutlook: { paths: [{ id: 'change', ...outlook(prior ? 'old' : 'new') }] },
} })
const harmonic = { id: '2f4b2db0-c4e6-5229-bc51-6b6f189b21e3', type: 'atomic', nodeKind: 'exam',
  examData: { reviewStatus: 'released', points: 12 } }
const rootId = 'c01b1ce9-a667-4a46-b251-ec33ae602b15'
const subject = (prior: boolean) => ({ id: rootId, type: 'cluster', contains: prior ? ['cluster'] : ['cluster', harmonic.id] })
const coursePins = (catalog: { goals: { id: string }[] }) => {
  const before = catalog.goals.slice(0, -1).map(goal => goal.id === rootId ? subject(true) : goal)
  return {
    currentCatalogSha256WithoutLearningUnits: mathDurationViewSha256(catalog),
    harmonicAssessmentSha256: mathDurationViewSha256(harmonic),
    beforeHarmonicAssessmentSha256WithoutLearningUnits: mathDurationViewSha256({ goals: before }),
    beforeOutlookSha256WithoutLearningUnits: mathDurationViewSha256({
      goals: before.map(goal => goal.id === introId ? intro(true) : goal),
    }),
  }
}
const lesson = (requires: string[], jurisdiction = ['DE-BY', 'DE-HE'], deck: string[] = [], prior = false) => ({ goals: [
  { id: 'lesson', type: 'atomic', requires },
  { id: 'prism', type: 'atomic', applicability: { jurisdiction: [...jurisdiction] } },
  { id: 'cluster', contains: ['prism'], applicability: { jurisdiction: [...jurisdiction] } },
  { id: dimensions, type: 'atomic', ...(prior ? originalText : { description: 'Einheiten prüfen', descriptionEn: 'Check units' }) },
  { id: busModel, type: 'atomic', nodeKind: 'exam', examData: { points: 2 },
    requires: prior ? ['model'] : ['model', 'check'] },
  { id: linearAlgebraDeck.goalId, type: 'atomic', nodeKind: 'memory',
    requires: prior ? linearAlgebraDeck.previousRequires : [] },
  { id: stochasticsDeck.goalId, type: 'atomic', nodeKind: 'memory', requires: deck },
  subject(prior), intro(prior), ...(prior ? [] : [harmonic]),
] })
const live = lesson(['new'])
const earlier = lesson(['old'], ['DE-HE'], stochasticsDeck.previousRequires, true)
const delta = {
  ...coursePins(live),
  previousOrientationByPathId: { change: outlook('old') },
  previousCatalogSha256WithoutLearningUnits: mathDurationViewSha256(earlier),
  previousRequiresByGoalId: { lesson: ['old'] },
  bavarianPrism: { goalId: 'prism', clusterId: 'cluster' },
  previousDescriptionsByGoalId: { [dimensions]: originalText },
  addedAssessmentRequiresByGoalId: { [busModel]: ['check'] },
  stochasticsDeck, linearAlgebraDeck,
}
assert.deepEqual(replayMathCoursePrerequisites(live, delta), earlier)
assert.deepEqual(live, lesson(['new']))
// Even after re-pinning the live catalog, no other tail, parent, task body or prior edit is allowed.
const prefix = live.goals.slice(0, -3)
const root = subject(false)
for (const tail of [
  [root, harmonic, intro(false)], [root, intro(false)], [root, intro(false), harmonic, harmonic],
  [{ ...root, contains: [harmonic.id, 'cluster'] }, intro(false), harmonic],
  [{ ...root, contains: [...root.contains, harmonic.id] }, intro(false), harmonic],
  [{ ...root, id: 'other' }, intro(false), harmonic],
  [root, intro(false), { ...harmonic, examData: { ...harmonic.examData, points: 11 } }],
  [root, intro(false), { ...harmonic, examData: { ...harmonic.examData, reviewStatus: 'draft' } }],
  [root, intro(false), { id: 'extra' }, harmonic],
]) {
  const changed = { goals: [...prefix, ...tail] }
  assert.throws(() => replayMathCoursePrerequisites(changed, {
    ...delta, currentCatalogSha256WithoutLearningUnits: mathDurationViewSha256(changed),
  }), /harmonic assessment/)
  negatives++
}
assert.throws(() => replayMathCoursePrerequisites(live, {
  ...delta, beforeHarmonicAssessmentSha256WithoutLearningUnits: 'wrong',
}), /harmonic assessment does not restore/); negatives++
const foreignIntro = intro(false)
foreignIntro.extendedData.orientationOutlook.paths[0].entryGoalIds = ['other']
assert.throws(() => replayMathCoursePrerequisites({
  goals: [...live.goals.slice(0, -2), foreignIntro, harmonic],
}, delta), /Unreviewed/); negatives++
const invalidOutlooks: MathCoursePrerequisiteDelta['previousOrientationByPathId'][] = [
  { other: outlook('old') }, { change: { ...outlook('old'), title: 'other' } },
  { change: { ...outlook('old'), milestoneGoalIds: ['other'] } },
]
for (const previousOrientationByPathId of invalidOutlooks) {
  assert.throws(() => replayMathCoursePrerequisites(live, { ...delta, previousOrientationByPathId }),
    /course outlook/); negatives++
}
assert.throws(() => replayMathCoursePrerequisites(live, {
  ...delta, beforeOutlookSha256WithoutLearningUnits: 'wrong',
}), /course outlook does not restore/); negatives++
for (const change of [{ goalId: 'lesson' }, { previousRequires: ['other'] }]) {
  assert.throws(() => replayMathCoursePrerequisites(live, {
    ...delta, linearAlgebraDeck: { ...linearAlgebraDeck, ...change },
  }), /deck predecessor/)
  negatives++
  assert.throws(() => replayMathCoursePrerequisites(live, {
    ...delta, stochasticsDeck: { ...stochasticsDeck, ...change },
  }), /deck predecessor/)
  negatives++
}
const changedTitle = { ...originalText, title: 'other' }
for (const [id, text] of [
  ['lesson', originalText], [dimensions, changedTitle],
  [dimensions, { ...originalText, descriptionEn: 'Check units' }],
] as const) {
  assert.throws(() => replayMathCoursePrerequisites(live, {
    ...delta, previousDescriptionsByGoalId: { [id]: text },
  }), /Invalid Mathematics course description/)
  negatives++
}
const invalidAssessmentChanges: Record<string, string[]>[] = [
  { lesson: ['new'] }, { [busModel]: ['model'] }, { [busModel]: [] },
]
for (const addedAssessmentRequiresByGoalId of invalidAssessmentChanges) {
  assert.throws(() => replayMathCoursePrerequisites(live, { ...delta, addedAssessmentRequiresByGoalId }),
    /Invalid Mathematics assessment prerequisite/)
  negatives++
}
const stillRequired = lesson(['new'], undefined, stochasticsDeck.previousRequires)
assert.throws(() => replayMathCoursePrerequisites(stillRequired, {
  ...delta, ...coursePins(stillRequired),
}), /deck predecessor/); negatives++
assert.throws(() => replayMathCoursePrerequisites(live, {
  ...delta, bavarianPrism: { ...delta.bavarianPrism, clusterId: 'lesson' },
}), /prism hierarchy/); negatives++
const missingBavaria = lesson(['new'], ['DE-HE'])
assert.throws(() => replayMathCoursePrerequisites(missingBavaria, {
  ...delta, ...coursePins(missingBavaria),
}), /prism applicability/); negatives++
assert.throws(() => replayMathCoursePrerequisites(lesson(['drift']), delta), /Unreviewed/); negatives++
const invalidChanges: Record<string, string[]>[] = [{ lesson: ['wrong'] }, { lesson: ['new'] }, { absent: ['old'] }, {}]
for (const previousRequiresByGoalId of invalidChanges) {
  assert.throws(() => replayMathCoursePrerequisites(live, { ...delta, previousRequiresByGoalId }),
    /Invalid Mathematics course|do not restore/)
  negatives++
}
const task = { goals: [{ ...live.goals[0], examData: {} }, root, intro(false), harmonic] }
assert.throws(() => replayMathCoursePrerequisites(task, {
  ...delta, ...coursePins(task),
}), /Invalid Mathematics course/); negatives++
// Pinning a changed result cannot bypass the caller's existing strict compiler.
// This helper only transports authored tree operations; it does not approve goals.
console.log(`Mathematics duration stage-placement replay passed: immutable successful replay and ${negatives} fail-closed cases.`)
