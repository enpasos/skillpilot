// SPDX-License-Identifier: Apache-2.0
// Read the base and candidate data through the same Cockpit projection. Defaults only.
// Run from the repository root. No historical client or stored learner session is involved.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { getLearningScopeRelations } from '../../../../../../app/src/components/learningUnitMap/scopeRelations.ts'
import { prepareLandscapeEntries, type LandscapeEntry } from '../../../../../../app/src/hooks/useLandscapes.ts'
import type { SkillLandscape } from '../../../../../../app/src/landscapeTypes.ts'
import { collectCompositionProjectionRoleGoalIds, type CompositionView } from '../../../../../../app/src/utils/authoring/compositionViewAuthoring.ts'
import { placeLearnerTreeUnits } from '../../../../../../app/src/utils/catalogUnitsByRule.ts'
import { applyCompositionViewProjection } from '../../../../../../app/src/utils/compositionViewRuntime.ts'
import { courseOfTaskRule, tasksOutsideCourse } from '../../../../../../app/src/utils/courseTaskScope.ts'
import { goalMatchesFilters } from '../../../../../../app/src/utils/goalFilters.ts'
import { deriveLearnerUnitMapPreview } from '../../../../../../app/src/utils/learnerNavigation/learnerUnitMapPreview.ts'
import { buildLearnerUnitMapProjection, filterLearnerUnitMapToSubjects } from '../../../../../../app/src/utils/learnerNavigation/learnerUnitMapProjection.ts'
import { buildLearnerNavigationProjection } from '../../../../../../app/src/utils/learnerTreeProjection.ts'
import { buildDirectChildrenMap } from '../../../../../../app/src/utils/treeProjectionRuntime.ts'

const base = '245d888b522edd931b983db93230519e175687d8'
const root = 'curricula/DE/Gymnasium/'
type Offering = { doc: SkillLandscape; view: CompositionView }

function project(sources: LandscapeEntry[], selected: Offering[]) {
  const index = new Map(sources.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const roots = new Map(sources.map(entry =>
    [entry.meta.landscapeId, entry.goals.find(goal => goal.tags?.includes('root'))!.id]))
  const paths = new Map<string, string[]>()
  const excluded = new Set<string>()
  for (const { view, doc } of selected) {
    const { courseProfile, jurisdiction, durationModel } = view.scope
    const filters = [courseProfile, jurisdiction, durationModel].filter((s): s is string => !!s)
    const goals = sources.find(entry => entry.meta.landscapeId === doc.landscapeId)!.goals
    for (const id of tasksOutsideCourse(goals, courseOfTaskRule(doc, courseProfile, jurisdiction))) excluded.add(id)
    const { targetGoalIds } = collectCompositionProjectionRoleGoalIds(view.rootNodes, index, roots)
    for (const id of targetGoalIds) {
      const goal = index.get(id)!
      if (!excluded.has(id) && !goal.contains.length && goal.type !== 'cluster' && goalMatchesFilters(goal, filters)) {
        paths.set(id, [id])
      }
    }
  }
  // With the checked atomic normal form, breadth-first expansion also gives each preparation a witness path.
  for (const [id, path] of paths) {
    for (const ref of index.get(id)!.requires) {
      const need = ref.split(':').at(-1)!
      assert.equal(index.get(need)?.contains.length, 0, ref)
      if (!excluded.has(need) && !paths.has(need)) paths.set(need, [...path, need])
    }
  }
  const subjects = new Set(selected.map(item => item.doc.landscapeId))
  const source = sources.map(entry => {
    const matched = entry.goals.map(goal => goal.id).filter(id => paths.has(id))
    const goals = subjects.has(entry.meta.landscapeId) ? entry.goals : entry.goals.filter(goal => paths.has(goal.id))
    const projection = {
      revision: 'atomic-prerequisite-learning-v1' as const, scopeRevision: 'phase-0',
      rootLandscapeId: 'a0e13c56-c25f-4742-9272-3a1a603ee52e', targetGoalIds: matched,
      seedAtomicGoalIds: matched.filter(id => paths.get(id)!.length === 1),
      requiredByPaths: Object.fromEntries(matched.filter(id => paths.get(id)!.length > 1).map(id => [id, paths.get(id)!])),
    }
    return { ...entry, goals, meta: { ...entry.meta, personalCurriculumProjection: projection } }
  }).filter(entry => entry.goals.length > 0)

  const composed = selected.reduce<LandscapeEntry[]>((entries, item) =>
    applyCompositionViewProjection(entries, item.view), source)
  const tree = placeLearnerTreeUnits(composed, { catalogUnitLandscapeIds: [], learnerSourceEntries: source, language: 'de' })
  const goals = new Map(tree.entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const { childrenByParent, navigationGoals } = buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
  const rootGoals = [...navigationGoals.values()].filter(goal => goal.tags?.includes('root'))
  const visibleGoalIds = new Set(rootGoals.map(goal => goal.id))
  for (const id of visibleGoalIds) for (const child of childrenByParent.get(id) ?? []) visibleGoalIds.add(child)
  const input = { rootGoals, goalIndexAll: navigationGoals, visibleGoalIds, visibleChildrenByParent: childrenByParent,
    canonicalGoalIndexAll: index }
  const preview = deriveLearnerUnitMapPreview({ ...input, landscapeSources: source })
  const map = buildLearnerUnitMapProjection({ ...input, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  const fixture = filterLearnerUnitMapToSubjects(map, subjects)
  const boards = new Set<string>()
  const backwards = []
  const pending = new Set([fixture.rootId])
  for (const id of pending) {
    const children = fixture.entries[id].children
    if (!children?.length) continue
    boards.add(id)
    for (const edge of getLearningScopeRelations(fixture, id)) {
      if (edge.backward) backwards.push([id, edge.source, edge.target, edge.provenance])
    }
    for (const child of children) pending.add(child)
  }
  return { view: selected.map(item => item.view.viewId).join('|'), boards: [...boards].sort(),
    backwards, diagnostics: fixture.findings }
}

function measure(commit?: string) {
  function read<T>(path: string): T {
    return JSON.parse(commit ? execFileSync('git', ['show', commit + ':' + path],
      { maxBuffer: 40e6, encoding: 'utf8' }) : readFileSync(path, 'utf8'))
  }
  const groups = ['mathematik', 'physik'].map(subject => {
    const dir = root + 'composition-views/' + subject + '/'
    const doc = read<SkillLandscape>(root + 'canonical/DE_DEU_S_GYM_CANONICAL_' + subject.toUpperCase() + '.de.json')
    const names = commit ? execFileSync('git', ['ls-tree', '--name-only', commit + ':' + dir.slice(0, -1)],
      { encoding: 'utf8' }).trim().split('\n') : readdirSync(dir)
    const offerings = names.filter(name => /^de-he-.*\.view\.json$/.test(name)).sort()
      .map(name => ({ doc, view: read<CompositionView>(dir + name) }))
    assert(offerings.length)
    return { doc, offerings }
  })
  const sources = prepareLandscapeEntries(groups.map(group => structuredClone(group.doc)))
  const result = groups.flatMap(group => group.offerings.map(item => project(sources, [item])))
  for (const math of groups[0].offerings) for (const physics of groups[1].offerings) {
    if (math.view.scope.stage === physics.view.scope.stage && math.view.scope.durationModel === physics.view.scope.durationModel) {
      result.push(project(sources, [math, physics]))
    }
  }
  return result
}

const before = measure(base)
const after = measure()
assert.deepEqual(after, before, 'Inspect changed boards, backflows and witnesses before recording a new comparison')
console.log({ combinations: after.length, boards: after.reduce((n, item) => n + item.boards.length, 0),
  backflows: after.reduce((n, item) => n + item.backwards.length, 0),
  diagnostics: after.reduce((n, item) => n + item.diagnostics.length, 0),
  digest: createHash('sha256').update(JSON.stringify(after)).digest('hex') })
