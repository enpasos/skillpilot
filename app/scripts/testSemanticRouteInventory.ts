// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { collectCompositionProjectionRoleGoalIds, normalizeCompositionView } from '../src/utils/authoring/compositionViewAuthoring'
import { createRouteProfiles } from './generateCurriculumQualityStatus'
import { fingerprintSemanticKindSourceGoal, parseSemanticKindLedger } from './goalBookModel'
import { loadGraphValidationLandscapes } from './lib/graphValidationInventory'
import { validateHardDirectAtomicRoutes } from './lib/hardLearningRouteValidation'
import { PHYSICS_ASSESSMENT_REPLAY_PATH, PHYSICS_COURSE_PATH } from './lib/physicsQaStageTargets'
import { auditSemanticLearningRoutes } from './auditSemanticLearningRoutes'
import { checkSemanticRoutePolicyMonotonicity, deriveSemanticRouteProfiles, legacySemanticRoutePolicy, loadSemanticRouteInventory, semanticRoutePolicyBaseRef, validateSemanticRoutePolicy, type SemanticRoutePolicy } from './lib/semanticRouteInventory'

const routeProfiles = createRouteProfiles()
const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const policy = JSON.parse(readFileSync(resolve(repositoryRoot, 'app/scripts/config/semantic-route-coverage.json'), 'utf8')) as SemanticRoutePolicy

test('semantic coverage accounts for every shared QA scope and preserves four required scopes', () => {
  validateSemanticRoutePolicy(policy)
  assert.equal(policy.scopes.length, 12)
  assert.deepEqual(policy.scopes.filter(scope => scope.status === 'required').map(scope => scope.scopeId).sort(), [
    'canonical-biology-sek2', 'canonical-math-sek1', 'canonical-math-sek2', 'canonical-physics-sek2',
  ])
  const derived = deriveSemanticRouteProfiles(policy, new Map(), new Map(), routeProfiles)
  assert.equal(derived.length, 6)
  for (const profile of derived) {
    const shared = routeProfiles.find(candidate => candidate.profileId === profile.profileId)!
    assert.equal(profile.motivationAnchorGoalIds, shared.motivationAnchorGoalIds)
    assert.equal(profile.terminalGoalClusterIds, shared.terminalAutonomyClusterIds)
    assert.equal(profile.terminalGoalIds, shared.terminalAutonomyGoalIds,
      'hard semantic routes retain the same explicit assessment endpoints as CQR')
  }
})

test('omitted, duplicated, foreign and unexplained scopes fail closed', () => {
  const mutations: Array<(copy: SemanticRoutePolicy) => void> = [
    copy => { copy.scopes.pop() },
    copy => { copy.scopes.push(copy.scopes[0]!) },
    copy => { copy.scopes[0]!.scopeId = 'foreign-scope' },
    copy => { delete copy.scopes.find(scope => scope.status === 'pending-route-evidence')!.reason },
    copy => { copy.ledgerSources.pop() },
    copy => { copy.ledgerSources.push(copy.ledgerSources[0]!) },
    copy => { copy.scopes.find(scope => scope.status === 'pending-semantic-ledger')!.status = 'required' },
  ]
  for (const mutate of mutations) {
    const copy = structuredClone(policy)
    mutate(copy)
    assert.throws(() => validateSemanticRoutePolicy(copy), /Semantic route inventory:/)
  }
})

test('Git-base coverage cannot lose required scopes, covered owners or established route-node boundaries', () => {
  checkSemanticRoutePolicyMonotonicity(policy, legacySemanticRoutePolicy())
  const changes: Array<(copy: SemanticRoutePolicy) => void> = [
    copy => { copy.scopes.find(scope => scope.scopeId === 'canonical-biology-sek2')!.status = 'pending-route-evidence'; copy.scopes.find(scope => scope.scopeId === 'canonical-biology-sek2')!.reason = 'Attempted downgrade' },
    copy => { copy.scopes.find(scope => scope.scopeId === 'canonical-math-sek1')!.status = 'pending-route-evidence'; copy.scopes.find(scope => scope.scopeId === 'canonical-math-sek1')!.reason = 'Attempted downgrade' },
    copy => { copy.ledgerSources[0]!.routeNodeScope = 'canonical-prerequisites' },
    copy => { copy.ledgerSources.splice(1, 1); for (const scope of copy.scopes.filter(scope => scope.scopeId.startsWith('canonical-physics-'))) { scope.status = 'pending-semantic-ledger'; scope.reason = 'Attempted owner removal' } },
  ]
  for (const change of changes) {
    const changed = structuredClone(policy)
    change(changed)
    assert.throws(() => checkSemanticRoutePolicyMonotonicity(changed, policy), /coverage lowered|boundary changed|owner removed/)
  }
  const movedCurrentLedger = structuredClone(policy)
  movedCurrentLedger.ledgerSources[0]!.path = 'curricula/DE/Gymnasium/quality/current-reviewed-math-ledger.json'
  checkSemanticRoutePolicyMonotonicity(movedCurrentLedger, policy)
})

test('CI requires an explicit workflow base, while local checks default to origin/main', () => {
  assert.equal(semanticRoutePolicyBaseRef({}), 'origin/main')
  const previousPushSha = 'a'.repeat(40)
  assert.equal(semanticRoutePolicyBaseRef({ CI: 'true', SEMANTIC_ROUTE_POLICY_BASE: previousPushSha }), previousPushSha)
  assert.throws(() => semanticRoutePolicyBaseRef({ CI: 'true' }), /trusted workflow event/)
  for (const invalid of ['', ' ', '-main', 'HEAD:policy.json']) {
    assert.throws(() => semanticRoutePolicyBaseRef({ SEMANTIC_ROUTE_POLICY_BASE: invalid }), /invalid policy base ref/)
  }
})

function ledgerFixture() {
  const landscape = { landscapeId: 'fixture', goals: [{ id: 'atom', title: 'Understanding', requires: [], contains: [] }] }
  const ledger = {
    ...JSON.parse(readFileSync(resolve(repositoryRoot, policy.ledgerSources[2]!.path), 'utf8')),
    sourceLandscapeId: 'fixture', sourceLandscapePath: 'curricula/fixture.json',
    counts: { curricularAtomic: 1, curricularArea: 0, practiceAssessment: 0, programStructure: 0, memory: 0, runtimeSupport: 0, orientation: 0, total: 1 },
    decisions: [{ goalId: 'atom', semanticKind: 'curricularAtomic', decisionStatus: 'authoritative',
      decisionBasis: 'reviewed-current-pilot-curricular-atomic', sourceFingerprint: fingerprintSemanticKindSourceGoal(landscape.goals[0]!) }],
  }
  return { ledger, landscape }
}

test('all publication and release ledgers use the same closed current fingerprint contract', () => {
  const { ledger, landscape } = ledgerFixture()
  assert.equal(parseSemanticKindLedger(ledger, landscape, 'fixture', 'curricula/fixture.json').semanticKindByGoalId.get('atom'), 'curricularAtomic')
  for (const field of ['sourceLandscapeId', 'sourceLandscapePath', 'sourceFingerprintContractId']) {
    assert.throws(() => parseSemanticKindLedger({ ...ledger, [field]: 'wrong' }, landscape, 'fixture', 'curricula/fixture.json'))
  }
  for (const change of [
    { decisionStatus: 'candidate' }, { semanticKind: 'unknown' }, { sourceFingerprint: `sha256:${'0'.repeat(64)}` },
  ]) assert.throws(() => parseSemanticKindLedger({ ...ledger, decisions: [{ ...ledger.decisions[0], ...change }] }, landscape, 'fixture', 'curricula/fixture.json'))
  assert.throws(() => parseSemanticKindLedger({ ...ledger, decisions: [...ledger.decisions, ...ledger.decisions] }, landscape, 'fixture', 'curricula/fixture.json'), /duplicate decision/)
  assert.throws(() => parseSemanticKindLedger({ ...ledger, decisions: [] }, landscape, 'fixture', 'curricula/fixture.json'))
  assert.throws(() => parseSemanticKindLedger({ ...ledger, counts: { ...ledger.counts, curricularAtomic: 0 } }, landscape, 'fixture', 'curricula/fixture.json'), /count/)
  assert.throws(() => parseSemanticKindLedger(ledger, { ...landscape, goals: [{ ...landscape.goals[0], title: 'Changed understanding' }] }, 'fixture', 'curricula/fixture.json'), /stale semantic-kind decision/)
})

test('the actual audit validates current ledgers and records pending routes without granting them coverage', async () => {
  const report = await auditSemanticLearningRoutes(repositoryRoot)
  assert.deepEqual(report.summary, {
    registeredScopes: 12, directlyRequiredScopes: 4, ledgerBackedScopes: 6,
    passingScopes: 5, failingScopes: 1, unavailableScopes: 6, routeFindings: 1,
  })
  for (const scope of report.scopes.filter(scope => scope.status === 'required')) assert.equal(scope.outcome, 'pass', scope.scopeId)
  assert.deepEqual(report.scopes.filter(scope => scope.outcome === 'fail').map(scope => [scope.scopeId, scope.findings!.length]), [
    ['canonical-chemistry-sek2', 1],
  ])
  for (const [scopeId, count] of [['canonical-physics-sek1', 136], ['canonical-physics-sek2', 412]] as const) {
    const scope = report.scopes.find(scope => scope.scopeId === scopeId)!
    assert.equal(scope.selectedCurricularGoals, count)
    assert.deepEqual(scope.findings, [])
  }
  for (const path of [PHYSICS_ASSESSMENT_REPLAY_PATH, PHYSICS_COURSE_PATH]) {
    assert.equal(report.inputBindings.filter(binding => binding.path === path).length, 1)
  }
  // The field-model assessment and released K4 each close through the early arrow goal.
  for (const terminal of ['b4175564-4397-5c08-90ba-4f13231a75ec', '2569d84a-5bf1-542b-bc43-6ade1df971c4']) {
    assert.deepEqual(report.directedQuantityArrows.paths.find(row => row.goalId === terminal)?.path,
      [terminal, 'b77a7e93-22f9-5722-a4cc-f18a149ab030'])
  }
  assert.equal(report.inputBindings.filter(binding => binding.path.endsWith('.semantic-kinds.json')).length, 4)
  assert.deepEqual(report.inputBindings.filter(binding => binding.path.includes('/composition-views/physik/')).map(binding => binding.path).sort(),
    ['de-by-seki', 'de-de-gym-seki-physics', 'de-de-gym-sekii-physics-gk', 'de-de-gym-sekii-physics-lk']
      .map(name => `curricula/DE/Gymnasium/composition-views/physik/${name}.view.json`))
  assert.deepEqual(report.scopeAlignmentDebt, [], 'Every national stage target has an explicit learning place.')
})

let routeInventory: ReturnType<typeof loadSemanticRouteInventory> | undefined
const currentRoutes = () => routeInventory ??= loadSemanticRouteInventory(repositoryRoot,
  loadGraphValidationLandscapes(resolve(repositoryRoot, 'curricula')))

test('Physics course tasks close the new Sek I routes and keep the earlier stage obligations', async () => {
  const { goals, semanticKindByGoalId, profiles } = await currentRoutes()
  const lower = profiles.find(row => row.profileId === 'canonical-physics-sek1')!
  const upper = profiles.find(row => row.profileId === 'canonical-physics-sek2')!
  const findings = (profile: typeof lower) => validateHardDirectAtomicRoutes(goals, semanticKindByGoalId, profile)
    .map(finding => finding.goalId).sort()
  assert.deepEqual(findings(lower), [])
  const additions = new Set([
    '75b54399-a374-5b4f-b43c-15f3ad0fd637', '475f1b44-816b-5093-9051-b10287548bd5', 'd26fa085-0ace-5c59-b081-089df671db08',
    // The closing tasks of grades 5 to 10 that examine the same three goals since 24 December 2026.
    '50dbf807-57c1-524f-bfc7-87b954b26cf0', 'e84af9c0-08ba-5c7e-831e-10a2be3bf1f1', '9738c60c-1ffd-5bcb-91c2-6494ac4806fb',
  ])
  assert.deepEqual(findings({ ...lower, terminalGoalIds: lower.terminalGoalIds!.filter(id => !additions.has(id)) }), [
    '982df2f3-e040-5f4b-b668-0fe05d994b29', 'af1c3116-5b55-55f5-86da-8c2cfe2c550c', 'ce14a7e7-7e2a-517f-a465-78ba3fbe414d',
  ])

  // The earlier terminal findings closed through their actual ordinary
  // goals. No new assessment may substitute for those learning places.
  const earlier = new Set(['af5dfdbc-5fd6-5c3e-a81b-093cb7c14b93', '0f6b798b-594e-5480-8c5f-95e2486a4d85'])
  const lost = findings({ ...lower, goalSelector: goal => lower.goalSelector(goal) && !earlier.has(goal.id) })
  assert.deepEqual(lost, [
    // e0932fef also passes further ordinary goals since its prerequisites were completed on 24 December 2026.
    '14cc61c4-4909-5671-b1ee-930a02cb9f51', '50521f0d-71b1-51cf-b30d-650e3abf3036',
  ])
  // The reactor moved to Sek I. Its original Sek II obligation remains.
  const reactor = '68034218-8f3e-5f7f-ae4e-ed057dd4e44e'
  assert(upper.goalSelector(goals.find(goal => goal.id === reactor)!))
  assert(findings({ ...upper, goalSelector: goal => upper.goalSelector(goal) && goal.id !== reactor })
    .includes('74a32716-2b46-5d96-8b57-3f6edb90e088'))
})

test('the harmonic series requires its own assessed LK route and keeps Land offers unchanged', async () => {
  const { goals, semanticKindByGoalId, profiles } = await currentRoutes()
  const origin = '565fcd3f-52cd-5402-a0ac-a1069ed9c598'
  // The closing task of its block since 27 December 2026. The former one stays in the catalog without a course.
  const terminal = '800ce73c-75c5-5e9d-b3c4-816b34e07d16'
  const former = '2f4b2db0-c4e6-5229-bc51-6b6f189b21e3'
  const profile = profiles.find(row => row.profileId === 'canonical-math-sek2')!
  assert.deepEqual(profiles.filter(row => row.terminalGoalIds?.includes(terminal)).map(row => row.profileId), [profile.profileId])
  const byId = new Map(goals.map(goal => [goal.id, goal]))
  const task = byId.get(terminal)!
  assert.equal(semanticKindByGoalId.get(terminal), 'practiceAssessment')
  assert.deepEqual(task.requires, [origin])
  assert.deepEqual(task.examData!.coveredGoalIds, [origin])
  // Without the former task the present one alone has to close the route.
  const present = { ...profile, terminalGoalIds: profile.terminalGoalIds!.filter(id => id !== former) }
  const findings = (graph = goals, scope = present) =>
    validateHardDirectAtomicRoutes(graph, semanticKindByGoalId, scope).map(finding => finding.goalId)
  assert.deepEqual(findings(), [])
  const removed = { ...present, terminalGoalIds: present.terminalGoalIds.filter(id => id !== terminal) }
  assert.deepEqual(findings(goals, removed), [origin])
  assert.deepEqual(findings(goals.map(goal => goal.id === terminal
    ? { ...task, examData: { ...task.examData!, coveredGoalIds: [] } } : goal)), [origin])
  assert(findings(goals.map(goal => goal.id === terminal ? { ...task, requires: [] } : goal)).includes(origin))

  // Include inherited targets so placing the assessment inside a Land subtree fails too.
  const directory = resolve(repositoryRoot, 'curricula/DE/Gymnasium/composition-views/mathematik')
  const rootIds = new Map([[profile.landscapeId, 'c01b1ce9-a667-4a46-b251-ec33ae602b15']])
  const offers: string[] = []
  for (const file of readdirSync(directory).filter(name => name.endsWith('.view.json'))) {
    const view = normalizeCompositionView(JSON.parse(readFileSync(resolve(directory, file), 'utf8')))
    const { targetGoalIds, prerequisiteOnlyGoalIds } = collectCompositionProjectionRoleGoalIds(view.rootNodes, byId, rootIds)
    assert(!prerequisiteOnlyGoalIds.has(terminal), file)
    assert(!targetGoalIds.has(former) && !prerequisiteOnlyGoalIds.has(former), file)
    if (targetGoalIds.has(terminal)) {
      assert(targetGoalIds.has(origin), file)
      offers.push(view.viewId)
    }
  }
  assert.deepEqual(offers.sort(), ['de-de-gym-math-lk', 'de-de-gym-sekii-math-lk'])
})

test('Path B closes five mathematics blocks through their own assessed Sek II routes', async () => {
  const { goals, semanticKindByGoalId, profiles } = await currentRoutes()
  const profile = profiles.find(row => row.profileId === 'canonical-math-sek2')!
  const blocks: { id: string; taskId?: string; goalIds: string[] }[] =
    JSON.parse(readFileSync(resolve(repositoryRoot, 'scripts/config/canonical-course-mathematik.json'), 'utf8')).blocks
  const terminals = new Set<string>()
  for (const blockId of [
    '4c5ee925-1b2c-5301-b852-9ab30f86fc46', 'daa79c05-c226-5a30-bb36-e3cb29e738b5',
    '46414402-7476-5573-aeee-0210944b58b5', '5061ee84-ccf0-5b9d-a255-1717bc4f9b9e',
    '3b2c7b6c-e463-5ef2-9c33-a2b8f991146f',
  ]) {
    const block = blocks.find(row => row.id === blockId)
    assert(block?.taskId, blockId)
    const { taskId, goalIds } = block
    assert.deepEqual(profiles.filter(row => row.terminalGoalIds?.includes(taskId)).map(row => row.profileId), [profile.profileId])
    assert.equal(semanticKindByGoalId.get(taskId), 'practiceAssessment')
    assert.deepEqual(goals.find(goal => goal.id === taskId)?.examData?.coveredGoalIds, goalIds, taskId)
    terminals.add(taskId)
  }
  assert.equal(terminals.size, 5)
  assert.deepEqual(validateHardDirectAtomicRoutes(goals, semanticKindByGoalId, profile), [])
  // The packet task uses a union of events. It does not award that preparation.
  const union = '71d1fd4d-8471-5f25-94a0-4c531a74783c'
  const packets = '6d1f4293-2973-5b1c-94bd-f3f61af2470d'
  const task = goals.find(goal => goal.id === packets)!
  assert(terminals.has(packets) && task.requires?.includes(union))
  assert(!task.examData!.coveredGoalIds!.includes(union))
  // Q1 examines the union in a task of its own. The mutations below leave that second route out.
  const withoutEdge = (graph: typeof goals, taskIds: Set<string>) => graph.map(goal => taskIds.has(goal.id)
    ? { ...goal, requires: goal.requires!.filter(id => id !== union) } : goal)
  // The former edition of the packet task stays in the archive and closes nothing.
  const otherTasks = new Set(goals.filter(goal => goal.id !== packets && goal.requires?.includes(union)
    && goal.extendedData?.applicabilityProjection !== 'excluded').map(goal => goal.id))
  assert(goals.filter(goal => otherTasks.has(goal.id)).every(goal => goal.examData?.coveredGoalIds?.includes(union)))
  const packetsOnly = withoutEdge(goals, otherTasks)
  const findings = (graph: typeof goals) =>
    new Set(validateHardDirectAtomicRoutes(graph, semanticKindByGoalId, profile).map(finding => finding.goalId))
  const withoutOtherTasks = findings(packetsOnly)
  assert(!withoutOtherTasks.has(union), 'the packet task alone keeps the route')
  assert.deepEqual(findings(withoutEdge(packetsOnly, new Set([packets]))), new Set([...withoutOtherTasks, union]))
  const cut = packetsOnly.map(goal => terminals.has(goal.id) ? { ...goal, requires: [] } : goal)
  assert.deepEqual(findings(cut), new Set([...withoutOtherTasks, ...terminals, union]))
})

test('the Bavarian Ph9.2 path proves only its own assessed terminal and requires every explicit placement and edge', async () => {
  const { goals, semanticKindByGoalId, ownerByGoalId, profiles } = await currentRoutes()
  const scope = 'canonical-physics-sek1'
  const profile = profiles.find(row => row.profileId === scope)!
  const terminal = '93cdaa49-88e8-5e26-8506-656366d9ce3c'
  const path = profile.terminalCoursePaths!.get(terminal)!
  assert.deepEqual(path.map(id => id.slice(0, 8)), ['93cdaa49', '904670af', 'd2860d7f', '4a7cbe83', '5c44b9ba'])
  const ids = (current = profile, graph = goals, kinds = semanticKindByGoalId) =>
    validateHardDirectAtomicRoutes(graph, kinds, current).map(finding => finding.goalId).sort()
  const pending = ids()
  assert(!pending.includes(terminal))
  const missing = [...pending, terminal].sort()
  const by = 'curricula/DE/Gymnasium/composition-views/physik/de-by-seki.view.json'
  for (const id of path) {
    const qa = createRouteProfiles(repositoryRoot, { readText(file) {
      const text = readFileSync(file, 'utf8')
      if (file !== resolve(repositoryRoot, by)) return text
      return JSON.stringify(JSON.parse(text, (_, node) => node?.goalId === id && node.kind === 'goalEntry'
        ? { ...node, projectionRole: 'prerequisiteOnly' } : node))
    } })
    const removed = deriveSemanticRouteProfiles(policy, semanticKindByGoalId, ownerByGoalId, qa).find(row => row.profileId === scope)!
    assert.deepEqual(goals.filter(removed.goalSelector), goals.filter(profile.goalSelector))
    assert.deepEqual(ids(removed), missing, id)
  }
  for (const [index, id] of path.slice(1).entries()) {
    const cut = goals.map(goal => goal.id === path[index] ? { ...goal, requires: goal.requires.filter(req => req !== id) } : goal)
    assert(ids(profile, cut).includes(terminal), id)
  }
  const task = goals.find(goal => goal.id === terminal)!
  const noCredit = goals.map(goal => goal.id === terminal
    ? { ...task, examData: { ...task.examData!, coveredGoalIds: [] } } : goal)
  assert.deepEqual(ids(profile, noCredit), missing)
  const copy = { ...task, id: 'another-terminal' }
  assert.deepEqual(ids({ ...profile, terminalGoalClusterIds: [...profile.terminalGoalClusterIds, copy.id] },
    [...goals, copy], new Map(semanticKindByGoalId).set(copy.id, 'practiceAssessment')), [...pending, copy.id].sort())
})
