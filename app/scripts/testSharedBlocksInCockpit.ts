// SPDX-License-Identifier: Apache-2.0
/**
 * A course can teach whole blocks of another subject (Politics and Economics teaches half of Economics). The Cockpit must
 * show them in every course that teaches them: for a learner who chose one of the two subjects, although the other one
 * then has no tree of its own, and for a learner of both, on the map as well. The backend has its own check of the same
 * rule (`SharedBuildingBlockIntegrationTest`).
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SkillLandscape } from '../src/landscapeTypes'
import { mapEntryPath } from '../src/components/learningUnitMap/mapEntryPath'
import { prepareLandscapeEntries, type LandscapeEntry } from '../src/hooks/useLandscapes'
import { normalizeCompositionView } from '../src/utils/authoring/compositionViewAuthoring'
import { placeLearnerTreeUnits } from '../src/utils/catalogUnitsByRule'
import { applyCompositionViewProjection } from '../src/utils/compositionViewRuntime'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../src/utils/curriculumDisplay'
import { createLearnerUnitMapCache, learnerMapSubjectFilter, learnerUnitMapSubjectIds } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { filterLearnerUnitMapToSubjects, type LearnerUnitMapFixture } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildLearnerNavigationProjection } from '../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { readSchoolCourse } from './generateSchoolBuildingBlockStatus'
import { readUnitMapMaterials } from './lib/unitLearningMaterialCatalog'

const gymnasium = fileURLToPath(new URL('../../curricula/DE/Gymnasium/', import.meta.url))
const read = (path: string) => JSON.parse(readFileSync(join(gymnasium, path), 'utf8'))
const materials = readUnitMapMaterials(fileURLToPath(new URL('../../curricula', import.meta.url)))
const politics = 'politik-und-wirtschaft', economics = 'wirtschaft'
const catalogs = Object.fromEntries([[politics, 'POLITIKWIRTSCHAFT'], [economics, 'WIRTSCHAFT']].map(([subject, name]) =>
  [subject, read(`canonical/DE_DEU_S_GYM_CANONICAL_${name}.de.json`) as SkillLandscape]))
const delivered = prepareLandscapeEntries(structuredClone(Object.values(catalogs)))
const canonicalGoals = new Map(delivered.flatMap(entry => entry.goals).map(goal => [goal.id, goal] as const))
const course = readSchoolCourse(politics)

type Course = readonly [subject: string, view: string]
const view = ([subject, name]: Course) => normalizeCompositionView(read(`composition-views/${subject}/${name}.view.json`))

/** What the Cockpit does with the delivered catalogs of a learner (`useAppCore`, `LearnerView`, the map). */
function cockpit(courses: readonly Course[], signedIn = false) {
  const views = courses.map(view)
  const targets = (nodes: ReturnType<typeof view>['rootNodes']): string[] => nodes.flatMap(node =>
    node.kind === 'structure' ? targets(node.children) : node.kind === 'goalEntry' && node.projectionRole !== 'prerequisiteOnly' ? [node.goalId] : [])
  const chosen = new Set(views.flatMap(item => targets(item.rootNodes)))
  // The backend names the targets of each catalog, also those of a subject the learner did not choose.
  const sources: LandscapeEntry[] = !signedIn ? delivered : delivered.map(entry => {
    const goalIds = entry.goals.flatMap(goal => chosen.has(goal.id) ? [goal.id] : [])
    return { ...entry, meta: { ...entry.meta, personalCurriculumProjection: { revision: 'atomic-prerequisite-learning-v1' as const,
      rootLandscapeId: CANONICAL_GYMNASIUM_ROOT_ID, scopeRevision: 'shared-blocks', seedAtomicGoalIds: goalIds, targetGoalIds: goalIds, requiredByPaths: {} } } }
  })
  const own = views.map(item => sources.find(entry => entry.meta.landscapeId === item.landscapeId)!)
  const tree = placeLearnerTreeUnits(views.reduce<LandscapeEntry[]>((entries, item) => applyCompositionViewProjection(entries, item, 'de', sources), own),
    { catalogUnitLandscapeIds: [], learnerSourceEntries: sources, language: 'de', materials })
  const goals = new Map(tree.entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal] as const))
  const navigation = buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
  const roots = own.map(entry => [...goals.values()].find(goal => goal.tags?.includes('root') && goal.landscapeId === entry.meta.landscapeId)!)
  const visible = new Set<string>()
  const show = (id: string) => {
    if (visible.has(id) || !goals.has(id)) return
    visible.add(id)
    navigation.childrenByParent.get(id)?.forEach(show)
  }
  roots.forEach(root => show(root.id))
  const { fixture } = createLearnerUnitMapCache()({ rootGoals: roots, goalIndexAll: navigation.navigationGoals, canonicalGoalIndexAll: canonicalGoals,
    visibleGoalIds: visible, visibleChildrenByParent: navigation.childrenByParent, useRawGoalTitles: true, landscapeSources: sources, language: 'de', materials }, null)
  const covered = new Set(learnerUnitMapSubjectIds(sources, navigation.navigationGoals))
  const map = (...hidden: string[]) => filterLearnerUnitMapToSubjects(fixture, new Set(learnerMapSubjectFilter(
    fixture.subjectIds.filter(id => covered.has(id)), hidden.map(subject => catalogs[subject].landscapeId), sources).shown))
  return { goals, visible, fixture, map }
}
const boardsOf = (map: LearnerUnitMapFixture, goalId: string) => Object.values(map.entries).filter(entry => entry.children?.includes(goalId)).map(entry => entry.id)
const boards = (map: LearnerUnitMapFixture) => Object.values(map.entries).filter(entry => entry.kind === 'unit').sort((a, b) => a.id < b.id ? -1 : 1)
  .map(entry => ({ id: entry.id, title: entry.title, children: entry.children, subjects: entry.subjects,
    relations: (map.scopeRelations?.[entry.id] ?? []).map(({ source, target, kind, unitOrder, backward }) => [source, target, kind, unitOrder, backward].join(' ')).sort() }))

// 1. Politics and Economics alone, as a visitor and signed in: every goal of the cut stands in its own block, in the tree and on the map.
let checked = 0, shared = 0
for (const [name, levels] of [['de-de-gym-seki-politics-economics', 'I'], ['de-de-gym-sekii-politics-economics-gk', 'EG'], ['de-de-gym-sekii-politics-economics-lk', 'EGLX']] as const) {
  for (const signedIn of [false, true]) {
    const { goals, fixture, map } = cockpit([[politics, name]], signedIn)
    assert.deepEqual(fixture.findings, [], `${name}: a clean map`)
    assert(![...goals.values()].some(goal => goal.personalCurriculumProjection?.presentationOnly), `${name}: no goal is left over for the folder of foundations`)
    const shown = map()
    for (const block of course.blocks.filter(item => levels.includes(item.level))) for (const goalId of [...block.goalIds, ...(block.taskId ? [block.taskId] : [])]) {
      const section = `composition:${name}:structure:${block.id}`
      assert(goals.get(section)?.contains.includes(goalId), `${name}: the tree shows ${goalId} in “${block.title}”`)
      assert.deepEqual(boardsOf(shown, goalId), [section], `${name}: the map shows ${goalId} in “${block.title}”`)
      checked++
      if (canonicalGoals.get(goalId)!.landscapeId !== catalogs[politics].landscapeId) shared++
    }
    for (const entry of Object.values(shown.entries)) assert.deepEqual(entry.places, undefined, `${name}: with one course every goal has one place`)
  }
}
assert(shared > 500, 'the course teaches many blocks of Economics')

// 2. A learner of both subjects sees both courses whole, whichever comes first. With one subject hidden the other looks as if it were alone.
let double = 0
for (const pair of [
  [[politics, 'de-de-gym-seki-politics-economics'], [economics, 'de-de-gym-seki-economics']],
  [[politics, 'de-he-gym-sekii-politics-economics-gk'], [economics, 'de-he-gym-sekii-economics-lk']],
] as const) {
  const alone = new Map(pair.map(item => [item[0], cockpit([item])] as const))
  for (const courses of [pair, [pair[1], pair[0]]]) {
    const { goals, visible, fixture, map } = cockpit(courses)
    assert.deepEqual(fixture.findings, [], 'both courses: a clean map')
    for (const [subject] of courses) {
      const other = courses.find(item => item[0] !== subject)![0]
      const single = alone.get(subject)!
      for (const id of single.visible) assert(visible.has(id), `${subject}: the tree of both courses holds ${id}`)
      assert.deepEqual(boards(map(other)), boards(single.map()), `${subject} beside ${other}: the same boards as alone`)
      // With both shown, the boards of the course hold the same goals; an arrow can also come from the other course.
      const both = new Map(boards(map()).map(board => [board.id, board]))
      for (const board of boards(single.map())) {
        assert.deepEqual(both.get(board.id)?.children, board.children, `${subject}: “${board.title}” beside the other course`)
        assert.deepEqual(both.get(board.id)?.subjects, board.subjects, `${subject}: “${board.title}” keeps the colour of its course`)
      }
    }
    for (const entry of Object.values(map().entries)) for (const place of entry.places ?? []) {
      double++
      assert.equal(goals.get(place.boardId)?.landscapeId, place.subject, 'a place belongs to the course of its board')
      assert.equal(mapEntryPath(map(), entry.id, place.boardId)?.at(-2), place.boardId, 'a reader who stands before the goal stays on this board')
    }
  }
}
assert(double > 200, 'many goals stand in both courses')
console.log(`Shared blocks in the Cockpit: ${checked} places of one course (${shared} from Economics), ${double} places of goals that two courses teach.`)
process.exit(0)
