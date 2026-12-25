// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import { createRouteProfiles, evaluateRouteProfile, collectRenderedAtomicGoalIdsFromCompositionView, viewOwesCourseTask } from './generateCurriculumQualityStatus'
import { readUnitMapMaterials } from './lib/unitLearningMaterialCatalog'
import { evaluateDirectAtomicRouteCoverage } from './lib/directAtomicRouteCoverage'
import { buildRouteCatalogContext, restrictForeignRouteSupport } from './lib/routeCatalogContext'
import { validateHardDirectAtomicRoutes, type HardRouteSemanticKind } from './lib/hardLearningRouteValidation'

const routeProfiles = createRouteProfiles()
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const status = JSON.parse(readFileSync(resolve(root, 'docs/qa-ci/status/curriculum-quality-status.json'), 'utf8'))
const goal = (id: string, requires: string[] = [], contains: string[] = []): LearningGoal => ({
  id, title: id, description: id, weight: 1, dimensionTags: {}, requires, contains,
})
const fixture = { landscapeId: 'L', goals: [goal('a'), goal('g', ['a']), goal('e', ['g']), goal('folder', [], ['e'])] } as SkillLandscape
const profile = { motivationAnchorGoalIds: ['a'], terminalAutonomyClusterIds: ['folder'], goalSelector: (g: LearningGoal) => g.id === 'g' }

test('upper-stage mathematics checks the stage anchor and every subject route, including the first goal after a unit opening', () => {
  const landscape = JSON.parse(readFileSync(resolve(root, 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'), 'utf8')) as SkillLandscape
  const scope = routeProfiles.find(item => item.profileId === 'canonical-math-sek2')!
  const [anchor] = scope.motivationAnchorGoalIds
  const byId = new Map(landscape.goals.map(item => [item.id, item]))
  const openings = readUnitMapMaterials(resolve(root, 'curricula')).filter(item => item.unit.landscapeId === landscape.landscapeId)
    .map(item => item.unit.orientationGoalId).filter(Boolean)
  assert(scope.goalSelector(byId.get(anchor)!))
  for (const item of landscape.goals) {
    if (item.semanticKind !== 'orientation' || !scope.clusterSelector(item) || item.id === anchor) continue
    assert(openings.includes(item.id), 'An independent orientation needs a registered unit')
    assert.deepEqual(item.requires, [])
    assert(!landscape.goals.some(other => other.requires.some(ref => ref.split(':').at(-1) === item.id)))
    assert(!scope.goalSelector(item))
    assert(scope.goalSelector({ ...item, semanticKind: 'curricularAtomic' }), 'Tags alone never waive a subject goal')
    assert(scope.goalSelector({ ...item, requires: [anchor] }), 'A dependent goal is no independent opening')
  }
  const opening = byId.get('d21d3651-bec2-5511-a63b-379438f8d648')!
  assert.equal(opening.semanticKind, 'orientation')
  assert(scope.clusterSelector(opening) && !scope.goalSelector(opening))
  const first = byId.get('22b66c1e-50b1-505f-a388-c39131a4e1c3')!
  assert(scope.goalSelector(first))
  const exam = byId.get('0908a10d-9b8c-4c09-8e8f-04e236bd2af8')!
  assert(exam.examData && scope.goalSelector(exam))
  assert(scope.goalSelector({ ...opening, examData: exam.examData }), 'An assessment cannot hide behind an opening')
  const broken = { ...landscape, goals: landscape.goals.map(item => item === first ? { ...first, requires: [] } : item) }
  assert(evaluateDirectAtomicRouteCoverage(broken, scope).missingDirectMotivation.some(item => item.id === first.id))
})

test('closing tasks of the lower-stage course end its routes and bind a Land view only where it places them', () => {
  for (const profileId of ['canonical-math-sek1', 'canonical-physics-sek1']) {
    const lower = routeProfiles.find(item => item.profileId === profileId)!
    const tasks = [...lower.courseTaskGoalIds!]
    assert(tasks.length > 20, `${profileId} reads its closing tasks from the course`)
    assert(tasks.every(id => lower.terminalAutonomyGoalIds!.includes(id)))
    const upper = routeProfiles.find(item => item.profileId === profileId.replace('sek1', 'sek2'))!
    // Some Länder teach goals of the lower-stage course in the upper stage, so a task may end routes there as well.
    assert(!upper.courseTaskGoalIds, 'Only the lower stage reads its duty from the course')
    assert(viewOwesCourseTask(tasks[0], lower, undefined, new Set()), 'A view without a Land owes every task')
    assert(!viewOwesCourseTask(tasks[0], lower, 'DE-HE', new Set()))
    assert(viewOwesCourseTask(tasks[0], lower, 'DE-HE', new Set([tasks[0]])), 'A placed task keeps its complete check')
    assert(viewOwesCourseTask('another-endpoint', lower, 'DE-HE', new Set()), 'Every other endpoint stays required')
  }
  // The task examines a goal of this stage and one whose own tags file it elsewhere.
  const landscape = { landscapeId: 'L', goals: [goal('a'), goal('g', ['a']), goal('h', ['a']), goal('e', ['g', 'h'])] } as SkillLandscape
  Object.assign(landscape.goals[3], { type: 'atomic', examData: { coveredGoalIds: ['g', 'h'], reviewStatus: 'released' } })
  const scope = { ...profile, terminalAutonomyClusterIds: [], terminalAutonomyGoalIds: ['e'] }
  assert.deepEqual(evaluateDirectAtomicRouteCoverage(landscape, scope).terminalGoalIds, [])
  assert.deepEqual(evaluateDirectAtomicRouteCoverage(landscape,
    { ...scope, routeSupport: (item: LearningGoal) => item.id === 'h' }).terminalGoalIds, ['e'])
})

function checkArchivedMathExam(archivedId: string, currentIds: string[]) {
  const landscape = JSON.parse(readFileSync(resolve(root,
    'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'), 'utf8')) as SkillLandscape
  const scope = routeProfiles.find(item => item.profileId === 'canonical-math-sek2')!
  const byId = new Map(landscape.goals.map(item => [item.id, item]))
  const old = byId.get(archivedId)!
  assert(byId.get('72c22362-17b9-5b6a-804e-286819e380ef')!.contains.includes(old.id))
  assert(old.examData && scope.clusterSelector(old) && !scope.goalSelector(old))
  assert(scope.goalSelector({ ...old, extendedData: undefined }))
  assert(scope.goalSelector({ ...old, requires: [] }))
  const changed = { ...old, examData: { ...old.examData, solutionContent: 'Changed solution' } }
  assert(scope.goalSelector(changed), 'A changed solution invalidates the archive pin')
  const edited = { ...landscape, goals: landscape.goals.map(g => g === old ? changed : g) }
  assert(evaluateDirectAtomicRouteCoverage(edited, scope).missingDirectTerminal.some(g => g.id === old.id))
  assert(!landscape.goals.some(g => g.requires?.some(ref => ref.split(':').at(-1) === old.id)))
  const terminals = scope.terminalAutonomyClusterIds.flatMap(id => byId.get(id)!.contains)
  assert(!terminals.includes(old.id) && !scope.terminalAutonomyGoalIds?.includes(old.id))
  for (const id of currentIds) {
    const current = byId.get(id)!
    assert(current.examData?.reviewStatus === 'released' && terminals.includes(id) && scope.goalSelector(current))
    assert(scope.goalSelector({ ...current, extendedData: old.extendedData }))
    const missing = { ...landscape, goals: landscape.goals.map(g => g === current ? { ...g, requires: [] } : g) }
    assert(evaluateDirectAtomicRouteCoverage(missing, scope).missingDirectMotivation.some(g => g.id === id))
  }
}

test('Q4.3 checks both current exams independently and only retains the original as history', () => {
  checkArchivedMathExam('a8525adc-fad3-53f5-953f-213bd37b09e8', [
    '95445a98-d6c5-53e5-b4d9-b11e8a0ea962', '29a3514b-f2fa-577f-8888-f0bd6f408194',
  ])
})

test('Q3 checks both corrected statistics exams and excludes only their exact archived editions', () => {
  checkArchivedMathExam('99e45593-8509-5f51-832e-39ed2a9c10d9', ['76f38b00-03a8-5afd-8bc8-f737abbb30cb'])
  checkArchivedMathExam('c83dc2d1-f44f-5fae-86ce-280c68c3c55e', ['a03dc5af-44b4-53a6-9d82-fa5103d69374'])
})

test('a G8 upper-stage assessment is not a lower-stage endpoint, but a wrong early placement remains visible', () => {
  const landscape = JSON.parse(readFileSync(resolve(root, 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'), 'utf8')) as SkillLandscape
  const path = resolve(root, 'curricula/DE/Gymnasium/composition-views/mathematik/de-sh-gk-g8.view.json')
  const endpoint = '632a3837-7381-5701-9cfa-4ae15ccae8ba'
  assert(collectRenderedAtomicGoalIdsFromCompositionView(landscape, path, ['GK', 'G8'], false, 'SekII').has(endpoint))
  assert(!collectRenderedAtomicGoalIdsFromCompositionView(landscape, path, ['GK', 'G8'], false, 'SekI').has(endpoint))
  const view = JSON.parse(readFileSync(path, 'utf8'))
  let moved: unknown, lower: { children: unknown[] } | undefined
  const visit = (nodes: Array<{ kind: string; id?: string; goalId?: string; children?: unknown[] }>) => {
    for (let index = nodes.length - 1; index >= 0; index--) {
      const node = nodes[index]
      if (node.goalId === endpoint) { assert.equal(moved, undefined); moved = nodes.splice(index, 1)[0]; continue }
      if (node.id === 'sek1') lower = node as { children: unknown[] }
      if (node.children) visit(node.children as typeof nodes)
    }
  }
  visit(view.rootNodes)
  assert(moved && lower, 'The actual G8 view must contain the separately placed assessment and its lower-stage structure.')
  lower.children.push(moved)
  const directory = mkdtempSync(resolve(tmpdir(), 'skillpilot-wrong-stage-'))
  try {
    const wrong = resolve(directory, 'view.json'); writeFileSync(wrong, JSON.stringify(view))
    const lowerEndpoints = collectRenderedAtomicGoalIdsFromCompositionView(landscape, wrong, ['GK', 'G8'], false, 'SekI')
    assert(lowerEndpoints.has(endpoint), 'The corrected stage reader must expose a real wrong-stage placement to the gate.')
    const configured = routeProfiles.find(p => p.profileId === 'canonical-math-sek1')!
    const byId = new Map(landscape.goals.map(g => [g.id, g]))
    const expectedG8 = new Set(configured.terminalAutonomyClusterIdsByDurationModel!.G8!.flatMap(id => byId.get(id)!.contains))
    assert(!expectedG8.has(endpoint), 'The real early placement must still be an unexpected G8 lower-stage endpoint.')
  } finally { rmSync(directory, { recursive: true, force: true }) }
})

test('foreign route context resolves actual dependencies without selecting the other subject', () => {
  const source = { ...fixture, goals: fixture.goals.map(g => g.id === 'g' ? { ...g, requires: ['M:m'] } : g) }
  const foreign = { landscapeId: 'M', goals: [goal('m', ['ma']), goal('ma'), goal('unrelated')] } as SkillLandscape
  const configured = { ...profile, motivationAnchorGoalIds: ['ma'], profileId: 'foreign-fixture',
    landscapeId: 'L', label: 'foreign fixture', clusterSelector: () => true }
  const compilation = { reports: [] } as unknown as Parameters<typeof evaluateRouteProfile>[2]
  const before = JSON.stringify([source, foreign])
  const measured = evaluateRouteProfile(source, configured, compilation, [source, foreign])
  assert.deepEqual(evaluateDirectAtomicRouteCoverage(source, configured, [source, foreign]).details, [])
  assert.equal(measured.selectedAtomicGoals, 1)
  for (const id of ['CQR-101', 'CQR-102']) assert.equal(measured.rules.find(r => r.id === id)?.status, 'pass')
  assert.equal(JSON.stringify([source, foreign]), before)
  assert.throws(() => buildRouteCatalogContext(source, [source]), /Unresolved route reference/)
  assert.throws(() => buildRouteCatalogContext(source, [source, { ...foreign, goals: [goal('a')] }]), /Ambiguous route catalog goal/)
  assert.throws(() => buildRouteCatalogContext(fixture, [source, foreign]), /Stale route catalog root/)
  const wrongOwner = { ...source, goals: source.goals.map(g => g.id === 'g' ? { ...g, requires: ['L:m'] } : g) }
  assert.throws(() => buildRouteCatalogContext(wrongOwner, [wrongOwner, foreign]), /Unresolved route reference/)
})

test('foreign route visibility requires authored support and never fabricates a missing path', () => {
  const source = { ...fixture, goals: [goal('root', [], ['g', 'folder']), ...fixture.goals]
    .map(g => g.id === 'root' ? { ...g, tags: ['root'] } : g) }
  const foreign = { landscapeId: 'M', goals: [goal('m'), goal('ma'), goal('unrelated')] } as SkillLandscape
  const directory = mkdtempSync(resolve(tmpdir(), 'skillpilot-route-support-'))
  const file = resolve(directory, 'view.json')
  const view = { viewId: 'route-fixture', landscapeId: 'L', scope: { stage: 'SekI' }, rootNodes: [
    { kind: 'structure', id: 'sek1', label: 'Sekundarstufe I', children: [
      { kind: 'goalEntry', goalId: 'g' }, { kind: 'canonicalSubtree', goalId: 'folder' },
      { kind: 'goalEntry', goalId: 'm', projectionRole: 'prerequisiteOnly' },
      { kind: 'goalEntry', goalId: 'unrelated', projectionRole: 'prerequisiteOnly' },
    ] },
  ] }
  try {
    writeFileSync(file, JSON.stringify(view))
    const targets = collectRenderedAtomicGoalIdsFromCompositionView(source, file, [], false, 'SekI', [], [source, foreign])
    const visible = collectRenderedAtomicGoalIdsFromCompositionView(source, file, [], true, 'SekI', [], [source, foreign])
    assert.ok(targets.has('g') && !targets.has('m'))
    assert.ok(visible.has('m') && visible.has('unrelated') && !visible.has('ma'))
    const edges = new Map([['g', ['m']], ['m', ['ma']]])
    restrictForeignRouteSupport(visible, targets, new Set(source.goals.map(g => g.id)), edges, ['ma'])
    assert.ok(visible.has('m') && !visible.has('unrelated') && !visible.has('ma'))
    view.rootNodes[0].children = view.rootNodes[0].children.filter(node => node.goalId !== 'm')
    writeFileSync(file, JSON.stringify(view))
    const missing = collectRenderedAtomicGoalIdsFromCompositionView(source, file, [], true, 'SekI', [], [source, foreign])
    restrictForeignRouteSupport(missing, targets, new Set(source.goals.map(g => g.id)), edges, ['ma'])
    assert.ok(!missing.has('m') && !missing.has('ma'))
  } finally { rmSync(directory, { recursive: true }) }
})

test('direct route gate catches broken non-Mathematics routes in all shared profiles', () => {
  assert.equal(routeProfiles.length, 12)
  const catalog = status.curricula.map((row: { path: string }) => JSON.parse(readFileSync(resolve(root, row.path), 'utf8')) as SkillLandscape)
  for (const configured of routeProfiles) {
    const file = status.curricula.find((row: { landscapeId: string }) => row.landscapeId === configured.landscapeId)?.path
    assert.ok(file, `Missing current source for ${configured.profileId}`)
    const landscape = JSON.parse(readFileSync(resolve(root, file), 'utf8')) as SkillLandscape
    const current = evaluateDirectAtomicRouteCoverage(landscape, configured, catalog)
    assert.equal(current.details.length, 0, `${configured.profileId}: ${current.details.join('; ')}`)
    const selected = current.selectedGoals.find(g => !configured.motivationAnchorGoalIds.includes(g.id))
    assert.ok(selected, `${configured.profileId} has no ordinary goal to probe`)
    const broken = { ...landscape, goals: landscape.goals.map(g => g.id === selected.id ? { ...g, requires: [] } : g) }
    assert.ok(evaluateDirectAtomicRouteCoverage(broken, configured,
      catalog.map((entry: SkillLandscape) => entry.landscapeId === broken.landscapeId ? broken : entry))
      .missingDirectMotivation.some(g => g.id === selected.id), configured.profileId)
  }
})
test('direct route coverage preserves local qualified references and excludes cluster shortcuts', () => {
  assert.deepEqual(evaluateDirectAtomicRouteCoverage(fixture, profile).details, [])
  assert.deepEqual(evaluateDirectAtomicRouteCoverage({ ...fixture, goals: fixture.goals.map(g => g.id === 'g' ? { ...g, requires: ['L:a'] } : g) }, profile).details, [])
  assert.ok(evaluateDirectAtomicRouteCoverage({ ...fixture, goals: fixture.goals.map(g => g.id === 'g' ? { ...g, requires: ['foreign:a'] } : g) }, profile).details.length)
  const inherited = { ...fixture, goals: [...fixture.goals.map(g => g.id === 'g' ? { ...g, requires: ['bridge'] } : g), goal('bridge', ['a'], ['child']), goal('child')] }
  assert.ok(evaluateDirectAtomicRouteCoverage(inherited, profile).missingDirectMotivation.some(g => g.id === 'g'))
})
test('CQR-102 reachability does not imply the semantic GVR-012 gate', () => {
  const bad = { ...fixture, goals: fixture.goals.map(g => g.id === 'a' ? { ...g, requires: ['g'] } : g) }
  assert.deepEqual(evaluateDirectAtomicRouteCoverage(bad, profile).details, [])
  const findings = validateHardDirectAtomicRoutes(bad.goals, new Map<string, HardRouteSemanticKind>([['a', 'orientation'], ['g', 'curricularAtomic'], ['e', 'practiceAssessment']]), {
    motivationAnchorGoalIds: ['a'], terminalGoalClusterIds: ['folder'], goalSelector: profile.goalSelector, scopeLabel: 'fixture',
  })
  assert.ok(findings.some(f => f.message.includes('prerequisite-free')))
})

test('direct route configuration errors fail closed even when another endpoint covers the route', () => {
  for (const broken of [
    { ...profile, goalSelector: () => false },
    { ...profile, goalSelector: (g: LearningGoal) => g.id === 'folder' },
    { ...profile, motivationAnchorGoalIds: [] },
    { ...profile, motivationAnchorGoalIds: ['a', 'missing'] },
    { ...profile, motivationAnchorGoalIds: ['a', 'folder'] },
    { ...profile, motivationAnchorGoalIds: ['a', 'a'] },
    { ...profile, terminalAutonomyClusterIds: [] },
    { ...profile, terminalAutonomyClusterIds: ['folder', 'missing'] },
    { ...profile, terminalAutonomyClusterIds: ['folder', 'a'] },
    { ...profile, terminalAutonomyClusterIds: ['folder', 'folder'] },
  ]) {
    assert.ok(evaluateDirectAtomicRouteCoverage(fixture, broken).configurationIssues.length, JSON.stringify(broken))
  }
  const noTerminalChildren = { ...fixture, goals: [...fixture.goals, goal('empty-folder', [], ['nested']), goal('nested', [], ['nested-atom']), goal('nested-atom')] }
  assert.ok(evaluateDirectAtomicRouteCoverage(noTerminalChildren, { ...profile, terminalAutonomyClusterIds: ['folder', 'empty-folder'] }).configurationIssues.length)
  const duplicateEndpoint = { ...fixture, goals: [...fixture.goals, goal('other-folder', [], ['e'])] }
  assert.ok(evaluateDirectAtomicRouteCoverage(duplicateEndpoint, { ...profile, terminalAutonomyClusterIds: ['folder', 'other-folder'] }).configurationIssues.length)
})


test('CQR-102 status projection retains configuration failures without missing path counts', () => {
  const malformed = { ...profile, profileId: 'fixture', landscapeId: 'L', label: 'fixture',
    clusterSelector: () => true, terminalAutonomyClusterIds: ['folder', 'missing'] }
  const compilation = { reports: [] } as unknown as Parameters<typeof evaluateRouteProfile>[2]
  const scope = evaluateRouteProfile(fixture, malformed, compilation)
  const rule = scope.rules.find(rule => rule.id === 'CQR-102')!
  assert.equal(rule.status, 'warn')
  assert.equal(rule.metrics?.missingDirectMotivationPath, 0)
  assert.equal(rule.metrics?.missingDirectTerminalPath, 0)
  assert.ok(rule.details?.some(detail => detail.includes('Missing or non-cluster terminal configuration: missing')))
})
