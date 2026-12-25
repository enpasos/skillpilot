import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { projectOutLearningUnits } from './learningUnitLayerProjection'
import { replayMathCoursePrerequisites } from './mathDurationStagePlacementPolicy'
import { fingerprintSemanticKindSourceGoal } from './goalBookModel'
import { createRouteProfiles } from './generateCurriculumQualityStatus'
import { withdrawnNationalTasks } from './lib/nationalCourseEndpoints'
import { deriveSemanticRouteProfiles } from './lib/semanticRouteInventory'
import { loadVerifiedPrerequisiteReductionContext, reviewBindingGoal } from './prerequisiteReductionProof'
import { buildApplicabilityCompilation, intersectApplicabilityJurisdictions } from './applicabilityCompiler'
import type { SkillLandscape } from '../src/landscapeTypes'
import { prepareLandscapeEntries, type LandscapeEntry } from '../src/hooks/useLandscapes'
import { applyCompositionViewProjection, applyPersonalCurriculumProjection } from '../src/utils/compositionViewRuntime'
import { normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { normalizeCanonicalLandscape } from '../src/utils/authoring/canonicalAuthoring'
import {
  collectCompositionProjectionRoleGoalIds,
  compileCompositionView,
  normalizeCompositionView,
  type CompositionViewNode,
} from '../src/utils/authoring/compositionViewAuthoring'

const routeProfiles = createRouteProfiles()
const prerequisiteReductionContext = await loadVerifiedPrerequisiteReductionContext()

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const readJson = (path: string) => JSON.parse(readFileSync(resolve(repoRoot, path), 'utf8'))
const raw = readJson('curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json') as SkillLandscape
const landscape = normalizeCanonicalLandscape(raw)
const goalById = new Map(landscape.goals.map((goal) => [goal.id, goal]))
const rawGoalById = new Map(raw.goals.map((goal) => [goal.id, goal]))
const physics = readJson('curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json') as SkillLandscape
const allRawGoals = new Map([...raw.goals, ...physics.goals].map(goal => [goal.id, goal]))
const allGoalById = new Map([...landscape.goals, ...normalizeCanonicalLandscape(physics).goals].map(goal => [goal.id, goal]))
const foreignDemand = readJson('app/scripts/config/math-foreign-acquisition-demand.json') as {
  views: Record<string, { goalId: string, consumerGoalId: string, requiresPath: string[], physicsViewId: string }[]>
}
const nodes = (roots: CompositionViewNode[]): CompositionViewNode[] => roots.flatMap(node =>
  [node, ...(node.kind === 'structure' ? nodes(node.children) : [])])
const reachable = (entries: LandscapeEntry[]) => {
  const index = new Map(entries.flatMap(entry => entry.goals.map(goal => [goal.id, goal] as const)))
  const found = new Set<string>()
  const visit = (id: string) => { if (found.has(id)) return; found.add(id); index.get(id)?.contains.forEach(visit) }
  entries.flatMap(entry => entry.goals).filter(goal => goal.tags.includes('root')).forEach(goal => visit(goal.id))
  return found
}
const common = [
  '61686d85-0301-550e-bab9-bd9411c3e7ce', '5dabf0b3-89b1-59a6-ae57-014f92becd3b',
  '6517427b-cf4e-5ebf-9a76-e1035617687c', 'dd6c5e08-0cc6-53c0-b317-ebaba277c776',
  '772b11c9-1348-5ab9-bc3f-458c46b312b6', 'a12bef54-7595-5f48-a7a8-9cfe1d8e9729',
  '4c6369b0-4b58-5ac0-915c-82c348ae1c14', '62a1c6f2-1775-5a19-98e0-ed3dd722039f',
  'c15fe32d-1c83-4127-b1a4-9125af3d8f5d', 'dbc13bb0-963b-49a8-a441-2183f4b64c8e',
]
const lkOnly = [
  '06ce2b1b-e888-5322-9ed9-dfc6d322956a', '04fe49bf-8c3e-5986-ae83-3c69c0c3e4c8',
  '8b3ce429-e6bb-5d33-b6aa-6ded41afc74c', '3bf1ce9e-f4d3-502e-9d6e-94f7b7f697d4',
  'ebc41c8b-5754-5161-9b07-f4525b9fd9b4', '0c5e2ed1-4efb-5bdb-a8e5-fe830eb92c85',
  '91311908-9209-58e4-8429-99dad9df546d',
]
const tasks = [
  'bbb340ed-1009-4966-ae96-bfea4437505a',
  '46bb8422-a822-46e1-8bcc-8b6475994b3a',
  '1429363f-628f-4f42-80e5-8a9a935147cc',
]
const changedPrerequisites = [
  '993a14e8-60f0-5764-9340-b2447a5fa84b', 'c0e34fa8-fde5-5a4e-9b84-c5d5db719b58',
  '972cc7e8-be9c-444c-ba45-98e817b3cf14', '91e2f564-3bc8-4924-af85-2a3fa84c1471',
]
const retiredCompatibilityGoalId = '972cc7e8-be9c-444c-ba45-98e817b3cf14'
const assessmentClusterId = '967d1863-1b9b-4798-8a35-ae4e9760e322'
// The semantic gate derives its endpoints from the same QA inventory. Assert
// the actual profiles without starting validateGraph's full-repository CLI.
const sharedRoute = routeProfiles.find(profile => profile.profileId === 'canonical-math-sek2')!
assert(sharedRoute, 'native QA Sek-II route profile missing')
assert.equal(sharedRoute.terminalAutonomyClusterIds.filter(id => id === assessmentClusterId).length, 1,
  'HE Q2.1 assessments must participate in native QA route/assessment gates')
const semanticRoute = deriveSemanticRouteProfiles(readJson('app/scripts/config/semantic-route-coverage.json'), new Map(), new Map(), routeProfiles)
  .find(profile => profile.profileId === sharedRoute.profileId)
assert(semanticRoute?.required, 'native semantic Sek-II route must remain required')
assert.equal(semanticRoute.terminalGoalClusterIds.filter(id => id === assessmentClusterId).length, 1,
  'HE Q2.1 assessments must participate in the required semantic route gate')
assert.deepEqual(rawGoalById.get(assessmentClusterId)?.contains, tasks)

// Applicability is a compiled eligibility cache, not a composition placement.
// These original assessments have no independent source-goal mapping: derive
// eligibility from all assessed prerequisites. The Land and national views
// below independently determine where the tasks are offered.
for (const id of tasks) {
  assert.equal(rawGoalById.get(id)?.extendedData?.applicabilityFromRequires, true, `${id}: assessment applicability must derive from all prerequisites`)
  assert.equal(rawGoalById.get(id)?.extendedData?.applicabilityMappingInheritance, 'boundary', `${id}: broad ancestor mappings must not supply assessment applicability`)
}
const applicability = buildApplicabilityCompilation().reports.find((report) => report.landscapeId === raw.landscapeId)
assert(applicability, 'Native applicability report missing for canonical Mathematics')
const applicabilityById = new Map(applicability.goals.map((goal) => [goal.goalId, goal]))
for (const id of tasks) {
  const task = rawGoalById.get(id)!
  const compiled = applicabilityById.get(id)!
  const expected = intersectApplicabilityJurisdictions(task.requires.map((requiredId) => applicabilityById.get(requiredId)!.compiledApplicability))
  assert(expected.includes('DE-HE'), `${id}: HE applicability lost`)
  assert.deepEqual(compiled.compiledApplicability, { jurisdiction: expected }, `${id}: assessment must use all-of prerequisite applicability`)
  assert.deepEqual(task.applicability, compiled.compiledApplicability, `${id}: committed applicability cache is stale`)
  assert.equal(compiled.evidence.length, expected.length * task.requires.length, `${id}: incomplete prerequisite evidence`)
  assert(compiled.evidence.every((entry) => entry.kind === 'assessment-requires' && task.requires.includes(entry.source.replace(/^requires /u, ''))), `${id}: assessment eligibility must not claim source coverage`)
}
const compiledCluster = applicabilityById.get(assessmentClusterId)!
const childJurisdictions = [...new Set(tasks.flatMap((id) => applicabilityById.get(id)!.compiledApplicability.jurisdiction ?? []))].sort()
assert.deepEqual(compiledCluster.compiledApplicability, { jurisdiction: childJurisdictions }, 'Assessment cluster must use child-union applicability')
assert.deepEqual(rawGoalById.get(assessmentClusterId)!.applicability, compiledCluster.compiledApplicability, 'Assessment cluster applicability cache is stale')
assert(compiledCluster.evidence.every((entry) => entry.kind === 'child-union'), 'Assessment cluster must not claim direct source coverage')
assert.deepEqual(applicability.findings.filter((finding) => [assessmentClusterId, ...tasks].includes(finding.goalId ?? '') && finding.severity !== 'diagnostic'), [], 'HE Q2.1 applicability must have no errors or warnings')

const kindLedger = readJson('curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json') as {
  decisions: Array<{ goalId: string, semanticKind: string, sourceFingerprint: string }>
}
const expectedKinds = new Map([
  ...changedPrerequisites.map((id) => [id, id === retiredCompatibilityGoalId ? 'runtimeSupport' : 'curricularAtomic'] as const),
  ['c01b1ce9-a667-4a46-b251-ec33ae602b15', 'programStructure'],
  [assessmentClusterId, 'curricularArea'],
  ...tasks.map((id) => [id, 'practiceAssessment'] as const),
])
for (const [id, kind] of expectedKinds) {
  const decisions = kindLedger.decisions.filter((decision) => decision.goalId === id)
  assert.equal(decisions.length, 1, `${id}: expected one semantic-kind classification`)
  assert.equal(decisions[0].semanticKind, kind, `${id}: structural repair must not change the semantic kind`)
  const rawGoal = rawGoalById.get(id)! as unknown as Record<string, unknown>
  assert.equal(decisions[0].sourceFingerprint, fingerprintSemanticKindSourceGoal(reviewBindingGoal(
    prerequisiteReductionContext, `${raw.landscapeId}:${id}`, rawGoal,
  )), `${id}: semantic-kind source binding is stale`)
  if (id === '993a14e8-60f0-5764-9340-b2447a5fa84b') {
    // Revised on 23 December 2026. Its classification binds the present goal and no longer needs the frozen comparison.
    assert.equal(decisions[0].sourceFingerprint, fingerprintSemanticKindSourceGoal(reviewBindingGoal(
      undefined, `${raw.landscapeId}:${id}`, rawGoal,
    )), `${id}: a revised goal is bound as it stands`)
  }
}
const heGkFiles = new Set(['de-he-sekii-gk.view.json', 'de-he-gk.view.json', 'de-he-gk-g8.view.json', 'de-he-gk-g9.view.json'])
// H1 (2026-12-03, point 6): only the inverse-function task is now
// also a regular Hessian LK offer, because Q2.1 explicitly covers it.
const heLkFiles = new Set(['de-he-sekii-lk.view.json', 'de-he-lk.view.json', 'de-he-lk-g8.view.json', 'de-he-lk-g9.view.json'])
const inverseTask = '1429363f-628f-4f42-80e5-8a9a935147cc'
const ancestorClosure = (start: string) => {
  const visited = new Set<string>()
  const visit = (id: string) => {
    for (const predecessor of goalById.get(id)?.requires ?? []) {
      if (visited.has(predecessor)) continue
      visited.add(predecessor)
      visit(predecessor)
    }
  }
  visit(start)
  return visited
}

// A qualitative parameter interpretation/problem formulation must not require
// parameter calibration or the antiderivative of 1/x through these old edges.
for (const id of changedPrerequisites) {
  assert(!ancestorClosure(id).has('3bf1ce9e-f4d3-502e-9d6e-94f7b7f697d4'), `${id}: compulsory logarithmic integration returned`)
}
for (const id of changedPrerequisites.slice(0, 2)) {
  for (const parameterId of changedPrerequisites.slice(2)) {
    assert(!goalById.get(id)!.requires.includes(parameterId), `${id}: reversed parameter prerequisite returned`)
  }
}

// Coverage stays explicitly authored. The certified atomic cuts retain smaller
// direct preparation bases and these literal final raw prerequisite witnesses.
const assessmentExpectations = new Map<string, {
  coveredIds: string[]
  requiredIds: string[]
  witnesses: string[][]
}>([
  ['bbb340ed-1009-4966-ae96-bfea4437505a', {
    coveredIds: [
      '61686d85-0301-550e-bab9-bd9411c3e7ce', '5dabf0b3-89b1-59a6-ae57-014f92becd3b',
      '6517427b-cf4e-5ebf-9a76-e1035617687c',
    ],
    requiredIds: ['6517427b-cf4e-5ebf-9a76-e1035617687c'],
    // Atomic tail cuts 648–649.
    witnesses: [
      ['bbb340ed-1009-4966-ae96-bfea4437505a', '6517427b-cf4e-5ebf-9a76-e1035617687c', '61686d85-0301-550e-bab9-bd9411c3e7ce'],
      ['bbb340ed-1009-4966-ae96-bfea4437505a', '6517427b-cf4e-5ebf-9a76-e1035617687c', '5dabf0b3-89b1-59a6-ae57-014f92becd3b'],
    ],
  }],
  ['46bb8422-a822-46e1-8bcc-8b6475994b3a', {
    coveredIds: [
      'dd6c5e08-0cc6-53c0-b317-ebaba277c776', '772b11c9-1348-5ab9-bc3f-458c46b312b6',
      'a12bef54-7595-5f48-a7a8-9cfe1d8e9729', '4c6369b0-4b58-5ac0-915c-82c348ae1c14',
      '62a1c6f2-1775-5a19-98e0-ed3dd722039f',
    ],
    requiredIds: ['a12bef54-7595-5f48-a7a8-9cfe1d8e9729', '62a1c6f2-1775-5a19-98e0-ed3dd722039f'],
    // Atomic tail cuts 810–812.
    witnesses: [
      ['46bb8422-a822-46e1-8bcc-8b6475994b3a', '62a1c6f2-1775-5a19-98e0-ed3dd722039f', '4c6369b0-4b58-5ac0-915c-82c348ae1c14'],
      ['46bb8422-a822-46e1-8bcc-8b6475994b3a', 'a12bef54-7595-5f48-a7a8-9cfe1d8e9729', '772b11c9-1348-5ab9-bc3f-458c46b312b6'],
      ['46bb8422-a822-46e1-8bcc-8b6475994b3a', 'a12bef54-7595-5f48-a7a8-9cfe1d8e9729', 'dd6c5e08-0cc6-53c0-b317-ebaba277c776'],
    ],
  }],
  ['1429363f-628f-4f42-80e5-8a9a935147cc', {
    coveredIds: ['c15fe32d-1c83-4127-b1a4-9125af3d8f5d', 'dbc13bb0-963b-49a8-a441-2183f4b64c8e'],
    requiredIds: ['dbc13bb0-963b-49a8-a441-2183f4b64c8e'],
    // Atomic tail cut 914.
    witnesses: [
      ['1429363f-628f-4f42-80e5-8a9a935147cc', 'dbc13bb0-963b-49a8-a441-2183f4b64c8e', 'c15fe32d-1c83-4127-b1a4-9125af3d8f5d'],
    ],
  }],
])
const assessed = new Set<string>()
for (const id of tasks) {
  const task = rawGoalById.get(id)
  assert(task?.examData, `${id}: task missing`)
  assert.equal(task.nodeKind, 'exam')
  const expected = assessmentExpectations.get(id)!
  assert.deepEqual(task.examData.coveredGoalIds, expected.coveredIds, `${id}: explicit assessment coverage changed`)
  assert.deepEqual(task.requires, expected.requiredIds, `${id}: current direct preparation basis changed`)
  for (const witness of expected.witnesses) {
    for (let index = 0; index < witness.length - 1; index += 1) {
      const source = witness[index]
      const prerequisite = witness[index + 1]
      assert(rawGoalById.get(source)?.requires.includes(prerequisite), `${id}: missing current preparation witness: ${source} -> ${prerequisite}`)
    }
  }
  for (const covered of task.examData.coveredGoalIds ?? []) {
    assert(common.includes(covered), `${id}: unrelated coverage added`)
    assert(!assessed.has(covered), `${id}: duplicate claimed coverage`)
    assessed.add(covered)
  }
  const scoring = task.examData.scoring!
  assert.equal(scoring.steps!.reduce((sum, step) => sum + step.points, 0), scoring.maxPoints)
  assert(scoring.passingPoints > 0 && scoring.passingPoints <= scoring.maxPoints)
  for (const forbidden of lkOnly) assert(!ancestorClosure(id).has(forbidden), `${id}: LK-only prerequisite introduced`)
}
assert.deepEqual([...assessed].sort(), [...common].sort())

const viewDir = 'curricula/DE/Gymnasium/composition-views/mathematik'
const memory = readFileSync(resolve(repoRoot, 'curricula/DE/Gymnasium/quality/memory-card-review/canonical-math-full.review.jsonl'), 'utf8')
  .trim().split('\n').map((line) => JSON.parse(line) as { goalId: string, status: string, memoryGoalIds?: string[] })
let checkedHe = 0
let checkedHeLk = 0
let checkedOtherLand = 0
// Before the 17 December course change the national views excluded all
// three tasks. Replay those views against the catalog they were built for.
const published = replayMathCoursePrerequisites(projectOutLearningUnits(raw),
  readJson('app/scripts/config/math-course-prerequisite-replay-20261217.json'))
export const publishedMathGoalById = new Map(published.goals.map(goal => [goal.id, goal]))
const archive: Record<string, string> = JSON.parse(gunzipSync(readFileSync(resolve(repoRoot,
  'backend/src/main/resources/curriculum-compatibility/mathematik-20261217.json.gz'))).toString('utf8'))
const files = readdirSync(resolve(repoRoot, viewDir)).filter(name => name.endsWith('.view.json'))
assert.deepEqual(Object.keys(archive).sort(), [
  'de-de-gk.view.json', 'de-de-lk.view.json', 'de-de-seki.view.json', 'de-de-sekii-gk.view.json', 'de-de-sekii-lk.view.json',
])
assert.deepEqual(files.filter(name => name.startsWith('de-de-')).sort(), Object.keys(archive).sort())
for (const name of files) {
  const view = normalizeCompositionView(readJson(`${viewDir}/${name}`))
  const { targetGoalIds, prerequisiteOnlyGoalIds } = collectCompositionProjectionRoleGoalIds(view.rootNodes, goalById)
  assert.equal(Boolean(view.scope.jurisdiction), !Object.hasOwn(archive, name), name)
  if (Object.hasOwn(archive, name)) {
    const earlier = normalizeCompositionView(JSON.parse(archive[name]))
    assert.equal(earlier.viewId, view.viewId, name)
    const previous = collectCompositionProjectionRoleGoalIds(earlier.rootNodes, publishedMathGoalById)
    for (const id of tasks) assert(!previous.targetGoalIds.has(id), `${name}: unexpected historical assessment ${id}`)

    // The national GK and LK cover the ten goals from E1 to Q1. Two assessments
    // follow in Q1. The one of E2 left when its blocks closed with tasks of their
    // own and stays in the Länder. Sek I alone offers none of them.
    const upper = name !== 'de-de-seki.view.json'
    assert.deepEqual(tasks.filter(id => withdrawnNationalTasks.has(id)), ['bbb340ed-1009-4966-ae96-bfea4437505a'])
    for (const id of [...common, ...tasks]) {
      assert.equal(targetGoalIds.has(id), upper && !withdrawnNationalTasks.has(id), `${name}: unexpected national target role for ${id}`)
      assert(!prerequisiteOnlyGoalIds.has(id), `${name}: unexpected preparation for ${id}`)
    }
    continue
  }
  if (!heGkFiles.has(name)) {
    const inverseOffered = heLkFiles.has(name)
    for (const id of tasks) {
      assert.equal(targetGoalIds.has(id), inverseOffered && id === inverseTask,
        `${name}: unexpected assessment offer for ${id}`)
    }
    if (inverseOffered) checkedHeLk += 1
    else checkedOtherLand += 1
    continue
  }
  checkedHe += 1
  assert.deepEqual(compileCompositionView(view, landscape).findings, [], `${name}: invalid composition`)
  const physicsView = normalizeCompositionView(readJson(`curricula/DE/Gymnasium/composition-views/physik/${name}`))
  const physicsTargets = collectCompositionProjectionRoleGoalIds(physicsView.rootNodes, allGoalById).targetGoalIds
  for (const id of [...common, ...tasks]) assert(targetGoalIds.has(id), `${name}: common content or endpoint missing: ${id}`)
  for (const id of lkOnly) {
    assert(!targetGoalIds.has(id), `${name}: LK-only Q2.1 content is a GK target`)
    if (prerequisiteOnlyGoalIds.has(id)) {
      // A conditional Physics acquisition template is not a Mathematics demand.
      // Ordinary support refs remain forbidden, as do fictitious foreign witnesses.
      const refs = nodes(view.rootNodes).filter(node => node.kind !== 'structure' && node.goalId === id)
      assert.equal(refs.length, 1, `${name}: ambiguous LK-only preparation reference: ${id}`)
      assert(refs[0].kind === 'goalEntry' && refs[0].projectionRole === 'prerequisiteOnly'
        && refs[0].acquisitionPlacement === true, `${name}: LK-only content hidden as ordinary support: ${id}`)
      const witnesses = foreignDemand.views[view.viewId]?.filter(witness => witness.goalId === id) ?? []
      assert(witnesses.length > 0, `${name}: LK-only acquisition template has no foreign demand: ${id}`)
      for (const witness of witnesses) {
        assert.equal(witness.physicsViewId, physicsView.viewId, `${name}: foreign demand refers to another Physics scope`)
        assert(physics.goals.some(goal => goal.id === witness.consumerGoalId), `${name}: missing Physics consumer`)
        assert(physicsTargets.has(witness.consumerGoalId), `${name}: foreign consumer is not a selected Physics target`)
        assert.equal(witness.requiresPath[0], witness.consumerGoalId)
        assert.equal(witness.requiresPath.at(-1), id)
        assert(witness.requiresPath.length > 1)
        for (let i = 1; i < witness.requiresPath.length; i++) {
          assert(allRawGoals.get(witness.requiresPath[i - 1])?.requires
            .some(required => required.split(':').at(-1) === witness.requiresPath[i]),
          `${name}: fictitious foreign preparation witness for ${id}`)
        }
      }
    }
  }
  const mathSeeds = [...targetGoalIds].filter(id => !goalById.get(id)?.contains.length)
  const mathLearning = new Set(mathSeeds.flatMap(id => [id, ...ancestorClosure(id)]))
  for (const id of lkOnly) assert(!mathLearning.has(id), `${name}: GK Mathematics alone requires LK-only Q2.1 content: ${id}`)
  const source = prepareLandscapeEntries([raw])
  const personal = source.map(entry => ({ ...entry, meta: { ...entry.meta, personalCurriculumProjection: {
    revision: 'atomic-prerequisite-learning-v1' as const, rootLandscapeId: raw.landscapeId, scopeRevision: name,
    seedAtomicGoalIds: mathSeeds, targetGoalIds: [...mathLearning], requiredByPaths: {},
  } } }))
  const visible = reachable(applyPersonalCurriculumProjection(
    normalizeLearnerProjectedEntries(applyCompositionViewProjection(source, view)), personal))
  for (const id of lkOnly) assert(!visible.has(id), `${name}: an unused foreign template became visible in GK Mathematics alone: ${id}`)
  for (const id of [...common, ...tasks]) {
    for (const predecessor of goalById.get(id)!.requires) {
      assert(targetGoalIds.has(predecessor) || prerequisiteOnlyGoalIds.has(predecessor), `${name}: direct route prerequisite missing: ${predecessor}`)
    }
  }
  for (const decision of memory.filter((item) => item.status === 'memory_required' && targetGoalIds.has(item.goalId))) {
    assert(decision.memoryGoalIds?.some((id) => targetGoalIds.has(id)), `${name}: required memory support missing: ${decision.goalId}`)
  }
}
assert.equal(checkedHe, 4)
assert.equal(checkedHeLk, 4)
assert.equal(checkedOtherLand, 87)
console.log(`HE Q2.1 regression passed for ${checkedHe} GK and ${checkedHeLk} LK views, ${checkedOtherLand} other Land views, five current and five archived national views. Assessment scope, applicability, caches, memory visibility and prerequisite paths checked.`)
