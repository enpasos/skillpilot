// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SkillLandscape } from '../src/landscapeTypes'
import type { CompositionView, CompositionViewNode } from '../src/utils/authoring/compositionViewAuthoring'
import { projectCatalogLearningUnits } from '../src/utils/catalogLearningUnits'
import { loadCurrentCurriculumCatalog } from './currentCurriculumCatalog'
import { expectedCourse, generateLearningUnitQualityStatus, hasVerifiedCourseBaseline, projectSchoolOffering } from './generateLearningUnitQualityStatus'
import { UnitGraph, type UnitGraphLandscape } from './lib/learningUnitContracts'
import { evaluateUnitMaturity, type AuditedOffering, type ExpectedOffering, type ScopeBaseline } from './lib/learningUnitMaturity'
import { reviewAlgebraUnits, sameRecordedBackend, unchangedAlgebraCardBranch } from './lib/m8LinearAlgebraUnitReviews'
import { readGoalExercises } from './lib/unitLearningMaterialCatalog'
import { liveVerificationInputs } from './lib/verificationInputSnapshot'
import { projectSourceViewUnits } from './lib/viewLearningUnits'
import { buildM8PilotInventory, inventorySchoolUnits, readSchoolMaterialSources } from './reportM8PilotInventory'
import { listRepositorySchoolOfferings } from './reportMathPhysicsNativeInventory'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const courseDir = 'curricula/US/MIT_OCW/18.06-aligned'
const read = (file: string) => JSON.parse(readFileSync(join(root, file), 'utf8'))
const catalogPath = courseDir + '/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json'
const course: SkillLandscape = read(catalogPath)
const physicsId = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
const pilot = buildM8PilotInventory()
const algebra = pilot.offerings.find(o => o.mode === 'standaloneCatalog')
const hesse = pilot.offerings.find(o => o.mode === 'repositorySchoolOffering')
assert(algebra && 'didacticCaseCount' in algebra && hesse && 'assessmentRoutes' in hesse)
const declared = expectedCourse(course)
const ids = course.goals.filter(g => g.semanticKind === 'curricularAtomic').map(g => g.id)
const baseline: ScopeBaseline = { currentM7: true, expectedGoalIds: ids, verifiedGoalIds: ids }

const schools = loadCurrentCurriculumCatalog(liveVerificationInputs).entries.map(x => x.landscape) as unknown as SkillLandscape[]
const physics = schools.find(s => s.landscapeId === physicsId)!
const goals = new Map(schools.flatMap(s => s.goals).map(g => [g.id, g]))
const graph = new UnitGraph(schools as unknown as UnitGraphLandscape[])
const national = listRepositorySchoolOfferings([physics])
const status = await generateLearningUnitQualityStatus()
const profile = read(catalogPath).courseQualityProfile
const measuredMaterial = ['manual', 'autopilot'].map(mode => read(courseDir + '/reviews/units/' + mode + '.json').courseContentSha256)
assert(hasVerifiedCourseBaseline(course, profile, measuredMaterial))
assert(!hasVerifiedCourseBaseline(course, { ...profile, contentSha256: 'sha256:' + 'b'.repeat(64) }, measuredMaterial))
assert(!hasVerifiedCourseBaseline(course, profile, measuredMaterial.slice(0, 1)))
assert(!hasVerifiedCourseBaseline({ ...course, learningUnitCoverage: 'partial' }, profile, measuredMaterial))
for (const invalid of [
  null, { ...profile, schemaVersion: 2 }, { ...profile, profileId: 'other-course' }, { ...profile, scope: 'partial' },
  { ...profile, contentSha256: 'unbound' }, { ...profile, levels: profile.levels.slice(0, 1) },
  { ...profile, levels: [...profile.levels.slice(0, 7), { ...profile.levels[7], status: 'verified' }] },
  { ...profile, levels: profile.levels.map((row: object, i: number) => i === 6 ? { ...row, status: 'partial' } : row) },
  { ...profile, levels: profile.levels.map((row: object, i: number) => i === 2 ? { ...row, evidence: [] } : row) },
  { ...profile, levels: profile.levels.map((row: object, i: number) => i === 4 ? { ...row, evidence: ['unverified'] } : row) },
]) assert(!hasVerifiedCourseBaseline(course, invalid, measuredMaterial))
const [published] = status.courses
const blockSource = 'backend/src/main/java/com/skillpilot/backend/service/BlockAssessment.java'
assert.equal(published.inputs[blockSource], 'sha256:' + createHash('sha256').update(readFileSync(join(root, blockSource))).digest('hex'))
const [school] = status.schoolControls
assert.equal(school.landscapeId, physicsId)
assert.equal(school.subjectMaturity, 'M7')
assert.deepEqual(school.offerings.map(s => s.offeringId).sort(), national.map(s => s.key).sort())
assert.equal(school.expectedOfferings, 127)
assert.equal(school.fullyValidatedOfferings, 0)
assert.deepEqual(school.offerings.filter(s => s.audited).map(s => s.offeringId), [hesse.offeringId])
assert.deepEqual(status.courses.map(c => c.landscapeId), [course.landscapeId])

// A single source view can serve multiple course-profile selections. Each remains its own offering/context.
const shared = school.offerings.find(row => school.offerings.some(other => other.viewId === row.viewId && other.offeringId !== row.offeringId))!
const reused = school.offerings.find(row => row.viewId === shared.viewId && row.offeringId !== shared.offeringId)!
assert.notEqual(shared.projectionSha256, reused.projectionSha256)

function entries(nodes: CompositionViewNode[]): CompositionViewNode[] {
  return nodes.flatMap(node => node.kind === 'structure' ? entries(node.children) : [node])
}

const schoolDeclarations: ExpectedOffering[] = []
for (const state of ['he', 'be']) {
  const view: CompositionView = read(`curricula/DE/Gymnasium/composition-views/physik/de-${state}-sekii-gk.view.json`)
  const offering = national.find(s => s.key.endsWith(`DE-${state.toUpperCase()}|SekII|-|GK`))!
  const original = projectSchoolOffering(physics, view, offering, graph, goals)
  schoolDeclarations.push(original.expected)
  const reported = school.offerings.find(s => s.offeringId === offering.key)!
  assert.equal(reported.projectionSha256, original.projectionSha256)
  assert.equal(reported.viewId, view.viewId)

  const projection = projectSourceViewUnits(physics, view, { graph, courseProfile: 'GK' })
  const valid = inventorySchoolUnits(projection, goals)
  assert.equal(valid.expectedUnitCount, reported.expectedUnits)
  const swapped = structuredClone(projection)
  const [a, b] = swapped.units.filter(u => u.ownGoalIds.length)
  const aFirst = a.ownGoalIds[0]
  a.ownGoalIds[0] = b.ownGoalIds[0]
  b.ownGoalIds[0] = aFirst
  assert.deepEqual(swapped.units.flatMap(u => u.ownGoalIds).sort(), projection.units.flatMap(u => u.ownGoalIds).sort())
  assert.throws(() => inventorySchoolUnits(swapped, goals), /Wrong placement on learner path/)

  // This real physics goal is a preparation in both views; promoting it changes what learners owe.
  const promotedView = structuredClone(view)
  const preparation = entries(promotedView.rootNodes).find(n => n.kind === 'goalEntry' && n.goalId === '6dca3b0a-c872-543b-808f-97e855f5fafd')
  assert(preparation?.kind === 'goalEntry' && preparation.projectionRole === 'prerequisiteOnly' && preparation.acquisitionPlacement)
  preparation.projectionRole = 'target'
  delete preparation.acquisitionPlacement
  const promoted = projectSchoolOffering(physics, promotedView, offering, graph, goals)
  assert(!original.expected.units.some(u => u.ownGoalIds.includes(preparation.goalId)))
  assert(promoted.expected.units.some(u => u.ownGoalIds.includes(preparation.goalId)))
  assert.notEqual(promoted.projectionSha256, original.projectionSha256)

  const placed = new Set(original.expected.units.flatMap(u => u.ownGoalIds))
  const taught = physics.goals.find(g => placed.has(g.id) && !g.examData && g.requires.length)!
  const changedPhysics = { ...physics, goals: physics.goals.map(g => g.id === taught.id ? { ...g, requires: g.requires.slice(1) } : g) }
  const changedSubjects = schools.map(s => s === physics ? changedPhysics : s)
  const changedGoals = new Map(goals).set(taught.id, changedPhysics.goals.find(g => g.id === taught.id)!)
  const changedGraph = new UnitGraph(changedSubjects as unknown as UnitGraphLandscape[])
  const changed = projectSchoolOffering(changedPhysics, view, offering, changedGraph, changedGoals)
  assert.notEqual(changed.projectionSha256, original.projectionSha256, 'A real required preparation changed')
}

const missingBerlin = evaluateUnitMaturity(physicsId,
  { currentM7: false, expectedGoalIds: [], verifiedGoalIds: [] }, schoolDeclarations, [hesse])
assert(missingBerlin.openOfferingIds.includes(schoolDeclarations[1].offeringId), 'The audited Hessen sample cannot close Berlin')
assert(!missingBerlin.fullScope && !missingBerlin.awardedM8)

const route = hesse.assessmentRoutes.find(r => r.unitId === 'physics-e1-motion')!
assert.deepEqual([...route.voluntaryGoalIds].sort(), ['bcc56921-7107-5f5f-b721-3d5e0d7e1cd9', 'f41e4e30-794e-5ce4-ba5e-cc72712cd691'].sort())
assert.equal(route.requiredAssessmentParts.length, 4)
assert(route.voluntaryGoalIds.every(id => !route.requiredAssessmentParts.includes(id)))
const control = pilot.controls.physicsSignedArea
assert(route.requiredAssessmentParts.includes(control.releasedAssessment.assessmentId))
assert.deepEqual(control.historicalPractice.demonstratedWhenOmitted, [])
assert.deepEqual(control.historicalPractice.demonstratedWhenCompleted, ['signed areas and position marks on the direction-changing journey'])
assert.equal(control.measurement.demonstratedSignedArea, false)
assert.equal(control.practice.ceilingWithoutAreaBalance, 8)
assert.equal(control.practice.passingPoints, 10)
assert.equal(control.releasedAssessment.ceilingWithoutAreaBalance, 16)
assert.equal(control.releasedAssessment.passingPoints, 17)


const modifiedMaterials = readSchoolMaterialSources()
const hessianMotion = modifiedMaterials.find(m => m.document.unit.compositionNodeId === 'physics-e1-motion')!
const policy = hessianMotion.document.unit.sectionAssessmentPolicy!
assert.deepEqual(policy.voluntaryAssessmentGoalIds, route.voluntaryGoalIds)
// The section hypothetically withdraws one voluntary offer. Its four bound required papers,
// the catalog, and the optional paper's published exam/rubric all stay byte-for-byte identical.
const originalRequired = structuredClone(hessianMotion.document.unit.assessmentContract)
policy.voluntaryAssessmentGoalIds = route.voluntaryGoalIds.slice(1)
assert.deepEqual(hessianMotion.document.unit.assessmentContract, originalRequired)
for (const state of ['he', 'be']) {
  const view: CompositionView = read(`curricula/DE/Gymnasium/composition-views/physik/de-${state}-sekii-gk.view.json`)
  const offering = national.find(s => s.key.endsWith(`DE-${state.toUpperCase()}|SekII|-|GK`))!
  const after = projectSchoolOffering(physics, view, offering, graph, goals, modifiedMaterials)
  const before = school.offerings.find(s => s.offeringId === offering.key)!
  assert.equal(after.expected.units.length, before.expectedUnits)
  if (state === 'he') {
    assert.equal(hesse.projectionSha256, before.projectionSha256)
    assert.notEqual(after.projectionSha256, before.projectionSha256)
  } else {
    assert.equal(after.projectionSha256, before.projectionSha256, 'The changed Hessen choice is outside this Berlin view')
  }
}

// The positive control below is the complete, natively reviewed US course. No school unit is upgraded by a fixture.
const native = { ...algebra, projectionSha256: published.projectionSha256 }
assert.equal(native.projectionSha256, declared.projectionSha256)
const evaluated = (evidence: AuditedOffering, basis = baseline) => evaluateUnitMaturity(course.landscapeId, basis, [declared], [evidence])
const accepted = evaluated(native)
assert(accepted.awardedM8 && accepted.fullScope && accepted.baselineReady, 'The frozen real course must pass before any denial mutation')
assert(published.awardedM8 && published.landscapeId === course.landscapeId && published.offeringId === declared.offeringId)
assert.deepEqual([published.acceptedUnits, published.expectedUnits, published.verifiedGoals, published.expectedGoals], [21, 21, 114, 114])
assert.deepEqual([published.assessments, published.hardCheckReadyAssessments, published.unitsWithBothWalks], [36, 36, 21])
assert.deepEqual(published.verifiedCardsPerWalk, { manual: 117, autopilot: 117 })
assert.deepEqual(published.openUnitIds, [])
// None of the changes to school deck selection reach the recorded course.
// Keep the original trace and every observed exchange intact, including their dates and hashes.
{
  const path = 'service/srs/SrsCardScope.java'
  const source = readFileSync(join(root, 'backend/src/main/java/com/skillpilot/backend', path))
  const trace = read(join(courseDir, 'reviews/units/manual.json'))
  const recorded = trace.backendSources[path]
  const catalogs = ['sha256:' + trace.sourceFiles['json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json']]
  const matches = (bytes: Buffer, catalog = course) => unchangedAlgebraCardBranch(path, recorded, bytes, catalog, catalogs)
  assert(matches(source))
  assert(!unchangedAlgebraCardBranch('service/srs/SrsCardRelease.java', recorded, source, course, catalogs))
  assert(!unchangedAlgebraCardBranch(path, 'sha256:' + '0'.repeat(64), source, course, catalogs))
  assert(!unchangedAlgebraCardBranch(path, recorded, source, course, [...catalogs, 'sha256:' + '0'.repeat(64)]))
  assert(!matches(source, { ...course, landscapeId: physicsId }))
  for (const deckId of ['9f2f5ab8-0ae4-5792-b831-82a05af5895c', 'ca708087-71f8-5fae-91c5-b80721a4208f',
    '1eb0b286-2dac-5164-8d39-cd36c5704bc4', 'ffbdd7a9-45c6-54f1-988c-58256ca05eeb']) {
    const collision = structuredClone(course)
    collision.goals.find(g => g.semanticKind === 'memory')!.id = deckId
    assert(!matches(source, collision))
  }
  for (const [before, after] of [['review == null', 'review != null'], ['de-sl-gym-seki-physics', 'de-sn-gym-seki-physics'],
    ['de-st-gym-seki-physics', 'de-st-gym-sekii-physics'], ['\n                        || views.contains("de-st-gym-seki-physics")', ''],
    ['math_complex_c11', 'math_complex_c10'], ['math_analysis_c16', 'math_analysis_c15'], ['"math_analysis_c16", ', ''], ['origins.isEmpty()', 'false']]) {
    const changed = Buffer.from(source.toString().replace(before, after))
    assert(!source.equals(changed), before)
    assert(!matches(changed), before)
  }
  assert(!matches(Buffer.concat([source, Buffer.from('\n')])))
}

const staleProjection = evaluated({ ...native, projectionSha256: 'sha256:' + '0'.repeat(64) })
assert(staleProjection.baselineReady && !staleProjection.fullScope && !staleProjection.awardedM8)
for (const basis of [
  { ...baseline, currentM7: false }, { ...baseline, verifiedGoalIds: ids.slice(1) },
  { ...baseline, expectedGoalIds: [], verifiedGoalIds: [] },
  ...[[''], ['outside-the-course'], ids.slice(1), [ids[1], ...ids.slice(1)]].map(wrong => ({ ...baseline, expectedGoalIds: wrong, verifiedGoalIds: wrong })),
]) {
  const result = evaluated(native, basis)
  assert(result.fullScope && !result.baselineReady && !result.awardedM8)
}
assert(!evaluateUnitMaturity(course.landscapeId, baseline, [declared], []).awardedM8)
assert(!evaluateUnitMaturity(course.landscapeId, baseline, [], []).awardedM8)
assert(!evaluateUnitMaturity(physicsId, baseline, [declared], [native]).awardedM8)
const different = { ...declared, offeringId: 'distinct-offering' }
assert.deepEqual(evaluateUnitMaturity(course.landscapeId, baseline, [declared, different], [native]).openOfferingIds, [different.offeringId])
const schoolAsCourse = { ...native, offeringId: hesse.offeringId, landscapeId: physicsId }
assert(!evaluateUnitMaturity(course.landscapeId, baseline, [declared], [schoolAsCourse]).awardedM8)

const missingMode: AuditedOffering = structuredClone(native)
const teaching = missingMode.units.find(u => u.review?.role === 'teachingUnit')!
assert.deepEqual(teaching.review!.walks.map(w => w.mode).sort(), ['autopilot', 'manual'])
teaching.review!.walks = teaching.review!.walks.filter(w => w.mode === 'manual')
assert(evaluated(missingMode).openUnits[0].unitIds.includes(teaching.unitId))
const repeatedChild: AuditedOffering = structuredClone(native)
const group = repeatedChild.units.find(u => u.childUnitIds.length > 1)!
group.childUnitIds[1] = group.childUnitIds[0]
assert(evaluated(repeatedChild).openUnits[0].unitIds.includes(group.unitId))

const mixed = declared.units.find(u => u.childUnitIds.length && u.understandingGoalIds.length && u.assessmentIds.length)!
const lostPaper = structuredClone(course)
const lostUnit = lostPaper.goals.find(g => g.id === mixed.unitId)!
lostUnit.contains = lostUnit.contains.filter(id => !mixed.assessmentIds.includes(id))
const missingExam = expectedCourse(lostPaper)
const changedPart = missingExam.units.find(u => u.unitId === mixed.unitId)!
assert(!changedPart.structuralGroup && !changedPart.assessmentIds.length && changedPart.understandingGoalIds.length)
const invented: AuditedOffering = { ...structuredClone(native), projectionSha256: missingExam.projectionSha256 }
const disguised = invented.units.find(u => u.unitId === mixed.unitId)!
disguised.ownGoalIds = changedPart.ownGoalIds
disguised.assessments = []
Object.assign(disguised.review!, { role: 'structuralGroup', assessments: { state: 'notApplicable' }, firstUse: { state: 'notApplicable' }, learnerFeedback: { state: 'notApplicable' } })
assert(evaluateUnitMaturity(course.landscapeId, baseline, [missingExam], [invented]).openUnits[0].unitIds.includes(mixed.unitId))

// Give the native reader the original catalog, assets, sources and archived conversations in a scratch
// tree. Only the two case references are changed; the measured exchanges and their reviews keep their bytes.
const scratch = mkdtempSync(join(tmpdir(), 'skillpilot-m8-evidence-'))
try {
  const unitsDir = join(courseDir, 'reviews/units')
  for (const path of ['backend', 'scripts', 'ai']) symlinkSync(join(root, path), join(scratch, path))
  for (const [directory, except] of [
    [courseDir, 'reviews'], [join(courseDir, 'reviews'), 'units'], [unitsDir, 'cases.json'],
  ]) {
    mkdirSync(join(scratch, directory), { recursive: true })
    for (const name of readdirSync(join(root, directory))) {
      if (name !== except) symlinkSync(join(root, directory, name), join(scratch, directory, name))
    }
  }
  // A symlink to a school file would leave this fixture's curriculum root.
  // Keep the manifest and its declared exercise files inside the private copy.
  const manifest = 'curricula/unit-learning-materials.json'
  const registry = read(manifest)
  const exercisePaths: string[] = [...registry.goalExercises,
    ...registry.sharedUnitExercises.map(({ material }: { material: string }) => material)]
  copyFileSync(join(root, manifest), join(scratch, manifest))
  for (const path of exercisePaths) {
    const file = join('curricula', path)
    mkdirSync(dirname(join(scratch, file)), { recursive: true })
    copyFileSync(join(root, file), join(scratch, file))
  }
  // The fallback can reference only registered, optional exercises. The local
  // material keeps its other exercises and its completion policy.
  const source = registry.sharedUnitExercises[0]
  const localFile = join(scratch, 'curricula', source.material)
  const local = JSON.parse(readFileSync(localFile, 'utf8'))
  const readShared = () => readGoalExercises(join(scratch, 'curricula'))
  const select = (...grants: unknown[]) => writeFileSync(join(scratch, manifest),
    JSON.stringify({ ...registry, sharedUnitExercises: grants }))
  assert(readShared().some(ex => ex.goalId === source.goalIds[0]))
  select(source, source)
  assert.throws(readShared, /source/u)
  select({ ...source, material: registry.goalExercises[0] })
  assert.throws(readShared, /source/u)
  select({ ...source, goalIds: ['missing'] })
  assert.throws(readShared, /optional exercise/u)
  select({ ...source, goalIds: [source.goalIds[0], source.goalIds[0]] })
  assert.throws(readShared, /duplicate goal exercise/u)
  copyFileSync(join(root, manifest), join(scratch, manifest))
  local.exercises[0].requiredForRegularLearning = true
  writeFileSync(localFile, JSON.stringify(local))
  assert.throws(readShared, /optional exercise/u)
  copyFileSync(join(root, 'curricula', source.material), localFile)
  // Model the repository index in the isolated tree. Keep the real school file untouched.
  const viewPath = 'curricula/DE/Gymnasium/composition-views/physik/de-st-sekii-gk.view.json'
  const view = join(scratch, viewPath)
  mkdirSync(dirname(view), { recursive: true })
  copyFileSync(join(root, viewPath), view)
  const casePath = join(unitsDir, 'cases.json')
  const cases: { cases: { unitId: string; feedback?: { provider: string; exchange: {file: string; sha256: string}; review: {file: string; sha256: string} } }[] } = read(casePath)
  const oldU9 = read(join(unitsDir, 'u9-feedback.json'))
  const currentU9 = read(join(unitsDir, 'u9-openai-feedback.json'))
  const u9 = cases.cases.find(c => c.unitId === currentU9.unitId)!
  const u1 = cases.cases.find(c => c.feedback?.exchange.file === 'u1-feedback.json')!
  const selectedIds = new Set([u1.unitId, u9.unitId])
  const selectedUnits = projectCatalogLearningUnits(course).units.filter(u => selectedIds.has(u.id))
  const publishCases = () => writeFileSync(join(scratch, casePath), JSON.stringify({ ...cases, cases: [u1, u9] }))
  const run = () => reviewAlgebraUnits(course, selectedUnits, join(scratch, courseDir),
    join(scratch, 'backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1LinearAlgebraWalkthroughIntegrationTest.java'))
  assert.notEqual(currentU9.contextSha256, oldU9.contextSha256)
  assert.deepEqual(currentU9.records.map((r: {materialFingerprint: string}) => r.materialFingerprint),
    oldU9.records.map((r: {materialFingerprint: string}) => r.materialFingerprint))
  publishCases()
  const originals = run()
  for (const goal of [u1, u9]) assert.equal(originals.find(r => r.unitId === goal.unitId)?.didacticReview, 'accepted')

  // The actual earlier U9 recording still fails even when paired with a
  // supported catalog and revision. A different unit context is tested below.
  const service = 'service/LearnerService.java'
  const sourcePath = 'backend/src/main/java/com/skillpilot/backend/' + service
  const files = currentU9.records[0].sourceFiles
  const observed = files[sourcePath], catalog = files[catalogPath]
  const compare = (dir: string, hash = observed, landscape = course) =>
    sameRecordedBackend(join(dir, courseDir), service, hash, landscape, [catalog], currentU9.sourceCommit)
  assert(compare(scratch))
  const earlier = oldU9.records[0].sourceFiles[sourcePath]
  assert(earlier.startsWith('sha256:b9f10b') && !compare(scratch, earlier))
  assert(!compare(scratch, observed, { ...course, landscapeId: physicsId }))
  assert(!compare(scratch, observed, { ...course, title: 'changed' }))
  assert.equal(course.goals.length, 211)
  assert.equal(course.goals.filter(goal => goal.learningUnit).length, 21)
  assert(!compare(scratch, observed, { ...course, goals: course.goals.slice(1) }))
  const withBlock = structuredClone(course)
  const closing = withBlock.goals.find(goal => goal.examData)!
  closing.extendedData = { ...closing.extendedData, individualAssessmentGoalIds: [] }
  assert(!compare(scratch, observed, withBlock))
  const missingUnit = structuredClone(course)
  delete missingUnit.goals.find(goal => goal.learningUnit)!.learningUnit
  assert(!compare(scratch, observed, missingUnit))

  // A matching view would remove this catalog from DeclaredCourseUnits, even under a nested path.
  // Both walks and the independently bound OpenAI feedback must reject the restored source.
  writeFileSync(view, JSON.stringify({ ...read(viewPath), landscapeId: ' ' + course.landscapeId.toUpperCase() + ' ' }))
  assert(!compare(scratch))
  const withView = run()
  assert(withView.every(row => row.walks.every(w => w.state === 'open' && w.reason?.includes(service))))
  assert.equal(withView.find(row => row.unitId === u9.unitId)!.learnerFeedback.historicalEvidence?.changedBackendSource, sourcePath)
  copyFileSync(join(root, viewPath), view)
  assert(compare(scratch))
  assert(!sameRecordedBackend(join(scratch, courseDir), service, observed, course, [], currentU9.sourceCommit))
  assert(!sameRecordedBackend(join(scratch, courseDir), service, observed, course, [catalog], oldU9.sourceCommit))
  assert(!sameRecordedBackend(join(scratch, courseDir), service, observed, course, [catalog, catalog], currentU9.sourceCommit))

  // Never write through the backend symlink in the course copy.
  const probe = join(scratch, 'service-probe')
  const materialSource = join(dirname(sourcePath), 'UnitLearningMaterialService.java')
  mkdirSync(join(probe, dirname(sourcePath)), { recursive: true })
  symlinkSync(join(scratch, 'curricula'), join(probe, 'curricula'))
  mkdirSync(join(probe, dirname(sourcePath), 'srs'))
  const projectionSources = ['srs/SrsDeck', 'CompositionViewService', 'DeclaredCourseUnits', 'CatalogUnitsByRule', 'CatalogLearningUnits',
    'LearnerLearningPlanService', 'PreparationPlacement']
    .map(name => join(dirname(sourcePath), name + '.java'))
  const serviceFiles = [sourcePath, materialSource, blockSource, ...projectionSources]
  for (const path of serviceFiles) copyFileSync(join(root, path), join(probe, path))
  assert(compare(probe))
  for (const path of serviceFiles) {
    const original = readFileSync(join(root, path))
    writeFileSync(join(probe, path), Buffer.concat([original, Buffer.from('\n')]))
    assert(!compare(probe), path)
    writeFileSync(join(probe, path), original)
  }

  // A changed scope or card projection cannot inherit the original release recording.
  const release = 'service/srs/SrsCardRelease.java'
  const recordedRelease = read(join(courseDir, 'reviews/units/manual.json')).backendSources[release]
  const compareRelease = () => sameRecordedBackend(join(probe, courseDir), release, recordedRelease, course, [catalog])
  const cardFiles = ['SrsCardScope', 'SrsCardRelease'].map(name => join(dirname(sourcePath), 'srs', name + '.java'))
  for (const path of cardFiles) copyFileSync(join(root, path), join(probe, path))
  assert(compareRelease())
  for (const path of cardFiles) {
    const original = readFileSync(join(root, path))
    writeFileSync(join(probe, path), Buffer.concat([original, Buffer.from('\n')]))
    assert(!compareRelease(), path)
    writeFileSync(join(probe, path), original)
  }

  // Neither a missing helper nor a relaxed declaration check can inherit the previous observation.
  const helper = join(probe, blockSource)
  rmSync(helper)
  assert(!compare(probe))
  const block = readFileSync(join(root, blockSource), 'utf8')
  const field = 'individualAssessmentGoalIds'
  assert(block.includes(field))
  writeFileSync(helper, block.replace(field, 'otherField'))
  assert(!compare(probe))
  copyFileSync(join(root, blockSource), helper)
  assert(compare(probe))

  const guarded = readFileSync(join(root, sourcePath), 'utf8')
  for (const token of ['&& CANONICAL_GYMNASIUM_MATH_ID.equals(landscape.getLandscapeId())', '&& catalogRetiredAtom(goal)',
    '&& captured.stream().map(projection.visibleGoals()::get).noneMatch(BlockAssessment::declared)']) {
    assert(guarded.includes(token))
    writeFileSync(join(probe, sourcePath), guarded.replace(token, '&& true'))
    assert(!compare(probe), token)
  }
  for (const token of ['!CANONICAL_GYMNASIUM_ROOT_ID.equals(learner.getSelectedCurriculum())',
    '|| !projection.compositionViewIds().isEmpty()', 'box.tallies().values().stream().anyMatch(tally -> tally.dueCards() > 0)',
    'box.context().section().landscapeId().equals(landscapeService.getLandscapeIdForGoal(nextId))',
    'id == null || projection.compositionViewIds().isEmpty()', 'mastery.getOrDefault(id, 0.0) >= PLANNING_SCOPE_MASTERY_THRESHOLD',
    '() -> coachChoiceCardBox(learner, projection, request)', 'hasDueUnitCards(box, nextGoal.id())',
    '!projection.compositionViewIds().isEmpty() && sequentialAutopilotAnchorGoalId == null',
    'unit.contains(anchor) && unit.contains(choice.id())', 'card.understandingGoalIds().contains(anchor)',
    'state.testedAfter(boundary.getOccurredAt())']) {
    assert(guarded.includes(token))
    writeFileSync(join(probe, sourcePath), guarded.replace(token, token.startsWith('||') ? '|| true' : 'true'))
    assert(!compare(probe), token)
  }
  writeFileSync(join(probe, sourcePath), guarded)
  assert(compare(probe))

  // Register practice for a real algebra goal in this scratch tree only.
  // It must invalidate both the runs and the independently observed feedback.
  const sample = join('curricula', exercisePaths[0])
  const activity = read(sample)
  activity.landscapeId = course.landscapeId
  activity.exercises[0].goalId = ids[0]
  writeFileSync(join(scratch, sample), JSON.stringify(activity))
  assert(!compare(scratch))
  for (const row of run()) {
    assert(row.walks.every(w => w.state === 'open' && w.reason?.includes(service)))
    assert.equal(row.learnerFeedback.state, 'open')
    assert.equal(row.learnerFeedback.historicalEvidence?.changedBackendSource, sourcePath)
  }
  copyFileSync(join(root, sample), join(scratch, sample))
  assert(compare(scratch))

  delete u1.feedback
  const archiveRef = (file: string) => ({ file,
    sha256: 'sha256:' + createHash('sha256').update(readFileSync(join(root, unitsDir, file))).digest('hex') })
  u9.feedback = { provider: 'openai-codex', exchange: archiveRef('u9-feedback.json'), review: archiveRef('u9-feedback-review.json') }
  assert.equal(read(join(unitsDir, u9.feedback.review.file)).exchangeSha256, u9.feedback.exchange.sha256)
  publishCases()
  const mutatedReviews = run()
  const missing = mutatedReviews.find(r => r.unitId === u1.unitId)!.learnerFeedback
  assert.equal(missing.state, 'open')
  assert.match(missing.reason ?? '', /not observed/)
  const historical = mutatedReviews.find(r => r.unitId === u9.unitId)!.learnerFeedback
  assert.equal(historical.state, 'open')
  assert(historical.historicalEvidence)
  assert.equal(historical.historicalEvidence.observedContextSha256, oldU9.contextSha256)
  assert.equal(historical.historicalEvidence.currentContextSha256, currentU9.contextSha256)
  assert.equal(historical.historicalEvidence.sourceCommit, oldU9.sourceCommit)
  const updatedReview = new Map(mutatedReviews.map(r => [r.unitId, r]))
  const reread = { ...native, units: algebra.units.map(u => ({ ...u, review: updatedReview.get(u.unitId) ?? u.review })) }
  const decision = evaluated(reread)
  assert(!decision.awardedM8)
  assert([u1.unitId, u9.unitId].every(id => decision.openUnits[0].unitIds.includes(id)))
} finally {
  rmSync(scratch, { recursive: true, force: true })
}
console.log('Native learning-unit award checked against the complete independent course, all physics offerings, and mutated prerequisites, evidence and scopes.')
