// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import { blockHoldsTask, COURSE_LEVELS, paperWithTask, type BlockTasks, type CoursePaper } from './lib/courseBlockTasks'
import { explicitAtomicEndpointApplies, resolveExplicitAtomicRouteEndpoints } from './lib/explicitAtomicRouteEndpoints'
import { evaluateDirectAtomicRouteCoverage } from './lib/directAtomicRouteCoverage'
import { validateHardDirectAtomicRoutes, type HardRouteSemanticKind } from './lib/hardLearningRouteValidation'
import { physicsBeforeCourse } from './lib/physicsCoursePredecessor'
import { PHYSICS_COURSE_PATH } from './lib/physicsQaStageTargets'
import { createRouteProfiles, evaluateRouteProfile, examReleaseCoverageIssues, routeProfileDefinitions } from './generateCurriculumQualityStatus'
import type { ApplicabilityCompilationResult } from './applicabilityCompiler'

const root = resolve(import.meta.dirname, '../..')
const physics = JSON.parse(readFileSync(resolve(root,
  'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json'), 'utf8')) as SkillLandscape
const actualIds = ['a8dc0290-9f80-5763-8943-e16b8d2aa860', 'b34f3e03-bbe7-5ede-941c-3f26c9b07bb8',
  'b3b365f4-4988-57d5-97cd-5d8446483ef7', '3efcce48-2a2d-5d81-958c-aa216eccaea3',
  '3b7b2b62-e39c-5936-b0d8-5406206e57b6',
  '57a03b38-5ec5-5e4f-b71a-4024bab1584c', '797f5e93-b5fd-5ee3-9fb2-fcc9e1d12a00',
  '7cfaf48e-e420-5c09-8ec2-932f0dba4d08', '884bd99b-2373-5174-af7c-c6813b91bd93',
  'bff1d8b0-fe2e-52e6-a467-dd0b6a1a4a04', 'e6a89922-75ce-53dd-9e7b-3a683398431c',
  'f41e4e30-794e-5ce4-ba5e-cc72712cd691', 'f602680f-ea75-5bed-ae87-72f6be34a99b']
// Own lower-stage closing tasks of E.2 (25 November 2026): total momentum of two carts for Hamburg
// and Thuringia, mean resultant force from two momentum measurements for Baden-Württemberg.
const arrowExam = '2569d84a-5bf1-542b-bc43-6ade1df971c4'
const forceClosingIds = ['d513289a-80a3-5e48-95d3-5791736cddba', '4af06e7e-c566-566d-bc99-53ada98fbf0e']
const measurementExam = 'cd182a3c-be23-5f5a-87f6-0898ea16cb74'
const measurementGoal = 'ce431132-dfc4-42c2-aff6-bd72035190f8'
const filmExam = '3c5bfda6-7bce-5857-ba47-51e2f367a034'
const meanAcceleration = '19872eeb-cfb0-5251-9a54-faaccb780fe1'
const handoverExam = '627f0953-1c61-5215-922e-158b39b78428'
const motionLaws = '262f807a-30d0-503e-986f-856cbd048e8e'
const resistanceExam = 'af4ed192-0202-509a-8e01-8c23844aa54c'
const resistance = '14fc5a25-0c9b-510f-8bdc-b3ec14704d07'
const closingIds = ['d8fc6295-d0db-59e5-bd90-080bbc508c3a', 'b50e9903-58b3-520d-96bf-d5bc1fe51ebf', arrowExam, ...forceClosingIds]
const byId = new Map(physics.goals.map(goal => [goal.id, goal]))
for (const heldGoalId of ['43b2c500-bbd9-5c92-9f3e-618d310e5690', '3a2accd7-639f-50e1-a7b1-5a9d3c2432a6',
  'bd349d82-6bec-54b4-8aad-6b32cb62dc88', 'bcc3adc6-867a-5d4f-86fb-a5abe69bf720']) {
  assert(!byId.has(heldGoalId), 'W1 keeps T/F and their tasks outside the active catalog until a voluntary role exists')
}
const chargeBalance = '9fe94c34-8100-5f4c-b646-69c1983f8adc'
const { assessments } = physicsBeforeCourse(root, physics)
const { blocks, papers } = JSON.parse(readFileSync(resolve(root, PHYSICS_COURSE_PATH), 'utf8')) as
  { blocks: (BlockTasks & { level: string; goalIds: string[] })[]; papers: CoursePaper[] }
const additions = { lower: [] as string[], upper: [] as string[] }
for (const { goalId } of assessments) {
  const task = byId.get(goalId)!
  const paper = paperWithTask(papers, goalId)
  if (paper) {
    const taught = new Set(blocks.filter(block => COURSE_LEVELS[paper.course].includes(block.level)).flatMap(block => block.goalIds))
    assert(task.examData!.coveredGoalIds!.every(id => taught.has(id)), goalId)
    additions[paper.course === 'seki' ? 'lower' : 'upper'].push(goalId)
    continue
  }
  const block = blocks.find(block => blockHoldsTask(block, goalId))!
  // A former edition may examine less than its block teaches today. Without an offer it ends no route.
  if (task.extendedData?.applicabilityProjection === 'excluded') {
    assert(block.withdrawnPracticeIds?.includes(goalId), goalId)
    assert(task.examData!.coveredGoalIds!.every(id => block.goalIds.includes(id)), goalId)
    continue
  }
  assert.deepEqual(new Set(task.examData!.coveredGoalIds), new Set(block.goalIds))
  additions[block.level === 'I' ? 'lower' : 'upper'].push(goalId)
}
const lowerEndpointIds = [measurementExam, filmExam, handoverExam, resistanceExam, ...closingIds, ...actualIds, chargeBalance,
  ...additions.lower]
assert.deepEqual(resolveExplicitAtomicRouteEndpoints(lowerEndpointIds, byId).issues, [])
assert.deepEqual(createRouteProfiles().find(profile => profile.profileId === 'canonical-physics-sek1')!.terminalAutonomyGoalIds,
  lowerEndpointIds,
  'Retain all existing lower-stage endpoints and add only the published Sek I course tasks.')
assert.equal(createRouteProfiles().find(profile => profile.profileId === 'canonical-physics-sek2')!
  .terminalAutonomyGoalIds?.includes(actualIds[4]) ?? false, false,
  'the lower lens-eye eligibility does not create an additional upper-stage endpoint obligation')
assert.deepEqual(byId.get(arrowExam)!.requires, ['b77a7e93-22f9-5722-a4cc-f18a149ab030'])
assert.deepEqual(byId.get(arrowExam)!.examData!.coveredGoalIds, ['b77a7e93-22f9-5722-a4cc-f18a149ab030'])
assert.ok(!createRouteProfiles().find(profile => profile.profileId === 'canonical-physics-sek2')!
  .terminalAutonomyGoalIds?.includes(arrowExam))
const energyDerivationExam = 'e0085acf-af64-5c73-8abf-85a5bbfbdaa6'
const energyDerivation = '2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b'
const ePhasePractice = '424b07df-bf66-5d7f-99f5-f28b32ad1f22'
const upperPhysicsRoutes = createRouteProfiles().find(profile => profile.profileId === 'canonical-physics-sek2')!
// The national route reaches these tasks in the upper stage. The
// underlying skills define applicability even where a Land teaches
// the same material earlier. Preparations alone must not trigger exams.
const upperCourseEndpoints = new Map([
  ['37eba8c7-c4be-5e27-86a1-9699af99387a', ['39ef1e8a-9203-5192-8c76-8e0c3322646f']], // colour matching
  ['a0f83a92-bf9e-5325-a914-4b5f09ac67e7', ['6d882aac-9658-5f0d-bf3d-9338f0143bbc']], // own resolution study
  ['7c2a3450-9b82-54e6-b302-358a964b34ec', ['677a192d-8bbe-57fc-bb7a-1c1ed5fba32b']], // acceleration experiment
  ['3efcce48-2a2d-5d81-958c-aa216eccaea3', ['8ac61062-f63e-5935-96ae-84014906c368']], // sound pressure
  ['f602680f-ea75-5bed-ae87-72f6be34a99b', ['af1094c1-511a-5aae-9e0a-3e9196a82d9a']], // transformer
  ['c2a6ce42-ba20-55c4-b958-c9edb4b98c4c', ['f06c581a-7157-584e-a692-99bcd613cff9']], // spectra
])
assert.deepEqual(resolveExplicitAtomicRouteEndpoints([...upperCourseEndpoints.keys()], byId).issues, [])
for (const id of upperCourseEndpoints.keys()) assert(upperPhysicsRoutes.terminalAutonomyGoalIds?.includes(id), id)
const courseEndpoints = new Map(upperCourseEndpoints)
courseEndpoints.set(chargeBalance, ['a6e48b88-51ed-5942-bdb8-8d2192652e0d', '25998fed-ea4d-4c3e-b606-e965b5d7f290'])
for (const { goalId } of assessments) courseEndpoints.set(goalId, byId.get(goalId)!.examData!.coveredGoalIds!)
for (const [id, covered] of courseEndpoints) {
  const exam = byId.get(id)!
  assert.deepEqual(exam.examData?.coveredGoalIds, covered, id)
  const basis = new Set([...covered, ...exam.requires])
  const selected = new Set(covered)
  assert(explicitAtomicEndpointApplies(exam, selected, basis), id)
  assert(!explicitAtomicEndpointApplies(exam, new Set(), basis), id)
  for (const required of basis) {
    const incomplete = new Set(basis)
    incomplete.delete(required)
    assert(!explicitAtomicEndpointApplies(exam, selected, incomplete), required)
  }
}
const establishedUpper = routeProfileDefinitions.find(profile => profile.profileId === upperPhysicsRoutes.profileId)!
assert.deepEqual(upperPhysicsRoutes.terminalAutonomyGoalIds, [...establishedUpper.terminalAutonomyGoalIds!, ...additions.upper],
  'Only the published Sek II course tasks supplement the upper inventory.')
assert.ok(upperPhysicsRoutes.terminalAutonomyClusterIds.includes(ePhasePractice))
assert.ok(byId.get(ePhasePractice)!.contains?.includes(energyDerivationExam))
assert.ok(!upperPhysicsRoutes.terminalAutonomyGoalIds?.includes(energyDerivationExam),
  'K3 already belongs to the upper E-phase terminal cluster')
assert.deepEqual(byId.get(energyDerivationExam)!.requires, [energyDerivation])
assert.deepEqual(byId.get(energyDerivationExam)!.examData!.coveredGoalIds, [energyDerivation])

assert(!upperPhysicsRoutes.terminalAutonomyGoalIds?.includes(filmExam))
assert(upperPhysicsRoutes.terminalAutonomyGoalIds?.includes(handoverExam))
assert(!upperPhysicsRoutes.terminalAutonomyGoalIds?.includes(resistanceExam))
const resistanceTask = byId.get(resistanceExam)!
assert.deepEqual(resistanceTask.requires, [resistance])
assert.deepEqual(resistanceTask.examData!.coveredGoalIds, [resistance])
assert(!explicitAtomicEndpointApplies(resistanceTask, new Set(), new Set([resistance])),
  'A course that needs resistance only as preparation does not acquire its assessment')
for (const id of ['bba51b09-e00f-5ee2-ad45-64b88327d54e', '940f7db8-a810-5aca-9a11-a612c8ba00b7']) {
  assert(upperPhysicsRoutes.terminalAutonomyGoalIds?.includes(id))
  const task = byId.get(id)!
  assert(explicitAtomicEndpointApplies(task, new Set(task.examData!.coveredGoalIds), new Set(byId.keys())))
  assert(!explicitAtomicEndpointApplies(task, new Set(task.examData!.coveredGoalIds), new Set()))
}
const flash = byId.get('cf93e0c9-f911-5305-af90-07dbb5c9f6fa')!
assert.deepEqual(flash.examData!.coveredGoalIds, [])
assert(!upperPhysicsRoutes.terminalAutonomyGoalIds?.includes(flash.id))
assert(!explicitAtomicEndpointApplies(flash, new Set(flash.requires), new Set(flash.requires)),
  'The combined problem does not certify any of its prerequisites individually')
assert(explicitAtomicEndpointApplies(flash, new Set([flash.id]), new Set()), 'Where the scope holds it, it closes only itself')
for (const [examId, skill, other] of [[filmExam, meanAcceleration, motionLaws], [handoverExam, motionLaws, meanAcceleration]]) {
  const task = byId.get(examId)!
  assert.deepEqual(task.requires, [skill])
  assert.deepEqual(task.examData!.coveredGoalIds, [skill])
  const basis = new Set([skill, other])
  assert(explicitAtomicEndpointApplies(task, new Set([skill]), basis))
  assert(!explicitAtomicEndpointApplies(task, new Set([other]), basis), 'Preparation alone must not trigger the other exam')
  assert(!explicitAtomicEndpointApplies(task, new Set([skill]), new Set([other])))
}

const measurement = byId.get(measurementExam)!
assert.deepEqual(measurement.requires, [measurementGoal])
assert.deepEqual(measurement.examData!.coveredGoalIds, [measurementGoal])
assert(explicitAtomicEndpointApplies(measurement, new Set([measurementGoal]), new Set([measurementGoal])))
assert(!explicitAtomicEndpointApplies(measurement, new Set(), new Set([measurementGoal])),
  'A preparation alone never adds the cart experiment to the assigned course')
assert(!explicitAtomicEndpointApplies(measurement, new Set([measurementGoal]), new Set()),
  'The measurement must actually be available before its assessment')

const lens = byId.get(actualIds[4])!
assert.deepEqual(lens.requires, ['84ddb244-e560-592f-9d43-e84c801fe5b4'])
assert.deepEqual(lens.examData!.coveredGoalIds, ['84ddb244-e560-592f-9d43-e84c801fe5b4'])
const offers: Array<[string, string[]]> = [
  [actualIds[4], ['DE-MV', 'DE-SL']], [actualIds[5], ['DE-SN']], [actualIds[6], ['DE-HH']],
  [actualIds[7], ['DE-SN', 'DE-ST', 'DE-TH']], [actualIds[8], ['DE-HH']],
  [actualIds[9], ['DE-SL', 'DE-SN']], [actualIds[10], ['DE-MV']],
  // Lane 11 independently activated FFX as a voluntary HE E.1 offer while retaining SN J9.
  [actualIds[11], ['DE-HE', 'DE-SN']],
  [actualIds[12], ['DE-SL', 'DE-SN']],
  [closingIds[0], ['DE-HH', 'DE-TH']],
  [closingIds[1], ['DE-BW']],
  [forceClosingIds[0], ['DE-BB', 'DE-BE', 'DE-BY', 'DE-HB', 'DE-HE', 'DE-MV', 'DE-NI',
    'DE-NW', 'DE-SH', 'DE-SL', 'DE-SN', 'DE-ST', 'DE-TH']],
  [forceClosingIds[1], ['DE-BY', 'DE-HB', 'DE-MV', 'DE-SN', 'DE-ST']],
]
for (const [id, jurisdictions] of offers) {
  const offered = byId.get(id)!
  assert.deepEqual(offered.applicability, { jurisdiction: jurisdictions })
  assert.deepEqual(offered.extendedData, { applicabilityMappingInheritance: 'boundary',
    applicabilityOverrides: { jurisdiction: jurisdictions } },
  'own task offers remain explicitly bounded; FromRequires cannot expand them')
  assert.deepEqual(offered.requires, offered.examData!.coveredGoalIds)
  assert.equal(offered.requires.length, 1)
  const course = (candidate: LearningGoal) => candidate.tags.filter(tag => tag === 'GK' || tag === 'LK').sort()
  assert.deepEqual(course(offered), course(byId.get(offered.requires[0])!),
    'a new task never expands the course profile of its assessed competency')
}
const actual = byId.get(actualIds[0])!
const canonicalLowerProfile = createRouteProfiles().find(profile => profile.profileId === 'canonical-physics-sek1')!
const canonicalLowerSelected = new Set(physics.goals.filter(canonicalLowerProfile.goalSelector).map(goal => goal.id))
assert.equal(explicitAtomicEndpointApplies(actual, canonicalLowerSelected, new Set(byId.keys())), false,
  'a8dc eligibility does not impose its E acceleration task on the canonical lower source scope')
assert.equal(explicitAtomicEndpointApplies(actual, new Set(actual.examData!.coveredGoalIds),
  new Set([...(actual.requires ?? []), ...actual.examData!.coveredGoalIds])), true,
  'the same task becomes applicable where its actual assessed competency and complete demand are selected')
for (const [ids, goals, existing, allowed] of [
  [['missing'], byId, new Set<string>(), undefined],
  [[actual.id, actual.id], byId, new Set<string>(), undefined],
  [[actual.id], byId, new Set([actual.id]), undefined],
  [[actual.id], new Map([[actual.id, { ...actual, type: 'cluster' as const }]]), new Set<string>(), undefined],
  [[actual.id], new Map([[actual.id, { ...actual, contains: ['child'] }]]), new Set<string>(), undefined],
  [[actual.id], new Map([[actual.id, { ...actual, examData: undefined }]]), new Set<string>(), undefined],
  [[actual.id], new Map([[actual.id, { ...actual, examData: { ...actual.examData!, reviewStatus: 'draft' as const } }]]), new Set<string>(), undefined],
  [[actual.id], byId, new Set<string>(), new Set<string>()],
] as const) assert(resolveExplicitAtomicRouteEndpoints(ids, goals, existing, allowed).issues.length > 0)

const goal = (id: string, requires: string[] = [], contains: string[] = []): LearningGoal => ({
  id, title: id, type: contains.length ? 'cluster' : 'atomic', requires, contains,
} as LearningGoal)
const task = (id: string, required: string): LearningGoal => ({ ...goal(id, [required]),
  examData: { reviewStatus: 'released', coveredGoalIds: [required] },
} as LearningGoal)
const directSource = { landscapeId: 'direct-endpoint-fixture', goals: [
  goal('a'), goal('g', ['a']), goal('h', ['a']), task('old', 'h'), task('new', 'g'), goal('folder', [], ['old']),
] } as SkillLandscape
const directProfile = { motivationAnchorGoalIds: ['a'], terminalAutonomyClusterIds: ['folder'],
  terminalAutonomyGoalIds: ['new'], goalSelector: (candidate: LearningGoal) => candidate.id === 'g' || candidate.id === 'h' }
assert.deepEqual(evaluateDirectAtomicRouteCoverage(directSource, directProfile).details, [])
assert.equal(evaluateDirectAtomicRouteCoverage(directSource, { ...directProfile, terminalAutonomyGoalIds: [] }).missingDirectTerminal.length, 1)
const semantic = new Map<string, HardRouteSemanticKind>([['a', 'orientation'], ['g', 'curricularAtomic'], ['h', 'curricularAtomic'],
  ['old', 'practiceAssessment'], ['new', 'practiceAssessment']])
const hardProfile = { scopeLabel: 'direct-endpoint-fixture', motivationAnchorGoalIds: ['a'],
  terminalGoalClusterIds: ['folder'], terminalGoalIds: ['new'], goalSelector: directProfile.goalSelector }
assert.deepEqual(validateHardDirectAtomicRoutes(directSource.goals, semantic, hardProfile), [])
assert(validateHardDirectAtomicRoutes(directSource.goals, semantic, { ...hardProfile, terminalGoalIds: ['missing'] }).length > 0)
assert(validateHardDirectAtomicRoutes(directSource.goals, semantic, { ...hardProfile, terminalGoalIds: ['folder'] }).length > 0)

// A complete paper draws on the whole course: it requires only the opening and covers no single goal completely.
const paper = { ...task('paper', 'a'), examData: { reviewStatus: 'released', coveredGoalIds: [], coveredStrands: ['Analysis'], demandLevels: ['AB2'] } } as unknown as LearningGoal
assert.deepEqual(examReleaseCoverageIssues(paper, ['a']), [])
assert.deepEqual(examReleaseCoverageIssues(paper), ['missing coveredGoalIds'])
assert.deepEqual(examReleaseCoverageIssues({ ...paper, requires: ['g'] }, ['a']), ['missing coveredGoalIds'])
assert.deepEqual(examReleaseCoverageIssues({ ...paper, requires: ['a', 'g'] }, ['a']), ['missing coveredGoalIds'])

const fixtureParent = resolve(root, 'app/node_modules/.tmp')
mkdirSync(fixtureParent, { recursive: true })
const fixture = mkdtempSync(resolve(fixtureParent, 'explicit-route-endpoints-'))
try {
  let serial = 0
  const invoke = (required: string, expose: boolean, ids = ['new']) => {
    const source = { landscapeId: 'explicit-cqr-fixture', goals: [
      { ...goal('root', [], ['a', 'g', 'outside', 'folder', 'new']), tags: ['root'] },
      goal('a'), goal('g', ['a']), goal('outside', ['a']), task('old', 'g'), task('new', required), goal('folder', [], ['old']),
    ] } as SkillLandscape
    const children = [{ kind: 'goalEntry', goalId: 'a' }, { kind: 'goalEntry', goalId: 'g' },
      { kind: 'goalEntry', goalId: 'old' }, ...(expose ? [{ kind: 'goalEntry', goalId: 'new' }] : []),
      { kind: 'goalEntry', goalId: 'outside', projectionRole: 'prerequisiteOnly' }]
    const file = resolve(fixture, `${serial++}.view.json`)
    writeFileSync(file, JSON.stringify({ viewId: 'explicit-stage-fixture', landscapeId: source.landscapeId,
      scope: { schoolForm: 'Gymnasium', stage: 'SekI' }, rootNodes: [
        { kind: 'structure', id: 'sek1', label: 'Sekundarstufe I', children },
      ] }))
    const profile = { ...directProfile, profileId: 'explicit-cqr-fixture', landscapeId: source.landscapeId,
      label: 'Explicit endpoint', compositionViewStage: 'SekI' as const,
      compositionViewRoutePathMode: 'visible-atomic' as const, clusterSelector: () => true, terminalAutonomyGoalIds: ids }
    return evaluateRouteProfile(source, profile, { reports: [], summary: { supportedValues: [] } } as unknown as ApplicabilityCompilationResult,
      [source], [file]).rules.find(rule => rule.id === 'CQR-104')!
  }
  assert.equal(invoke('g', true).status, 'pass')
  const missing = invoke('g', false)
  assert.equal(missing.status, 'fail')
  assert(missing.details?.some(detail => detail.includes('Missing terminal autonomy goal(s):') && detail.includes('new')))
  const outside = invoke('outside', false)
  assert.equal(outside.status, 'pass', 'raw unused POnly support cannot enroll an otherwise inapplicable task')
  assert.equal(outside.metrics?.requiredTerminalAutonomyGoals, 1)
  assert.equal(invoke('g', true, ['missing']).status, 'fail', 'an unresolved explicit endpoint cannot disappear behind a working cluster route')
} finally {
  rmSync(fixture, { recursive: true, force: true })
}
console.log(`Explicit atomic endpoints: ${lowerEndpointIds.length} released tasks with ${offers.length} exact bounded offers, 8 invalid configurations, CQR/direct/hard-semantic consumers, lower-only eligibility, missing task and out-of-basis cases passed.`)
