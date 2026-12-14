// SPDX-License-Identifier: Apache-2.0
// Read the base and candidate data through the same Cockpit projection. Defaults only.
// Run from the repository root. No historical client or stored learner session is involved.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { getLearningScopeRelations } from '../../../../../../app/src/components/learningUnitMap/scopeRelations.ts'
import type { LearningMapRequirement, MapPracticeMaterial } from '../../../../../../app/src/components/learningUnitMap/types.ts'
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

const physicsReview = process.argv.includes('--physics')
const methodReview = process.argv.includes('--methods')
const tableReview = process.argv.includes('--tables')
const representationReview = process.argv.includes('--representations')
const conductorReview = process.argv.includes('--conductor')
const complexReview = process.argv.includes('--complex')
const pilotReview = process.argv.includes('--pilot-exams')
const slitReview = process.argv.includes('--single-slit')
const entryReview = process.argv.includes('--complex-entry')
const measurementReview = process.argv.includes('--early-measurement')
const balanceReview = process.argv.includes('--balance')
const complexCreditReview = process.argv.includes('--complex-credit')
const withMaterials = complexCreditReview || balanceReview || pilotReview || slitReview || entryReview || measurementReview
assert([complexCreditReview, balanceReview, measurementReview, entryReview, slitReview, pilotReview, physicsReview, methodReview, tableReview, representationReview, conductorReview, complexReview]
  .filter(Boolean).length <= 1, 'Choose one successor')
const projection = (entryReview || measurementReview || balanceReview || complexCreditReview) ? await import('../math-physics-learning-flow-20261212-complex-entry-v1/board-check.mts') : undefined
const entry = entryReview ? projection : undefined
const base = complexCreditReview ? 'b217fd27439f5c555bf1bb86a15926098edd112d'
  : balanceReview ? '45f3b6a700774ae9111e39b49be414639603bf9a'
  : measurementReview ? '4c7c6467b41867fcb333577e4607a19be11347bd'
  : entryReview ? '2ed13266f157a6ad918ccf72d8ea6089475b45da'
  : slitReview ? '6531d5371c22afbf8b5d83ced12bc068d5dbfecc'
  : pilotReview ? '75fe7e40dd7569714f05efdedf8710e0d8ee003e'
  : complexReview ? 'ec0e240b4018601c7e8d73826123b2a5b744892f'
  : conductorReview ? 'a9439a9179bc7200043dd5bece05bbf3a358932f'
  : representationReview ? 'c5277b0affc91b25e27fbe5e0e8fcf5be4c12cda'
  : tableReview ? 'ba6b91cc1323b2b5b00d754529359996bf137b6b'
  : methodReview ? '51229f13c94ccc1dacbef2dcc83f9bbe276c1eb4'
  : physicsReview ? 'ca3badd058df2a28ea74535452200e040579bd35' : '41a45e62d4375fe82818c45022243db93ada520c'
const root = 'curricula/DE/Gymnasium/'
type Offering = { doc: SkillLandscape; view: CompositionView }

// Older receipts used the view's course a second time for Bavarian Mathematics.
// The authored view has already selected it. Replay the old projection only to verify that boundary.
const useCourseRule = withMaterials || representationReview || conductorReview || complexReview
const materialIndex = 'curricula/unit-learning-materials.json'
function materialPaths(read: <T>(path: string) => T) {
  const paths = read<{ materials: string[] }>(materialIndex).materials
  assert(paths.every(path => path.startsWith('DE/Gymnasium/materials/') && !path.includes('..') && path.endsWith('.json')))
  return paths.map(path => 'curricula/' + path)
}

// A comparison of counts alone misses tasks that changed section within the same board.
type Order = [string, readonly string[]][]
const locations = new Map<string, Order>()
const locationChanges: { view: string; parents: { id: string; before: readonly string[]; after: readonly string[] }[] }[] = []
function compareLocations(view: string, order: Order) {
  const prior = locations.get(view)
  if (!prior) {
    locations.set(view, order)
    return
  }
  if (pilotReview) {
    assert.deepEqual(order, prior, view + ': a learning location changed')
    return
  }
  // An empty preparation section may disappear. Record every changed child list,
  // including sibling order, even when the totals and back arrows stay the same.
  const before = new Map(prior)
  const after = new Map(order)
  const parents = [...new Set([...before.keys(), ...after.keys()])].flatMap(id => {
    const a = before.get(id) ?? []
    const b = after.get(id) ?? []
    if (JSON.stringify(a) === JSON.stringify(b)) return []
    return [{ id, before: a, after: b }]
  })
  if (parents.length) locationChanges.push({ view, parents })
}
function project(sources: LandscapeEntry[], selected: Offering[], current: boolean,
  materials?: readonly MapPracticeMaterial[]) {
  const index = new Map(sources.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const roots = new Map(sources.map(entry =>
    [entry.meta.landscapeId, entry.goals.find(goal => goal.tags?.includes('root'))!.id]))
  const paths = new Map<string, string[]>()
  const excluded = new Set<string>()
  for (const { view, doc } of selected) {
    const { courseProfile, jurisdiction, durationModel } = view.scope
    const course = courseOfTaskRule(doc, courseProfile, jurisdiction)
    const filters = [current ? course : courseProfile, jurisdiction, durationModel].filter((s): s is string => !!s)
    const goals = sources.find(entry => entry.meta.landscapeId === doc.landscapeId)!.goals
    for (const id of tasksOutsideCourse(goals, course)) excluded.add(id)
    const { targetGoalIds } = collectCompositionProjectionRoleGoalIds(view.rootNodes, index, roots)
    for (const id of targetGoalIds) {
      const goal = index.get(id)
      assert(goal, view.viewId + ' unresolved target ' + id)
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
  // Earlier receipts retain the original input. The new comparison clips both sides at the same boundary.
  const visible = projection?.effectiveGoals(sources, subjects, paths)
  const source = sources.map(entry => {
    const matched = entry.goals.map(goal => goal.id).filter(id => paths.has(id))
    const goals = visible ? visible(entry)
      : subjects.has(entry.meta.landscapeId) ? entry.goals : entry.goals.filter(goal => paths.has(goal.id))
    const projection = {
      revision: 'atomic-prerequisite-learning-v1' as const, scopeRevision: 'phase-1',
      rootLandscapeId: 'a0e13c56-c25f-4742-9272-3a1a603ee52e', targetGoalIds: matched,
      seedAtomicGoalIds: matched.filter(id => paths.get(id)!.length === 1),
      requiredByPaths: Object.fromEntries(matched.filter(id => paths.get(id)!.length > 1).map(id => [id, paths.get(id)!])),
    }
    return { ...entry, goals, meta: { ...entry.meta, personalCurriculumProjection: projection } }
  }).filter(entry => entry.goals.length > 0)

  const composed = selected.reduce<LandscapeEntry[]>((entries, item) =>
    applyCompositionViewProjection(entries, item.view), source)
  const tree = placeLearnerTreeUnits(composed, { catalogUnitLandscapeIds: [], learnerSourceEntries: source, language: 'de', materials })
  const goals = new Map(tree.entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const { childrenByParent, navigationGoals } = buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
  const rootGoals = [...navigationGoals.values()].filter(goal => goal.tags?.includes('root'))
  const visibleGoalIds = new Set(rootGoals.map(goal => goal.id))
  for (const id of visibleGoalIds) for (const child of childrenByParent.get(id) ?? []) visibleGoalIds.add(child)
  const input = { rootGoals, goalIndexAll: navigationGoals, visibleGoalIds, visibleChildrenByParent: childrenByParent,
    canonicalGoalIndexAll: index }
  const preview = deriveLearnerUnitMapPreview({ ...input, landscapeSources: source, materials })
  if (materials) {
    const key = selected.map(item => item.view.viewId).join('|')
    const edges = [...childrenByParent.entries()].sort(([a], [b]) => a.localeCompare(b))
    compareLocations(key, edges)
  }
  const map = buildLearnerUnitMapProjection({ ...input, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  const fixture = filterLearnerUnitMapToSubjects(map, subjects)
  const boards = new Set<string>()
  const backwards: [string, string, string, LearningMapRequirement[]][] = []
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
  entry?.observe(selected.map(item => item.view.viewId).join('|'), fixture, pending, paths, index, excluded, subjects)
  return { jurisdiction: selected[0].view.scope.jurisdiction, view: selected.map(item => item.view.viewId).join('|'), boards: [...boards].sort(),
    backwards, diagnostics: fixture.findings }
}

const previousReadings = new Map<string, ReturnType<typeof project>>()
function measure(commit?: string) {
  function read<T>(path: string): T {
    return JSON.parse(commit ? execFileSync('git', ['show', commit + ':' + path],
      { maxBuffer: 40e6, encoding: 'utf8' }) : readFileSync(path, 'utf8'))
  }
  // Earlier comparisons predate the material check. Replay them with their original inputs.
  const materials = withMaterials ? materialPaths(read).map(path => read<MapPracticeMaterial>(path)) : undefined
  const groups = ['mathematik', 'physik'].map(subject => {
    const dir = root + 'composition-views/' + subject + '/'
    const doc = read<SkillLandscape>(root + 'canonical/DE_DEU_S_GYM_CANONICAL_' + subject.toUpperCase() + '.de.json')
    const names = commit ? execFileSync('git', ['ls-tree', '--name-only', commit + ':' + dir.slice(0, -1)],
      { encoding: 'utf8' }).trim().split('\n') : readdirSync(dir)
    const offerings = names.filter(name => /^de-[a-z]{2}-.*\.view\.json$/.test(name)).sort()
      .map(name => ({ doc, view: read<CompositionView>(dir + name) }))
    assert(offerings.length)
    return { doc, offerings }
  })
  // Some Bavarian Physics offerings explicitly draw on Chemistry. Include its
  // source to resolve the learning basis without selecting an extra subject.
  const chemistry = read<SkillLandscape>(root + 'canonical/DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json')
  const sources = prepareLandscapeEntries([...groups.map(group => structuredClone(group.doc)), chemistry])
  assert.deepEqual(groups.map(group => group.offerings.length), [100, 90])
  function readOffering(selected: Offering[]) {
    const row = project(sources, selected, useCourseRule, materials)
    if (representationReview && commit && row.jurisdiction === 'DE-BY') {
      previousReadings.set(row.view, project(sources, selected, false))
    }
    return row
  }
  entry?.saveHesse(groups[0].offerings, materials!)
  const result = groups.flatMap(group => group.offerings.map(item => readOffering([item])))
  for (const math of groups[0].offerings) for (const physics of groups[1].offerings) {
    if (math.view.scope.jurisdiction === physics.view.scope.jurisdiction
      && math.view.scope.stage === physics.view.scope.stage
      && math.view.scope.durationModel === physics.view.scope.durationModel) {
      result.push(readOffering([math, physics]))
    }
  }
  return result
}

const before = measure(base)
const after = measure()
const totals = (items: typeof before) => ({
  combinations: items.length,
  boards: items.reduce((n, item) => n + item.boards.length, 0),
  backflows: items.reduce((n, item) => n + item.backwards.length, 0),
  diagnostics: items.reduce((n, item) => n + item.diagnostics.length, 0),
  digest: createHash('sha256').update(JSON.stringify(items)).digest('hex'),
})
const jurisdictions = [...new Set(before.map(item => item.jurisdiction))].sort()
const diff = before.flatMap((previous, i) => {
  const next = after[i]
  assert.equal(previous.view, next.view)
  if (JSON.stringify(previous) === JSON.stringify(next)) return []
  return [{ view: previous.view, before: totals([previous]), after: totals([next]),
    removed: previous.backwards.filter(item => !next.backwards.some(other => JSON.stringify(other) === JSON.stringify(item))),
    added: next.backwards.filter(item => !previous.backwards.some(other => JSON.stringify(other) === JSON.stringify(item))),
  }]
})
assert.equal(before.length, after.length)
const inputs = [
  ...(withMaterials ? [materialIndex, ...materialPaths(path => JSON.parse(readFileSync(path, 'utf8')))] : []),
  ...['MATHEMATIK', 'PHYSIK', 'CHEMIE'].map(name => root + 'canonical/DE_DEU_S_GYM_CANONICAL_' + name + '.de.json'),
  ...['mathematik', 'physik'].flatMap(subject => {
    const dir = root + 'composition-views/' + subject + '/'
    return readdirSync(dir).filter(name => /^de-[a-z]{2}-.*\.view\.json$/.test(name)).map(name => dir + name)
  }),
].sort()
const digest = createHash('sha256')
for (const path of inputs) digest.update(path + '\0').update(createHash('sha256').update(readFileSync(path)).digest())
// Several direct requirements may share one arrow. Keep them together, even across combined views.
function groupArrows() {
  const groups = new Map<string, Record<string, number>>()
  for (const row of after) for (const [, , , edges] of row.backwards) {
    const region = row.jurisdiction ?? 'DE'
    assert(edges.length && edges.every(edge => !edge.inherited && !edge.unresolved))
    const key = [...new Set(edges.map(edge => edge.requiredGoalId + '>' + edge.dependentGoalId))].sort().join('|')
    const counts = groups.get(key) ?? {}
    counts[region] = (counts[region] ?? 0) + 1
    groups.set(key, counts)
  }
  return [...groups].map(([key, counts]) => ({ pairs: key.split('|').map(pair => pair.split('>')), counts }))
}
const result = {
  ...(withMaterials ? { unitMaterials: true, checkedLocations: locations.size } : {}),
  ...(slitReview ? { locationChanges } : {}),
  schemaVersion: 1, base, inputsSha256: digest.digest('hex'), before: totals(before), after: totals(after),
  ...(entry ? { effective: entry.check(before, after, locationChanges) } : {}),
  regions: jurisdictions.map(jurisdiction => ({
    jurisdiction: jurisdiction ?? 'DE', before: totals(before.filter(row => row.jurisdiction === jurisdiction)),
    after: totals(after.filter(row => row.jurisdiction === jurisdiction)),
  })),
  ...(representationReview ? { removals: diff.map(row => ({
    view: row.view, preparations: row.removed.map(([, , , edges]) => edges[0].requiredGoalId),
  })) } : tableReview ? { removedIn: diff.map(row => row.view) } : { diff }),
  ...(withMaterials || physicsReview || methodReview || tableReview || representationReview || conductorReview || complexReview
    ? { arrowGroups: groupArrows() } : {}),
}
const priorEvidence = new URL('./boards.actual.json', import.meta.url)
if (physicsReview) assert.deepEqual(result.before, JSON.parse(readFileSync(priorEvidence, 'utf8')).after)
const physicsEvidence = new URL('../math-physics-learning-flow-20261212-physics-v1/boards.actual.json', import.meta.url)
const methodEvidence = new URL('../math-physics-learning-flow-20261212-methods-v1/boards.actual.json', import.meta.url)
if (methodReview) {
  assert.deepEqual(result.before, JSON.parse(readFileSync(physicsEvidence, 'utf8')).after)
  assert.deepEqual(after, before, 'Scoring and teaching text do not move any board entries')
}
const tableEvidence = new URL('../math-physics-learning-flow-20261212-tables-v1/boards.actual.json', import.meta.url)
if (tableReview) {
  assert.deepEqual(result.before, JSON.parse(readFileSync(methodEvidence, 'utf8')).after)
  assert.equal(diff.length, 60)
  assert.equal(diff.filter(row => !row.view.includes('|')).length, 22)
  for (const [i, previous] of before.entries()) {
    // Keep every other relation, diagnostic, board and configuration exactly as it was.
    const backwards = previous.backwards.filter(([, , , edges]) => !(edges.length === 1
      && edges[0].requiredGoalId === 'f39c49c7-003b-471a-a33e-6cfea1d7b7b1'
      && edges[0].dependentGoalId === '54ce7136-5bdd-5d36-b0a5-f9a781bff82a'
      && !edges[0].inherited && !edges[0].unresolved))
    assert(previous.backwards.length - backwards.length <= 1, previous.view)
    assert.deepEqual(after[i], { ...previous, backwards }, previous.view)
  }
}
if (representationReview) {
  const historical = before.map(row => previousReadings.get(row.view) ?? row)
  assert.deepEqual(totals(historical), JSON.parse(readFileSync(tableEvidence, 'utf8')).after)
  const restored = before.flatMap((row, i) => {
    const original = historical[i]
    const added = row.boards.filter(id => !original.boards.includes(id))
    assert.deepEqual(row, { ...original, boards: [...original.boards, ...added].sort() }, row.view)
    return added.map(board => ({ view: row.view, board }))
  })
  assert.equal(restored.length, 6)
  assert.equal(new Set(restored.map(row => row.view)).size, 6)
  assert(restored.every(row => /^de-by-gym-(sekii-)?math-gk(\||$)/.test(row.view)))
  console.log('Additional sections with the Bavarian course rule', restored)
  assert.equal(diff.length, 40)
  assert.equal(diff.filter(row => !row.view.includes('|')).length, 15)
  const expected = new Map([
    ['f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0', '4553367f-6265-511b-8632-46d99109e69b'],
    ['3d8f5e4c-8f7b-49cf-bd83-1d9876db5bf6', 'e5055665-89ae-5be6-8fc7-42a9e991d63d'],
  ])
  const removed = new Map<string, Set<string>>()
  for (const [i, previous] of before.entries()) {
    const backwards = previous.backwards.filter(([, , , edges]) => {
      if (edges.length !== 1) return true
      const edge = edges[0]
      if (edge.inherited || edge.unresolved || expected.get(edge.requiredGoalId) !== edge.dependentGoalId) return true
      const names = removed.get(edge.requiredGoalId) ?? new Set<string>()
      assert(!names.has(previous.view), previous.view)
      names.add(previous.view)
      removed.set(edge.requiredGoalId, names)
      return false
    })
    assert.deepEqual(after[i], { ...previous, backwards }, previous.view)
  }
  assert.deepEqual([...expected.keys()].map(id => {
    const names = [...(removed.get(id) ?? [])]
    return [names.filter(name => !name.includes('|')).length, names.length]
  }), [[10, 26], [12, 32]])
}
const representationEvidence = new URL('../math-physics-learning-flow-20261212-representations-v1/boards.actual.json', import.meta.url)
if (conductorReview) {
  assert.deepEqual(result.before, JSON.parse(readFileSync(representationEvidence, 'utf8')).after)
  // The earlier section is guidance. Neither goal gains a prerequisite.
  assert.deepEqual(after, before, 'C14 must preserve all boards, arrows and diagnostics')
}
const conductorEvidence = new URL('../math-physics-learning-flow-20261212-current-force-v1/boards.actual.json', import.meta.url)
if (complexReview) {
  assert.deepEqual(result.before, JSON.parse(readFileSync(conductorEvidence, 'utf8')).after)
  // Grade 10 preparation for the polar angle reopens three previously empty sections.
  const sections = new Set(['de-be-gym-sekii-math-gk', 'de-de-gym-sekii-math-gk', 'de-de-gym-sekii-math-lk'])
  assert.deepEqual(new Set(diff.map(row => row.view)), sections)
  for (const [i, previous] of before.entries()) {
    const boards = [...previous.boards]
    if (sections.has(previous.view)) {
      boards.push(`composition:${previous.view}:structure:math-acquisition-seki-j10`)
      boards.sort()
    }
    assert.deepEqual(after[i], { ...previous, boards }, previous.view)
  }
}
const complexEvidence = new URL('../math-physics-learning-flow-20261212-complex-v1/boards.actual.json', import.meta.url)
if (pilotReview) {
  assert.deepEqual(result.before, JSON.parse(readFileSync(complexEvidence, 'utf8')).after)
  assert.equal(locations.size, before.length)
  assert.deepEqual(after, before)
}
const pilotEvidence = new URL('../math-physics-learning-flow-20261212-pilot-exams-v1/boards.actual.json', import.meta.url)
if (slitReview) {
  const pilot = JSON.parse(readFileSync(pilotEvidence, 'utf8'))
  assert.deepEqual(result.before, pilot.after)
  assert.deepEqual(result.arrowGroups, pilot.arrowGroups)
  assert.equal(locations.size, before.length)
  const receipt = new URL('../math-physics-single-slit-232-20261212-v1/reference-place-successor.actual.json', import.meta.url)
  const moved: { path: string; viewId: string; currentSha256: string }[] = JSON.parse(readFileSync(receipt, 'utf8')).views
  for (const row of moved) assert.equal(createHash('sha256').update(readFileSync(row.path)).digest('hex'), row.currentSha256)
  assert.equal(moved.length, 77)
  const affected = moved.filter(row => !row.path.endsWith('-seki.view.json')).map(row => row.viewId).sort()
  assert.equal(affected.length, 70)
  assert.deepEqual(locationChanges.map(row => row.view).sort(), affected)
  const vectors = ['571793bd-34f1-539e-969c-dfcc2dfa96b3', '94b48b93-473f-4bc5-8c93-8c1a5e2cd1a6', 'c63bbffd-8d1c-5fe2-a428-db194e6fe592']
  for (const { view, parents } of locationChanges) {
    const removed = /^de-bw-gym-(sekii-)?physics-lk$/.test(view) ? vectors
      : /^de-by-gym-(sekii-)?physics-gk$/.test(view) ? [...vectors, '19f170e4-b88f-4c06-b72a-ce6923748bb4'] : []
    const entries = (key: 'before' | 'after') => parents.flatMap(row => row[key]).filter(id => !id.startsWith('composition:'))
    assert.deepEqual(entries('before').sort(), [...entries('after'), ...removed].sort(), view)
  }
  assert.deepEqual(after, before)
}
if (measurementReview) {
  // All four course combinations must lose the same backward arrow. The
  // learner map test separately proves the direct requirement still exists.
  assert.equal(before.length, 350)
  assert.equal(locations.size, before.length)
  assert.deepEqual(diff.flatMap(row => row.added), [])
  const levels = ['gk', 'lk']
  const changes = diff.flatMap(row => row.removed.map(([, source, target, reasons]) => {
    assert.equal(source, '__unit__:sek2')
    assert.equal(target, '__unit__:sek1')
    assert.equal(reasons.length, 1)
    const [reason] = reasons
    assert(!reason.inherited && !reason.unresolved)
    assert.equal(reason.requiredGoalId, 'c65ecabf-d00b-4e2d-99ae-b64692325ffb')
    assert.equal(reason.dependentGoalId, 'e4b38061-1f28-43ad-8371-a3e7c0e81856')
    return row.view
  }))
  assert.deepEqual(changes.sort(), levels.flatMap(m => levels.map(p => `de-sl-gym-math-${m}|de-sl-gym-physics-${p}`)))
}
const measurementEvidence = new URL('../math-physics-learning-flow-20261214-measurement-v1/boards.actual.json', import.meta.url)
if (balanceReview) {
  // The new Hamburg targets change child lists even though all board identities,
  // backward arrows (including their reasons) and map diagnostics remain unchanged.
  assert.deepEqual(result.before, JSON.parse(readFileSync(measurementEvidence, 'utf8')).after)
  assert.deepEqual(after, before)
  assert.equal(locations.size, 350)
  const mean = 'c1c80b80-733f-599d-a2fc-f4dc50eabde2'
  const pool = '0f18f4e2-efd9-58b8-9b7e-f26aa2fbf43b'
  const hamburg = before.filter(row => /^de-hh-gym-(sekii-)?math-(gk|lk)(\||$)/.test(row.view))
  assert.equal(hamburg.length, 12)
  assert.deepEqual(locationChanges.map(row => row.view), hamburg.map(row => row.view))
  for (const { view, parents } of locationChanges) {
    const inserted = parents.flatMap(parent => {
      const additions = parent.after.filter(id => id === mean || id === pool)
      assert.deepEqual(parent.after.filter(id => id !== mean && id !== pool), parent.before, view)
      return parent.id.startsWith('composition:') ? additions : []
    })
    assert.deepEqual(inserted.sort(), [pool, mean], view)
  }
}
const balanceEvidence = new URL('../math-physics-learning-flow-20261214-balance-v1/boards.actual.json', import.meta.url)
if (complexCreditReview) {
  // Compare every board and every reason for a backward arrow, even if the counts match.
  assert.deepEqual(result.before, JSON.parse(readFileSync(balanceEvidence, 'utf8')).after)
  assert.deepEqual(after, before)
  assert.equal(locations.size, 350)
  const affected = before.filter(row => /^de-(bb|be|de|hb|he|hh)-gym-(sekii-)?math-(gk|lk)/.test(row.view))
  assert.equal(affected.length, 84)
  const nw = before.filter(row => /^de-nw-gym-(sekii-)?math-lk(\||$)/.test(row.view))
  assert.equal(nw.length, 6)
  assert.deepEqual(locationChanges.map(row => row.view).sort(), [...affected, ...nw].map(row => row.view).sort())
  const old = 'a8525adc-fad3-53f5-953f-213bd37b09e8'
  const core = '95445a98-d6c5-53e5-b4d9-b11e8a0ea962'
  const matrix = '29a3514b-f2fa-577f-8888-f0bd6f408194'
  const equations = '5922affd-b1f9-5ad9-963e-25d3734c3b72'
  for (const { view, parents } of locationChanges) {
    const [math] = view.split('|')
    if (math.startsWith('de-nw-')) {
      // The product replaces polar form as a prerequisite. Only the two
      // independent LK goals swap places within their existing section.
      const [section] = parents
      assert.equal(parents.length, 1, view)
      assert.equal(section.id, 'composition:' + math + ':structure:math-layout-sekii-q-topic-248d7dc3-6d85-55b3-8859-584c79869d75')
      const expected = [...section.before]
      const at = expected.indexOf('eda8580e-1f10-5dbd-9aaf-92367f40a6bd')
      assert(at > expected.indexOf(equations) && expected.includes(equations), view)
      assert.equal(expected[at + 1], '8e18154d-41d6-592e-ba98-537edad338e8', view)
      expected.splice(at, 2, expected[at + 1], expected[at])
      assert.deepEqual(section.after, expected, view)
      continue
    }
    // The catalog group and the learner's section reference the same tasks.
    const lk = math.includes('-lk')
    const [group, section] = parents
    assert.equal(parents.length, 2, view)
    assert.equal(group.id, '57f07e66-800c-5f7e-99ab-11dd6e520eb1', view)
    assert(section.id.startsWith('composition:' + math + ':') && section.before.includes(equations), view)
    for (const parent of parents) {
      const expected = [...parent.before]
      const at = lk ? expected.indexOf(old) : parent.after.indexOf(core)
      assert(at >= 0 && (parent === group || at > expected.indexOf(equations)), view)
      expected.splice(at, lk ? 1 : 0, ...(lk ? [core, matrix] : [core]))
      assert.deepEqual(parent.after, expected, view)
    }
  }
}
const evidence = complexCreditReview
  ? new URL('../math-physics-learning-flow-20261214-complex-v1/boards.actual.json', import.meta.url)
  : balanceReview ? balanceEvidence
  : measurementReview ? measurementEvidence
  : entryReview
  ? new URL('../math-physics-learning-flow-20261212-complex-entry-v1/boards.actual.json', import.meta.url)
  : slitReview ? new URL('../math-physics-single-slit-232-20261212-v1/boards.actual.json', import.meta.url)
  : pilotReview ? pilotEvidence
  : complexReview ? complexEvidence
  : conductorReview ? conductorEvidence
  : representationReview ? representationEvidence
  : tableReview ? tableEvidence : methodReview ? methodEvidence : physicsReview ? physicsEvidence : priorEvidence
// The motion receipt records the projections and the exact changed arrows.
const receipt = complexCreditReview || balanceReview ? { schemaVersion: 1, base, before: result.before, after: result.after,
  checkedLocations: locations.size, changedLocations: locationChanges.map(row => row.view) }
  : measurementReview ? { schemaVersion: 1, base, before: result.before, after: result.after, diff } : result
if (process.argv.includes('--write')) writeFileSync(evidence, JSON.stringify(receipt, null, 2) + '\n')
else assert.deepEqual(receipt, JSON.parse(readFileSync(evidence, 'utf8')))
console.log(result.before, result.after, 'changed combinations', diff.length)
