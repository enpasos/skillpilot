// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { prepareLandscapeEntries } from '../src/hooks/useLandscapes'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import { placeLearnerTreeUnits } from '../src/utils/catalogUnitsByRule'
import { applyCompositionViewProjection } from '../src/utils/compositionViewRuntime'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../src/utils/curriculumDisplay'
import { buildLearnerUnitMapProjection } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildLearnerNavigationProjection } from '../src/utils/learnerTreeProjection'
import { buildCanonicalFocusScope } from '../src/utils/plannedScope'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'

// Like /closure?lang=en, only the catalog titles change. Both sessions use the same matched view.
const goal = (id: string, title = id, contains: string[] = []): LearningGoal => ({
  id, title, description: title, requires: [], contains, tags: id === 'root' ? ['root'] : [], weight: 1,
  dimensionTags: { phase: 'GLOBAL', framework: 'fixture', demandLevel: 'AB2', processCompetencies: [], guidingIdeas: [] },
})
const catalog = (title: string): SkillLandscape => ({
  landscapeId: 'physics', title, subject: 'Physik', description: '', locale: 'de-DE',
  goals: [goal('root', title, ['a', 'b', 'outside']), goal('a'), goal('b'), goal('outside')],
})
const section = (id: string) => `composition:course:structure:${id}`
const stage = { kind: 'structure', id: 'upper', label: 'Sekundarstufe II (GK)',
  children: [{ kind: 'goalEntry', goalId: 'a' }] }
const subject = { kind: 'structure', id: 'subject', label: 'Physik', children: [stage] }
const view = { landscapeId: 'physics', viewId: 'course', scope: { schoolForm: 'Gymnasium' }, rootNodes: [subject] }
const bilingual = { ...view, rootNodes: [{ ...subject, labelEn: 'Physics', children: [{ ...stage, labelEn: 'Upper Secondary' }] }] }
const snapshot = JSON.stringify(bilingual)

function project(language: 'en' | 'de', rawView: unknown) {
  const source = prepareLandscapeEntries([catalog(language === 'en' ? 'Physics' : 'Physik')])
  const projected = applyCompositionViewProjection(source, rawView, language)
  const { entries, shownSectionAbove } = placeLearnerTreeUnits(projected, {
    learnerSourceEntries: source, catalogUnitLandscapeIds: [], materials: [], language,
  })
  const goals = new Map(entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const navigation = buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
  return { ...navigation, source, goals, projected, shownSectionAbove }
}

for (const [language, raw, expected] of [
  ['en', bilingual, 'Upper Secondary'], ['en', view, stage.label], ['de', bilingual, stage.label],
] as const) {
  const { goals, source, projected, childrenByParent, shownSectionAbove } = project(language, raw)
  assert.deepEqual(childrenByParent.get('root'), [section('upper')], 'one subject row with the original stage ID')
  assert.equal(goals.get('root')?.title, language === 'en' ? 'Physics' : 'Physik')
  assert.equal(goals.get(section('upper'))?.title, expected)
  assert.equal(goals.get(section('upper'))?.description, expected)
  const map = buildLearnerUnitMapProjection({ rootGoals: [goals.get('root')!], goalIndexAll: goals,
    visibleGoalIds: new Set(['root', section('upper'), 'a']), visibleChildrenByParent: childrenByParent,
    canonicalGoalIndexAll: new Map(source[0].goals.map(goal => [goal.id, goal])), units: new Map([[section('upper'), { key: 'upper' }]]) })
  assert.equal(map.entries[section('upper')].title, expected)

  const alias = section('subject')
  assert.equal(shownSectionAbove.get(alias), 'root', 'a previously addressable subject section opens the subject')
  const focus = buildCanonicalFocusScope(['root'], goals, source, new Set([alias]))
  assert(focus.has('a') && !focus.has('outside'), 'the saved view focus still covers only its projected children')
  assert(buildCanonicalFocusScope(['root'], goals, source).has('outside'), 'a catalog focus keeps its canonical scope')
  if (language === 'de') assert.deepEqual(projected, applyCompositionViewProjection(source, raw))
}
assert.equal(JSON.stringify(bilingual), snapshot)
const trainer = applyCompositionViewProjection(prepareLandscapeEntries([catalog('Physics')]), bilingual)
assert.equal(trainer[0].goals.find(goal => goal.id === section('upper'))?.title, stage.label)

// The second collapse handles multiple roots. Identical translated titles do not make a section a subject alias.
const sibling = { ...stage, id: 'other', label: 'Experiment', labelEn: 'Physics', children: [{ kind: 'goalEntry', goalId: 'b' }] }
const multi = project('en', { ...view, rootNodes: [{ ...subject, labelEn: '  ' }, sibling] })
assert.deepEqual(multi.childrenByParent.get('root'), [section('upper'), section('other')])
assert.equal(multi.targetByAlias.get(section('subject')), 'root')
assert.deepEqual(multi.childrenByAlias.get(section('subject')), [section('upper')])
assert.equal(multi.goals.get(section('subject'))?.title, 'Physik')
assert.equal(multi.goals.get(section('other'))?.title, 'Physics')

// A declared root keeps its own address, even when it has a different English name from the catalog.
const declared = project('en', { ...view, viewFormatVersion: '1.4', rootNodes: [{ ...subject, labelEn: 'Physics course',
  learningUnit: { promise: 'Bewegungen messen', promiseEn: 'Measure motion', revision: '1' } }] })
assert.equal(declared.goals.get(section('subject'))?.title, 'Physics course')
assert.equal(declared.targetByAlias.get(section('subject')), 'root')
assert(!declared.shownSectionAbove.has(section('subject')))
assert.deepEqual(declared.childrenByParent.get('root'), [section('upper')])

// The overview groups subjects. Its catalog field "subject" is not a subject heading.
const overview = { ...catalog('Gymnasium (DE)'), landscapeId: CANONICAL_GYMNASIUM_ROOT_ID, subject: 'Gymnasium (Deutschland)' }
const overviewView = { ...view, landscapeId: overview.landscapeId, rootNodes: [{ ...subject, label: overview.title }] }
const overviewEntries = prepareLandscapeEntries([overview])
assert.deepEqual(applyCompositionViewProjection(overviewEntries, overviewView, 'en'),
  applyCompositionViewProjection(overviewEntries, overviewView, 'de'))
console.log('Cockpit section titles, subject rows and focus scopes passed.')
