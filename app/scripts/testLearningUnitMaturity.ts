// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SkillLandscape } from '../src/landscapeTypes'
import type { CompositionView, CompositionViewNode } from '../src/utils/authoring/compositionViewAuthoring'
import { loadCurrentCurriculumCatalog } from './currentCurriculumCatalog'
import { generateLearningUnitQualityStatus, hasVerifiedCourseBaseline, projectSchoolOffering } from './generateLearningUnitQualityStatus'
import { reportingCourses, unitCourse } from './lib/unitCourses'
import { UnitGraph, type UnitGraphLandscape } from './lib/learningUnitContracts'
import { evaluateOfferingCoverage, type ExpectedOffering } from './lib/learningUnitMaturity'
import { readGoalExercises } from './lib/unitLearningMaterialCatalog'
import { liveVerificationInputs } from './lib/verificationInputSnapshot'
import { projectSourceViewUnits } from './lib/viewLearningUnits'
import { buildM8PilotInventory, inventorySchoolUnits, readSchoolMaterialSources } from './reportM8PilotInventory'
import { listRepositorySchoolOfferings } from './reportMathPhysicsNativeInventory'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const fixture = mkdtempSync(join(tmpdir(), 'unit-course-discovery-'))
try {
  const definition = unitCourse('planck')
  const file = join(fixture, definition.directory, definition.catalog)
  assert.deepEqual(reportingCourses(fixture), [])
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, JSON.stringify({ landscapeId: definition.landscapeId }))
  assert.deepEqual(reportingCourses(fixture), [])
  writeFileSync(file, JSON.stringify({ landscapeId: definition.landscapeId, courseQualityProfile: { levels: [] } }))
  assert.deepEqual(reportingCourses(fixture), [definition])
} finally {
  rmSync(fixture, { recursive: true, force: true })
}
const courseDir = 'curricula/US/MIT_OCW/18.06-aligned'
const read = (file: string) => JSON.parse(readFileSync(join(root, file), 'utf8'))
const catalogPath = courseDir + '/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json'
const course: SkillLandscape = read(catalogPath)
const physicsId = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
const pilot = buildM8PilotInventory()
const [hesse] = pilot.offerings
assert.equal(pilot.offerings.length, 1)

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
const published = status.courses.find(row => row.landscapeId === course.landscapeId)!
const [school] = status.schoolControls
assert.equal(school.landscapeId, physicsId)
assert.equal(school.subjectMaturity, 'M7')
assert.deepEqual(school.offerings.map(s => s.offeringId).sort(), national.map(s => s.key).sort())
assert.equal(school.expectedOfferings, 127)
assert.equal(school.fullyValidatedOfferings, 0)
assert.deepEqual(school.offerings.filter(s => s.audited).map(s => s.offeringId), [hesse.offeringId])
assert.deepEqual(status.courses.map(c => c.landscapeId), reportingCourses(root).map(entry => entry.landscapeId))

// A single source view can serve multiple course-profile selections. Each remains its own offering/context.
const shared = school.offerings.find(row => school.offerings.some(other => other.viewId === row.viewId && other.offeringId !== row.offeringId))!
const reused = school.offerings.find(row => row.viewId === shared.viewId && row.offeringId !== shared.offeringId)!
// The report binds only the audited offering to its projection; every other one is computed here.
assert.deepEqual(school.offerings.filter(s => s.projectionSha256).map(s => s.offeringId), [hesse.offeringId])
const physicsViews = 'curricula/DE/Gymnasium/composition-views/physik'
const sharedView = readdirSync(join(root, physicsViews)).filter(name => name.endsWith('.view.json'))
  .map((name): CompositionView => read(`${physicsViews}/${name}`)).find(view => view.viewId === shared.viewId)!
const [oneProfile, otherProfile] = [shared, reused].map(row => projectSchoolOffering(
  physics, sharedView, national.find(offering => offering.key === row.offeringId)!, graph, goals))
assert.notEqual(oneProfile.projectionSha256, otherProfile.projectionSha256)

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
  if (reported.audited) assert.equal(reported.projectionSha256, original.projectionSha256)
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

const missingBerlin = evaluateOfferingCoverage(physicsId, schoolDeclarations, [hesse])
assert(missingBerlin.openOfferingIds.includes(schoolDeclarations[1].offeringId), 'The audited Hessen sample cannot close Berlin')
assert(!missingBerlin.fullScope)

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
  const before = projectSchoolOffering(physics, view, offering, graph, goals)
  assert.equal(after.expected.units.length, before.expected.units.length)
  if (state === 'he') {
    assert.equal(hesse.projectionSha256, before.projectionSha256)
    assert.notEqual(after.projectionSha256, before.projectionSha256)
  } else {
    assert.equal(after.projectionSha256, before.projectionSha256, 'The changed Hessen choice is outside this Berlin view')
  }
}

// The one awarded course. testCourseMap.ts denies each of its six conditions in turn.
assert(published.awardedM8 && published.landscapeId === course.landscapeId && published.offeringId === course.landscapeId)
assert.deepEqual([published.acceptedUnits, published.expectedUnits, published.buildingBlocks, published.folders], [42, 42, 38, 4])
assert.deepEqual([published.verifiedGoals, published.expectedGoals], [115, 115])
assert.deepEqual([published.assessments, published.hardCheckReadyAssessments], [38, 38])
assert.deepEqual(published.verifiedCardsPerWalk, { manual: 117, autopilot: 117 })
assert.deepEqual([published.openConditions, published.openUnitIds], [[], []])
for (const path of ['json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json', 'reviews/course-map/review.json',
  'reviews/understanding/review-index.json', 'reviews/units/manual.json']) assert(published.inputs[join(courseDir, path)], path)

// A section may reference only registered, optional exercises; the local material keeps its other exercises.
const scratch = mkdtempSync(join(tmpdir(), 'skillpilot-shared-exercises-'))
try {
  const manifest = 'curricula/unit-learning-materials.json'
  const registry = read(manifest)
  const exercisePaths: string[] = [...registry.goalExercises,
    ...registry.sharedUnitExercises.map(({ material }: { material: string }) => material)]
  for (const path of exercisePaths) {
    const file = join('curricula', path)
    mkdirSync(dirname(join(scratch, file)), { recursive: true })
    copyFileSync(join(root, file), join(scratch, file))
  }
  const source = registry.sharedUnitExercises[0]
  const localFile = join(scratch, 'curricula', source.material)
  const readShared = () => readGoalExercises(join(scratch, 'curricula'))
  const select = (...grants: unknown[]) => writeFileSync(join(scratch, manifest),
    JSON.stringify({ ...registry, sharedUnitExercises: grants }))
  copyFileSync(join(root, manifest), join(scratch, manifest))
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
  const local = JSON.parse(readFileSync(localFile, 'utf8'))
  local.exercises[0].requiredForRegularLearning = true
  writeFileSync(localFile, JSON.stringify(local))
  assert.throws(readShared, /optional exercise/u)
} finally {
  rmSync(scratch, { recursive: true, force: true })
}
console.log('Central status checked against the awarded course, all physics offerings and shared exercises.')
