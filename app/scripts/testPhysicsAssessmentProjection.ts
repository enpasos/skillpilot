import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import './testCurriculumQualityStatus'
import { physicsViewAtPathA } from './lib/physicsCircuitPredecessor'
import { checkMotionAssessmentReview } from './testMotionLearningFlow'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'

import type { UiGoal } from '../src/goalTypes'
import { normalizeLandscape, prepareLandscapeEntries } from '../src/hooks/useLandscapes'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import {
  collectCompositionProjectionRoleGoalIds,
  type CompositionView,
} from '../src/utils/authoring/compositionViewAuthoring'
import { applyCompositionViewProjection } from '../src/utils/compositionViewRuntime'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../src/utils/curriculumDisplay'
import { goalMatchesFilters } from '../src/utils/goalFilters'
import { normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { buildVisibleChildrenMap } from '../src/utils/treeProjectionRuntime'
import { buildApplicabilityCompilation } from './applicabilityCompiler'
import { fingerprintCurrentCurriculumDocument, loadCurrentCurriculumCatalog } from './currentCurriculumCatalog'
import { collectRenderedAtomicGoalIdsFromCompositionView, evaluateRouteProfile, createRouteProfiles } from './generateCurriculumQualityStatus'
import { assessmentReviewRevisions, UnitGraph, type UnitGraphLandscape } from './lib/learningUnitContracts'
import { checkPhysicsAssessmentReleases, physicsBlockRecords } from './lib/authoredAssessmentReview'
import type { CoursePaper } from './lib/courseBlockTasks'
import { withdrawnNationalTasks } from './lib/nationalCourseEndpoints'
import { PHYSICS_ASSESSMENT_REPLAY_PATH, PHYSICS_COURSE_PATH } from './lib/physicsQaStageTargets'
import { checkTwoLanguages } from './lib/twoLanguageCheck'
import { liveVerificationInputs } from './lib/verificationInputSnapshot'
import { checkUnitPlanningReleases, planningGoalDefinition, reviewedPlanningDefinition, withoutEnglishLinkTexts, validateIndividualAssessmentOffers, validateSectionAssessmentPolicy } from './checkUnitPlanningReleases'

const routeProfiles = createRouteProfiles()
const root = resolve(import.meta.dirname, '../..')
const canonicalLandscape = JSON.parse(readFileSync(resolve(root,
  'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json'), 'utf8')) as SkillLandscape
checkMotionAssessmentReview(root, canonicalLandscape)
const canonical = normalizeLandscape(canonicalLandscape)
assert(canonical, 'Canonical Physics must be loadable.')
const canonicalById = new Map(canonical.goals.map((goal) => [goal.id, goal]))

// Recalculate the key results from the data in the four Q2 tasks. A bilingual
// template without readings or the former LC key must fail even with a valid rubric.
function checkQ2Material(id: string, pass: number, inputs: string[], results: string[],
  requiredWeights = (points: number[]) => points) {
  const goal = canonicalLandscape.goals.find(item => item.id === id)
  assert(goal?.examData)
  const exam = goal.examData
  assert.deepEqual(checkTwoLanguages({ goals: [goal] }, () => null).findings, [])
  assert.equal(exam.scoring.passingPoints, pass)
  assert.equal(exam.scoring.maxPoints, 30)
  assert.deepEqual(exam.scoring.steps.map(step => step.id), ['s1', 's2', 's3', 's4'])
  const weights = exam.scoring.steps.map(step => step.points)
  assert.equal(weights.reduce((sum, points) => sum + points, 0), exam.scoring.maxPoints)
  assert(requiredWeights(weights).every(weight => exam.scoring.maxPoints - weight < pass))
  assert(exam.scoring.steps.every(step => step.description.trim() && step.descriptionEn?.trim()))
  const normalize = (text: string) => text.replaceAll('{,}', '.').replaceAll('\\,', ' ').replace(/\\mathrm\{([^}]+)\}/gu, '$1')
  for (const task of [exam.taskContent, exam.taskContentEn]) {
    assert(task)
    for (const value of inputs) assert(normalize(task).includes(value), id + ' missing input ' + value)
  }
  for (const solution of [exam.solutionContent, exam.solutionContentEn]) {
    assert(solution)
    for (const value of results) assert(normalize(solution).includes(value), id + ' missing result ' + value)
  }
  return exam
}

const pendulumEnergy = 0.2 * 9.81 * 0.02
checkQ2Material('1659e056-c7ac-553d-b4d6-467cc5688dd1', 25, ['0.200 kg', '2.0 cm', '0.57 m/s'],
  [pendulumEnergy.toFixed(5) + ' J', (pendulumEnergy - 0.5 * 0.2 * 0.57 ** 2).toFixed(5) + ' J'])
checkQ2Material('d350cfa7-c606-501e-abf7-1c9e546b266b', 25, ['8.0', '6.4', '5.12 mm', '5.0 mm'],
  [(8 * (6.4 / 8) ** 4).toFixed(2) + ' mm', (5 - 4).toFixed(1) + ' mm'])
const initialEnergyMillijoules = 0.5 * (20 * 0.010) * 0.5 ** 2 * 1e3
checkQ2Material('acf192a8-c398-51dc-a03b-672ab55df957', 25, ['20 \\Omega', '10 ms', '0.500 A', '0.500 mWb'],
  [(10 / Math.E).toFixed(2) + ' V', (initialEnergyMillijoules / Math.E ** 2).toFixed(2) + ' mJ',
    (initialEnergyMillijoules * (1 - Math.exp(-2))).toFixed(1) + ' mJ'])

const nominalPeriod = 2 * Math.PI * Math.sqrt(12e-3 * 220e-9)
const measuredPeriod = 10.3e-3
const frequencyError = Math.abs(nominalPeriod / measuredPeriod - 1)
assert(frequencyError > 0.05)
const sensor = checkQ2Material('b15f3e47-6051-5382-aa86-1e4f09e245d5', 23,
  ['12 mH', '220 nF', '6.0 V', '10.3 ms', '5 \\%'],
  [(nominalPeriod * 1e3).toFixed(3) + ' ms', (1e-3 / nominalPeriod).toFixed(2) + ' kHz',
    (1 / measuredPeriod).toFixed(1) + ' Hz', (100 * frequencyError).toFixed(1) + ' \\%',
    (0.5 * 220e-9 * 6 ** 2 * 1e6).toFixed(2) + ' \\mu J'],
  ([nominal, , exchange, comparison]) => [nominal, exchange, comparison])
assert.match(sensor.solutionContent, /verfehlt die Vorgabe/u)
assert.match(sensor.solutionContentEn!, /fails the specification/u)

const viewDirectory = resolve(root, 'curricula/DE/Gymnasium/composition-views/physik')
const practiceRootIds = [
  '424b07df-bf66-5d7f-99f5-f28b32ad1f22',
  '549a427d-f10a-5537-990e-6fdd7466848b',
  '9dd7c596-a751-523c-acba-916f73e900a5',
  'b47a2a23-b56d-5433-9036-075d6bb7c782',
  '85bbad98-2f48-5d64-85c4-ab6cf67f24c2',
]
const abiturRootIds = {
  GK: '61684ca7-b725-534f-944b-c7645cea1792',
  LK: '79028c45-90ae-57eb-8016-f5a96af18fa2',
} as const
const hesseStageViewIds = new Set(['de-he-gym-physics-gk', 'de-he-gym-physics-lk',
  'de-he-gym-sekii-physics-gk', 'de-he-gym-sekii-physics-lk',
  'de-he-gym-physics-gk-g8', 'de-he-gym-physics-lk-g8',
  'de-he-gym-physics-gk-g9', 'de-he-gym-physics-lk-g9'])
// Closing tasks of the Hessian units E.2 and E.3 (pilot integration of 1 December 2026): Hesse only, placed
// in their units by the Hessian generator once released and offered in no other Land.
const hesseUnitClosingTasks = new Set([
  '13fffbeb-529c-5dd9-8c35-e6b777469f86', 'bec98215-8718-5065-8abb-6401926e143a', 'cc941074-42f5-5c0a-8416-adc2ea6ad5c8',
  '90c1eaca-f54d-5d18-8639-d7c6a0d0abf6', 'e4a5a5a3-d97a-5dc6-8386-80fa8f3d5ba3', '9ec0f399-1b95-5b4f-8bbe-81b33a3c1b05',
  '367dd1be-5f2d-5d95-878c-7e0c8da57da3', '5aec5059-3d82-581b-82fe-e27ef10c5e9a', '212ef2a4-33ab-5572-8ddd-15a864ff957d',
  '206ef70e-1e96-5320-8340-bebcd5f59bbf', '82b6a779-8126-5090-8ca2-ec1efebe09f9', '3bd5cf5e-bf2d-5229-8e48-34dbf843449a',
  'ff194dd3-4c7d-509f-89ff-279aaa34957f',
])
const hesseE1Assessments = new Map([
  ['ee7d5f3d-858f-59d6-89b0-e5a7f437f458', { maxPoints: 17, passingPoints: 14 }],
  ['39f52dcb-ff1d-5cad-9ccb-30da803cfa85', { maxPoints: 18, passingPoints: 15 }],
])
const hesseChildAssessments = new Map([
  ['c933b7d2-edcb-5747-9378-9762659f260a', {
    historical: 'c5807a37-129e-5df6-8989-482bc7f5683e', coverage: 'd6dc0e02-831d-4894-a61a-852bcc74f147',
    definition: 'sha256:47e0d1bd093ca15e19b6e9de958838f947ed30d6d902a378997d64df504cbff9',
    evidenceProfile: 'sha256:4ee8d93ca2d11b9106e4051214494a52fd0b0538682e2f30bf8e2668a8c0fd4f',
    section: 'constant-acceleration-model', prefix: 'C',
  }],
  ['f13ca187-b680-5f47-b4ad-76bd474bd8a2', {
    historical: 'a8dc0290-9f80-5763-8943-e16b8d2aa860', coverage: 'e4b38061-1f28-43ad-8371-a3e7c0e81856',
    definition: 'sha256:083de95ae0c93aa5f5ba649140a82e724ae7b61a604626a09e9e188acf01cf4b',
    evidenceProfile: 'sha256:e7d478c83be998c71a1e4ff75e412cbb0558b24403e207a936f1ea38a8174039',
    section: 'constant-acceleration-log', prefix: 'D',
  }],
])
const hesseChildVariantByHistorical = new Map([...hesseChildAssessments].map(([id, variant]) => [variant.historical, id]))
const e1MaterialDirectory = resolve(root, 'docs/concept/skill-graph/examples/hessen-physik-e1')
const e1Scope = JSON.parse(readFileSync(resolve(e1MaterialDirectory, 'umfang.json'), 'utf8'))
const e1Review = readFileSync(resolve(root, e1Scope.ownAssessmentReview.sourceFile))
assert.equal(createHash('sha256').update(e1Review).digest('hex'), e1Scope.ownAssessmentReview.sourceFileSha256)
for (const id of hesseE1Assessments.keys()) {
  const binding = e1Scope.ownAssessmentRevisions[id]
  const bytes = readFileSync(resolve(e1MaterialDirectory, binding.sourceFile))
  assert.equal(createHash('sha256').update(bytes).digest('hex'), binding.sourceFileSha256)
  assert(e1Review.toString('utf8').includes(binding.sourceFileSha256), `${id}: independent review must bind these exact bytes`)
  const source = JSON.parse(bytes.toString('utf8'))
  const native = canonicalLandscape.goals.find(goal => goal.id === id)!
  assert.equal(source.id, native.id)
  assert.equal(source.description, native.description)
  assert.equal(source.descriptionEn, 'descriptionEn' in native ? native.descriptionEn : undefined)
  assert.deepEqual({ ...source.examData, reviewStatus: 'released' }, native.examData)
  for (const step of native.examData?.scoring?.steps ?? []) {
    assert(step.description.length <= 2000, `${id}/${step.id}: evaluation exceeds the MCP step text limit`)
  }
}
assert.deepEqual(e1Scope.childAssessmentGoalIds, [...hesseChildAssessments.keys()])
const childReview = readFileSync(resolve(root, e1Scope.childAssessmentReview.sourceFile), 'utf8')
assert.equal(e1Scope.childAssessmentReview.sourceFileSha256, 'd5aafed0908cdd81317e59cad1d0bfb860fc6652950006f15cab8f1ca51883d6',
  'The 17/20 child release is bound to its independent review; older full-score reviews concern different tasks')
assert.equal(createHash('sha256').update(childReview).digest('hex'), e1Scope.childAssessmentReview.sourceFileSha256)
const readRepoJson = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
// The old two-goal/v3 release remains historical. The fresh v4 review qualifies exactly
// the owned acceleration atom through current D; it cannot release the undeclared children.
const currentPlanningReviewPath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-planning-release-2026-11-24/coverage-review.actual.json'
const currentPlanningReview = readRepoJson(currentPlanningReviewPath)
const currentPlanningActivation = readRepoJson('curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-planning-release-2026-11-24/activation.receipt.json')
assert.equal(currentPlanningReview.status, 'APPROVED_BES_ONLY_CURRENT_INPUTS')
for (const pin of currentPlanningReview.evidencePins) {
  assert.equal(`sha256:${createHash('sha256').update(readFileSync(resolve(root, pin.path))).digest('hex')}`, pin.sha256)
}
assert.deepEqual(checkUnitPlanningReleases(), ['sha256:efb05e6c680bd40abe5a947fcce45e638f41c35909762c7f429b0016b75bb94d'])
assert.equal(currentPlanningActivation.fingerprint, 'sha256:efb05e6c680bd40abe5a947fcce45e638f41c35909762c7f429b0016b75bb94d')
const materialFiles: string[] = readRepoJson('curricula/unit-learning-materials.json').materials
const e1Contracts = materialFiles.map(path => readRepoJson(`curricula/${path}`).unit)
  .filter(unit => unit.landscapeId === canonicalLandscape.landscapeId && unit.compositionNodeId === 'physics-e1-motion')
assert.equal(e1Contracts.length, 1)
const contract = e1Contracts[0].assessmentContract
assert.equal(contract.revision, '2026-11-23-e1-v3')
const e1Material = e1Contracts[0]
const e1Views = new Map<string, CompositionView>()
for (const file of readdirSync(viewDirectory).filter(path => path.endsWith('.view.json'))) {
  const view = JSON.parse(readFileSync(resolve(viewDirectory, file), 'utf8')) as CompositionView
  if (contract.viewIds.includes(view.viewId)) e1Views.set(view.viewId, view)
}
const sectionPolicy = e1Material.sectionAssessmentPolicy
const multiphaseGoal = '2b9e565f-d9b4-5e23-b5b7-b7977cecff06'
const freeFallSeriesGoal = 'f41e4e30-794e-5ce4-ba5e-cc72712cd691'
// Historical ZB passes must not acquire the developed edition's qualifying meaning.
const historicalTwoMotionsGoal = '6ea3fb3c-abdc-568f-ab13-97c36dc274e4'
const currentTwoMotionsGoal = 'bcc56921-7107-5f5f-b721-3d5e0d7e1cd9'
const historicalTwoMotions = canonicalById.get(historicalTwoMotionsGoal)!
const historicalTwoMotionsFixture = readRepoJson('contracts/stage-plan-review-evidence/2026-11-24/e1-zb-assessment-identity/historical-base22.goal.json')
assert.equal(historicalTwoMotions.extendedData?.applicabilityProjection, 'excluded')
assert.deepEqual(historicalTwoMotions.applicability, {})
for (const field of ['taskContent', 'taskContentEn', 'solutionContent', 'solutionContentEn', 'scoring'] as const) {
  assert.deepEqual(historicalTwoMotions.examData?.[field], historicalTwoMotionsFixture.examData[field],
    `historical ZB retains its authentic 22/36 ${field}`)
}
assert(canonicalById.get('151edbf8-eb68-5ef7-8786-43e56a281b0b')?.contains.includes(historicalTwoMotionsGoal))
assert(!canonicalById.get('424b07df-bf66-5d7f-99f5-f28b32ad1f22')?.contains.includes(historicalTwoMotionsGoal))
assert(canonicalById.get('424b07df-bf66-5d7f-99f5-f28b32ad1f22')?.contains.includes(currentTwoMotionsGoal))
assert.deepEqual(canonicalById.get(currentTwoMotionsGoal)?.requires,
  ['89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2', 'd6dc0e02-831d-4894-a61a-852bcc74f147'])
assert.deepEqual(canonicalById.get(currentTwoMotionsGoal)?.examData?.coveredGoalIds,
  ['d6dc0e02-831d-4894-a61a-852bcc74f147'])

assert.deepEqual(sectionPolicy.voluntaryAssessmentGoalIds, ['bcc56921-7107-5f5f-b721-3d5e0d7e1cd9', freeFallSeriesGoal])
assert.deepEqual(sectionPolicy.additionalVoluntaryAssessmentGoalIdsByView ?? {}, {},
  'the LK scope also has exactly the two common voluntary offers after the historical exam is retired')
const currentCatalog = loadCurrentCurriculumCatalog(liveVerificationInputs).entries.map(row => row.landscape as SkillLandscape)
const sectionGraph = new UnitGraph(currentCatalog as UnitGraphLandscape[])
const projectionEntries = prepareLandscapeEntries(currentCatalog)

// Individual evidence remains available in the subject, distinct from the required unit sections.
const childMaterial = readRepoJson('curricula/DE/Gymnasium/materials/physics/he-e1-accelerated-and-free-fall.json')
const protocolOffer = childMaterial.individualAssessmentOffers[0]
const singleView = 'de-he-gym-physics-gk-g9'
const currentOffer = { ...childMaterial, unit: { ...childMaterial.unit, viewIds: [singleView] } }
const validateOffer = (change: typeof currentOffer, examPatch?: Partial<LearningGoal>) => {
  const catalog = examPatch ? currentCatalog.map(landscape => landscape.landscapeId !== canonicalLandscape.landscapeId
    ? landscape : { ...landscape, goals: landscape.goals.map(goal => goal.id !== protocolOffer.assessmentGoalId
      ? goal : { ...goal, ...examPatch }) }) : currentCatalog
  validateIndividualAssessmentOffers([change, { unit: e1Material }], examPatch ? new UnitGraph(catalog as UnitGraphLandscape[]) : sectionGraph,
    e1Views, examPatch ? prepareLandscapeEntries(catalog) : projectionEntries)
}
validateOffer(currentOffer)
assert.throws(() => validateOffer({ ...currentOffer, schemaVersion: 2 }), /require material v3/)
assert.throws(() => validateOffer({ ...currentOffer, exercises: [] }), /ordinary exercise/)
assert.throws(() => validateOffer({ ...currentOffer, unit: { ...currentOffer.unit, landscapeId: 'another-subject' } }), /Missing bound view/)
assert.throws(() => validateOffer({ ...currentOffer,
  unit: { ...currentOffer.unit, compositionNodeId: 'physics-e2-newton-and-conservation' } }), /ordinary exercise/)
assert.throws(() => validateOffer({ ...currentOffer, individualAssessmentOffers: [protocolOffer, protocolOffer] }), /Duplicate/)
const protocolAssessment = canonicalLandscape.goals.find(goal => goal.id === protocolOffer.assessmentGoalId)!
assert.throws(() => validateOffer(currentOffer, { examData: { ...protocolAssessment.examData!, reviewStatus: 'draft' } }), /released/)
assert.throws(() => validateOffer(currentOffer, { examData: { ...protocolAssessment.examData!,
  coveredGoalIds: [protocolOffer.targetGoalId, childMaterial.unit.orientationGoalId] } }), /exactly its exercise goal/)
assert.throws(() => validateOffer(currentOffer, { requires: [] }), /must require/)
assert.throws(() => validateOffer({ ...currentOffer, individualAssessmentOffers: [{
  targetGoalId: 'e4b38061-1f28-43ad-8371-a3e7c0e81856', assessmentGoalId: childMaterial.unit.assessmentGoalId,
}] }), /required unit part/)

function checkSectionPolicy(policy: typeof sectionPolicy, landscape?: SkillLandscape) {
  const unit = { ...e1Material, sectionAssessmentPolicy: policy }
  if (!landscape) return validateSectionAssessmentPolicy(unit, e1Views, sectionGraph, projectionEntries)
  const catalog = currentCatalog.map(source => source.landscapeId === landscape.landscapeId ? landscape : source)
  validateSectionAssessmentPolicy(unit, e1Views, new UnitGraph(catalog as UnitGraphLandscape[]), prepareLandscapeEntries(catalog))
}
checkSectionPolicy(sectionPolicy)
assert.equal(e1Views.size, 6, 'All six contractual course and stage views must be validated')
// A section also owes an assessment reached as a prerequisite of an offered target.
const externalExamId = '22561c66-3957-5d55-b07a-25de1f359930'
assert(canonicalLandscape.goals.find(goal => goal.id === externalExamId)?.examData)
assert.throws(() => checkSectionPolicy(sectionPolicy, { ...canonicalLandscape, goals: canonicalLandscape.goals.map(goal =>
  goal.id === contract.parts[0].goalId ? { ...goal, requires: [...goal.requires, externalExamId] } : goal) }),
  (error: Error) => error.message.includes('Required section assessments differ') && error.message.includes(externalExamId))
// A forgotten LK exception reproduces the fifth mandatory exam separately in each real LK view.
for (const [viewId, additional] of Object.entries(sectionPolicy.additionalVoluntaryAssessmentGoalIdsByView ?? {})) {
  const byView = { ...sectionPolicy.additionalVoluntaryAssessmentGoalIdsByView }
  delete byView[viewId]
  assert.throws(() => checkSectionPolicy({ ...sectionPolicy, additionalVoluntaryAssessmentGoalIdsByView: byView }),
    (error: Error) => error.message.includes(viewId) && error.message.includes(`extra [${additional}]`))
}
assert.throws(() => checkSectionPolicy(undefined), new RegExp(`Required section assessments differ.*${currentTwoMotionsGoal}`))
const absentPart = { ...contract.parts[0], goalId: 'unoffered-required-assessment' }
const amendedParts = [...contract.parts, absentPart]
assert.throws(() => validateSectionAssessmentPolicy({
  ...e1Material, assessmentContract: { ...contract, parts: amendedParts },
  sectionAssessmentPolicy: { ...sectionPolicy, requiredPartsFingerprint: fingerprintCurrentCurriculumDocument(amendedParts) },
}, e1Views, sectionGraph, projectionEntries), /missing \[unoffered-required-assessment\]/)
// Out-of-section and retained assessments cannot become voluntary section offers.
for (const extra of ['unknown-goal', contract.parts[0].goalId, '4a2bf015-052b-4af0-aed7-324259fa1a8a',
  '22561c66-3957-5d55-b07a-25de1f359930', multiphaseGoal, historicalTwoMotionsGoal]) {
  assert.throws(() => checkSectionPolicy({ ...sectionPolicy, voluntaryAssessmentGoalIds: [extra] }), /released additional assessment/)
}
assert.throws(() => checkSectionPolicy({ ...sectionPolicy, additionalVoluntaryAssessmentGoalIdsByView: { 'outside-view': [multiphaseGoal] } }), /contract view/)
assert.throws(() => checkSectionPolicy({ ...sectionPolicy, requiredPartsFingerprint: 'stale' }), /current unit contract/)
assert.throws(() => checkSectionPolicy(sectionPolicy, { ...canonicalLandscape, goals: canonicalLandscape.goals.map(goal =>
  goal.id === freeFallSeriesGoal ? { ...goal, examData: { ...goal.examData!, reviewStatus: 'draft' } } : goal) }), /released additional assessment/)

assert.equal(contract.planningCredits.length, 1)
const credit = contract.planningCredits[0]
assert.deepEqual(credit.requiredPartIds, ['f13ca187-b680-5f47-b4ad-76bd474bd8a2'])
assert.deepEqual(credit.goalIds, ['e4b38061-1f28-43ad-8371-a3e7c0e81856'])
assert.equal(credit.orientation, undefined, 'A content witness grants no orientation or recall result')
assert.equal(credit.release.ownerUnitId, 'physics-constant-acceleration')
assert.equal(credit.release.ownerRevision, '2026-11-23-v4')
assert.equal(credit.release.review.path, currentPlanningReviewPath)
assert.deepEqual(credit.release.viewIds, contract.viewIds)
assert.deepEqual(Object.keys(credit.release.goalDefinitions), credit.goalIds)
// Validate the old receipt, its unchanged claim, and the precise clarification.
// An intermediate draft with just one of these changes has no such review.
const preparationReview = readRepoJson('backend/src/main/resources/planning-reviews/he-e1-prerequisites-20261216.json')
const acceleratedMotion = canonicalLandscape.goals.find(goal => goal.id === credit.goalIds[0])!
const creditedDefinition = credit.release.goalDefinitions[acceleratedMotion.id]
assert.equal(preparationReview.releaseFingerprint, credit.release.fingerprint)
assert.equal(preparationReview.goalId, acceleratedMotion.id)
assert.equal(preparationReview.creditedProfile, creditedDefinition.profileFingerprint)
assert.equal(preparationReview.witnessId, credit.requiredPartIds[0])
assert.equal(preparationReview.witnessSha256,
  fingerprintCurrentCurriculumDocument(withoutEnglishLinkTexts(canonicalLandscape.goals.find(goal => goal.id === preparationReview.witnessId)!)))
assert.equal(preparationReview.lawsSha256,
  fingerprintCurrentCurriculumDocument(withoutEnglishLinkTexts(canonicalLandscape.goals.find(goal => goal.id === preparationReview.lawsId)!)))
assert.equal(preparationReview.previousGoalSha256, currentPlanningReview.currentBinding.currentFullGoalNormalizedSha256)
assert.deepEqual(Object.keys(preparationReview.previousFields).sort(), ['description', 'descriptionEn', 'requires'])
const previousAcceleration = { ...acceleratedMotion, ...preparationReview.previousFields }
assert.equal(creditedDefinition.definition, planningGoalDefinition(previousAcceleration))
assert.equal(planningGoalDefinition(acceleratedMotion), preparationReview.currentDefinition)
assert.notEqual(preparationReview.currentDefinition, creditedDefinition.definition)
assert.equal(reviewedPlanningDefinition(acceleratedMotion, credit.release.fingerprint, canonicalLandscape.goals), creditedDefinition.definition)
assert.notEqual(reviewedPlanningDefinition(acceleratedMotion, 'other-release', canonicalLandscape.goals), creditedDefinition.definition)
for (const patch of [
  { requires: acceleratedMotion.requires.slice(1) },
  { requires: previousAcceleration.requires },
  { description: previousAcceleration.description },
  { descriptionEn: previousAcceleration.descriptionEn },
  { description: 'Eine neue Leistung' },
  { descriptionEn: 'An additional demand' },
  { examples: ['Changed example'] },
]) {
  assert.notEqual(reviewedPlanningDefinition({ ...acceleratedMotion, ...patch }, credit.release.fingerprint, canonicalLandscape.goals),
    creditedDefinition.definition)
}
assert.throws(() => reviewedPlanningDefinition({ ...acceleratedMotion, applicability: {} }, credit.release.fingerprint, canonicalLandscape.goals),
  /Current goal differs/)
// The English texts of its picture came after the review and are no part of it. The picture and its German texts are.
const picture = acceleratedMotion.resourceLinks![0]
for (const [field, reviewed] of [['titleEn', false], ['descriptionEn', false], ['altTextEn', false],
  ['title', true], ['description', true], ['altText', true], ['url', true]] as const) {
  const changed = { ...acceleratedMotion, resourceLinks: [{ ...picture, [field]: 'changed' }] }
  const read = () => reviewedPlanningDefinition(changed, credit.release.fingerprint, canonicalLandscape.goals)
  if (reviewed) assert.throws(read, /Current goal differs/, field)
  else assert.equal(read(), creditedDefinition.definition, field)
}
for (const affected of [preparationReview.lawsId, preparationReview.witnessId]) {
  const changed = canonicalLandscape.goals.map(goal => goal.id === affected ? { ...goal, requires: [] } : goal)
  assert.throws(() => reviewedPlanningDefinition(acceleratedMotion, credit.release.fingerprint, changed),
    /Changed witness or motion laws goal/)
}
assert.equal(credit.release.goalDefinitions[credit.goalIds[0]].profileFingerprint, currentPlanningReview.currentBinding.profileFingerprint)
assert.deepEqual(currentPlanningReview.creditedGoalIds, credit.goalIds)
assert.deepEqual(currentPlanningReview.uncreditedGoalIds, contract.contentGoalIds.filter((id: string) => !credit.goalIds.includes(id)))
// Content of E.1 after the cut: the vectors (reference frames) and the traffic goal left E.1;
// the t-v diagram, the motion laws and the fall of light and heavy bodies joined it.
assert.deepEqual(contract.contentGoalIds, [
  'd6dc0e02-831d-4894-a61a-852bcc74f147', 'e4b38061-1f28-43ad-8371-a3e7c0e81856', '8aff7aac-321b-5172-ac55-877876bfd2cd',
  'f6b1d812-ce8b-5852-b417-e6c29b533c7a', '971beafa-6ba5-4c82-ac8b-7ebf66eec3dd', 'ce431132-dfc4-42c2-aff6-bd72035190f8',
  'bf8517a9-142b-5789-826a-767f3b277998', '09029573-864f-40ca-bf8a-cee7bf6dcb73', '89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2',
  '1e459a1b-4159-5049-84eb-9928129c1610', '262f807a-30d0-503e-986f-856cbd048e8e', 'd9a6ea85-f7e8-5cbd-afe9-62596e22040d',
])
assert.deepEqual(contract.viewIds, e1Scope.viewIds)
const reviewedParts = [...hesseE1Assessments.keys(), ...hesseChildAssessments.keys()].map(goalId => {
  if (goalId === 'f13ca187-b680-5f47-b4ad-76bd474bd8a2' && currentPlanningReview.dSuccessor) {
    return currentPlanningReview.requiredPartBindings.find((part: { goalId: string }) => part.goalId === goalId)
  }
  const { taskRevision, rubricRevision, fingerprint } = e1Scope.ownAssessmentRevisions[goalId] ?? e1Scope.childAssessmentRevisions[goalId]
  return { goalId, material: { taskRevision, rubricRevision, fingerprint } }
})
assert.deepEqual(contract.parts, reviewedParts, 'All four production receipt predicates must bind the reviewed materials')
const child = canonicalLandscape.programUnits?.find(unit => unit.id === 'physics-constant-acceleration')
assert(child && child.kind === 'learningUnit' && child.revision === '2026-11-23-v4')
assert.equal(e1Scope.childUnitId, child.id)
assert.equal(e1Scope.childAssessmentScopeRevision, '2026-11-20-he-v2')
for (const [id, spec] of hesseChildAssessments) {
  const binding = e1Scope.childAssessmentRevisions[id]
  const source = readFileSync(resolve(e1MaterialDirectory, binding.sourceFile), 'utf8')
  assert.equal(createHash('sha256').update(source).digest('hex'), binding.sourceFileSha256)
  assert(childReview.includes(binding.sourceFileSha256), `${id}: independent review must bind these exact bytes`)
  const native = canonicalLandscape.goals.find(goal => goal.id === id)!
  const dSuccessor = spec.prefix === 'D' ? currentPlanningReview.dSuccessor : undefined
  // Preserve the exact old Markdown/review predicate against its actual old payload.
  // Current D is checked separately against its reviewed successor below.
  const historicalGoal = dSuccessor
    ? readRepoJson(dSuccessor.previousInputCapsulePath).currentParts.find((goal: { id: string }) => goal.id === id)
    : native
  const exam = historicalGoal.examData!
  const reviews = assessmentReviewRevisions(historicalGoal)
  assert.equal(binding.historicalAssessmentGoalId, spec.historical)
  assert.equal(binding.taskRevision, reviews.taskRevision)
  assert.equal(binding.rubricRevision, reviews.rubricRevision)
  const fingerprint = JSON.stringify({
    rubricRevision: reviews.rubricRevision, solutionContentEn: exam.solutionContentEn,
    taskContentEn: exam.taskContentEn, taskRevision: reviews.taskRevision,
  })
  assert.equal(binding.fingerprint, `sha256:${createHash('sha256').update(fingerprint).digest('hex')}`)
  assert.deepEqual(native.applicability?.jurisdiction, ['DE-HE'])
  // Both need the laws. C now requires them directly alongside model limits.
  // Its assessed goal and D's separate planning credit remain unchanged.
  const closesChildUnitTwo = spec.prefix === 'D'
  const motionLaws = '262f807a-30d0-503e-986f-856cbd048e8e'
  assert.deepEqual(native.requires, closesChildUnitTwo ? [motionLaws] : [spec.coverage, motionLaws])
  assert.deepEqual(exam.coveredGoalIds, [spec.coverage])
  assert.deepEqual(binding.planningGoalIds, [spec.coverage])
  assert.equal(binding.coverageReview, e1Scope.childAssessmentReview.sourceFile)
  for (const ownId of [spec.coverage, spec.historical]) {
    const owners = canonicalLandscape.goalPlacements?.filter(row => row.goalId === ownId && row.relation === 'own')
    assert.deepEqual(owners?.map(row => row.unitId), closesChildUnitTwo ? [child.id] : [])
  }
  const originalReview = child.coverageReviews?.find(row => row.assessmentGoalId === spec.historical)
  assert.deepEqual(originalReview?.goalIds, closesChildUnitTwo ? [spec.coverage] : undefined)
  const de = source.split(`\n## ${spec.section}\n`)[1].split('\n## ')[0]
  const en = source.split(`\n## ${spec.section}-en\n`)[1]
  const read = (content: string, task: string, solution: string, rubric: string, notes: string) => {
    const [taskContent, answer] = content.split(`### ${task}\n`)[1].split(`\n### ${solution}\n`)
    const [solutionContent, assessment] = answer.split(`\n### ${rubric}\n`)
    const criteria = [...assessment.matchAll(/^\| ([1-4]) \| 5 \| (.+) \|$/gmu)].map(match => match[2])
    return { taskContent: taskContent.trim(),
      solutionContent: `${solutionContent.trim()}\n\n**${notes}**\n\n${assessment.split('\n|')[0].trim()}`, criteria }
  }
  const deSource = read(de, 'Aufgabe', 'Lösung', 'Bewertung', 'Hinweise zur Bewertung')
  const enSource = read(en, 'English task', 'English solution', 'English scoring', 'Scoring notes')
  assert.equal(exam.taskContent, deSource.taskContent)
  assert.equal(exam.solutionContent, deSource.solutionContent)
  assert.equal(exam.taskContentEn, enSource.taskContent)
  assert.equal(exam.solutionContentEn, enSource.solutionContent)
  assert.deepEqual(exam.scoring, { maxPoints: 20, passingPoints: 17, steps: deSource.criteria.map((criterion, i) => ({
    id: `${spec.prefix}${i + 1}`, points: 5, description: `DE: ${criterion} EN: ${enSource.criteria[i]}`,
  })) })
  assert(exam.scoring.steps.every(step => step.description.length <= 2000))
  assert.equal(exam.reviewStatus, 'released')
  if (dSuccessor) {
    const currentSource = readRepoJson(dSuccessor.currentInputCapsulePath).currentParts
      .find((goal: { id: string }) => goal.id === id)
    assert.deepEqual(native.examData, currentSource.examData)
    assert.deepEqual(native.requires, currentSource.requires)
    assert.deepEqual(native.examData?.coveredGoalIds, [spec.coverage])
    const liveRevisions = assessmentReviewRevisions(native)
    const livePart = contract.parts.find((part: { goalId: string }) => part.goalId === id)
    assert.equal(livePart.material.taskRevision, liveRevisions.taskRevision)
    assert.equal(livePart.material.rubricRevision, liveRevisions.rubricRevision)
    assert.deepEqual(native.examData?.scoring?.steps.map(step => ({ id: step.id, points: step.points })),
      exam.scoring.steps.map((step: { id: string; points: number }) => ({ id: step.id, points: step.points })))
    assert.equal(native.examData?.scoring?.passingPoints, 17)
    assert.equal(native.examData?.scoring?.maxPoints, 20)
    assert.equal(child.coverageReviews?.find(row => row.assessmentGoalId === id)?.reference, currentPlanningReviewPath)
  }
}
// The four E.1 child units of the cut accepted on 23 Nov 2026, each with its closing checks; since the pilot
// integration of 1 Dec 2026 part A closes child unit 2, and E.2, its six children and E.3 hold their own closing
// tasks (the Leistungskurs task N14 is checked by the generator test). The released K3 counts for no coverage.
const hesseIntroductoryAssessmentPlaces = {
  'physics-e1-motion': [],
  'physics-e1-uniform-motion': [],
  'physics-e1-accelerated-and-free-fall': ['ee7d5f3d-858f-59d6-89b0-e5a7f437f458', 'f41e4e30-794e-5ce4-ba5e-cc72712cd691'],
  'physics-e1-air-and-vacuum': ['c933b7d2-edcb-5747-9378-9762659f260a'],
  'physics-e1-two-motions': ['39f52dcb-ff1d-5cad-9ccb-30da803cfa85', 'bcc56921-7107-5f5f-b721-3d5e0d7e1cd9'],
  'physics-e2-newton-and-conservation': [
    '22561c66-3957-5d55-b07a-25de1f359930', '72649cf5-893c-5f03-88bd-a2497171d434', 'be6d4895-65ab-545b-8df9-84e5a308a5e3',
  ],
  'physics-e2-inertia': ['13fffbeb-529c-5dd9-8c35-e6b777469f86'],
  'physics-e2-force-mass-acceleration': ['bec98215-8718-5065-8abb-6401926e143a'],
  'physics-e2-force-and-counterforce': ['cc941074-42f5-5c0a-8416-adc2ea6ad5c8'],
  'physics-e2-several-forces': ['90c1eaca-f54d-5d18-8639-d7c6a0d0abf6', 'e4a5a5a3-d97a-5dc6-8386-80fa8f3d5ba3'],
  'physics-e2-energy': [
    '367dd1be-5f2d-5d95-878c-7e0c8da57da3', '9ec0f399-1b95-5b4f-8bbe-81b33a3c1b05', '5aec5059-3d82-581b-82fe-e27ef10c5e9a',
  ] as string[],
  'physics-e2-momentum': ['206ef70e-1e96-5320-8340-bebcd5f59bbf', '212ef2a4-33ab-5572-8ddd-15a864ff957d'],
  'he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49': [
    '3bd5cf5e-bf2d-5229-8e48-34dbf843449a', '8320bb17-e6ab-50ea-a965-aa331bfd33e1', 'ff194dd3-4c7d-509f-89ff-279aaa34957f',
  ],
  'he-physics-topic-04d1d2df-a94b-5db4-8d07-cbb512c2e0b9': [
    'dd99528a-bae5-5b78-89e6-c6092c927f8d', '3791c574-2194-52fa-846b-ee1d4e2c5877',
  ],
  'he-physics-topic-0ade0d10-8b32-5a95-a1a9-8ac64e2a8089': [
    '1b432223-3d59-5586-86a9-2214b4844101', '7e0308d8-a239-5c0f-b2c0-724f21e4da60', '8a1d4093-9832-5010-b1ca-9d32d8c05afa',
  ],
  'he-physics-topic-df11eb33-4900-52bf-93b3-eb82ff0f9a28': ['6ba2e47f-7e88-5d30-8f1a-3f4b4f785ca1'],
  'he-physics-topic-9743baad-9371-52b6-98ee-72bc6dc68701': ['6d25344c-35d7-5853-925d-2bccbaf50630'],
  'he-physics-topic-1e9ec823-384b-5e5f-974c-4ce224d05c19': [
    '0521c3ce-999b-5b35-bb3c-7042f24a30ce', 'de1ed3f0-80b2-5544-9971-c8392f76a3e8', '16bfb017-53d6-5328-a4e3-2e2b4e4398a9',
  ],
  'physics-he-ephase-cross-topic-assessments': [
    protocolOffer.assessmentGoalId,
    '5773ccbe-cd20-5ba0-99a5-7ccd5f42be51',
    '879491c0-7153-570b-91f4-c61d9fe8a143', '7c0b94b9-2af7-59d4-bfae-278a3418f6a8',
  ],
}
// A closing task of a Hessian unit is offered once released; until the K3 edition is released, the released
// K3 closes the derivation in the energy child, afterwards it stands in E.2 and counts for no coverage.
const releasedHesseUnitTasks = [...hesseUnitClosingTasks]
  .filter(id => canonicalLandscape.goals.find(goal => goal.id === id)?.examData?.reviewStatus === 'released')
assert([0, hesseUnitClosingTasks.size].includes(releasedHesseUnitTasks.length), 'the Hessian closing tasks are released together')
for (const [unitId, taskIds] of Object.entries(hesseIntroductoryAssessmentPlaces) as [string, string[]][]) {
  ;(hesseIntroductoryAssessmentPlaces as Record<string, string[]>)[unitId] =
    taskIds.filter(id => !hesseUnitClosingTasks.has(id) || releasedHesseUnitTasks.includes(id))
}
;(hesseIntroductoryAssessmentPlaces as Record<string, string[]>)[releasedHesseUnitTasks.length
  ? 'physics-e2-newton-and-conservation' : 'physics-e2-energy'].push('e0085acf-af64-5c73-8abf-85a5bbfbdaa6')
const newHesseDurationViewIds = new Set([
  'de-he-gym-physics-gk-g8', 'de-he-gym-physics-lk-g8',
  'de-he-gym-physics-gk-g9', 'de-he-gym-physics-lk-g9',
  'de-he-gym-seki-physics-g8', 'de-he-gym-seki-physics-g9',
])
const newLandSekIViewIds = new Set(['bb', 'be', 'bw', 'by', 'hb', 'hh', 'mv', 'ni', 'nw', 'rp', 'sh', 'sl', 'sn', 'st', 'th']
  .map(state => `de-${state}-gym-seki-physics`))
const fermiGoalId = '658cf33d-a0c2-5d47-801a-3dbcd5cac074'
const fermiAssessmentId = '71e8936b-fa8a-50dc-8c47-fca015b85ac5'
const kinematicsAssessments = [
  { id: 'c5807a37-129e-5df6-8989-482bc7f5683e', maxPoints: 24 },
  { id: 'bcc56921-7107-5f5f-b721-3d5e0d7e1cd9', maxPoints: 36 },
]
const retainedVerticalAssessmentId = '4ab1cf6d-b808-5b86-9291-85df0b9f2496'
assert.equal(canonicalById.get(retainedVerticalAssessmentId)?.extendedData?.applicabilityProjection, 'excluded')
assert.deepEqual(canonicalById.get(retainedVerticalAssessmentId)?.examData?.coveredGoalIds, [])
// The mixed E.1 exam "Bewegungsanalyse und freier Fall" is retired for all Länder (25 Nov 2026).
// It keeps its identity, task and rubric among the retained mixed assessments; no view offers it.
const retiredMixedMotionAssessmentId = 'a9562b05-c54d-5635-9244-3f7dd24a8642'
const retiredMixedMotionAssessment = canonicalById.get(retiredMixedMotionAssessmentId)!
assert.equal(retiredMixedMotionAssessment.extendedData?.applicabilityProjection, 'excluded')
assert.equal(retiredMixedMotionAssessment.extendedData?.applicabilityMappingInheritance, 'boundary')
assert.deepEqual(retiredMixedMotionAssessment.applicability, {})
assert.deepEqual(canonicalLandscape.goals.filter(goal => goal.contains?.includes(retiredMixedMotionAssessmentId)).map(goal => goal.id),
  ['151edbf8-eb68-5ef7-8786-43e56a281b0b'], 'the retired exam has exactly one owner, the retained mixed assessments')
assert(!canonicalLandscape.goals.some(goal => goal.requires?.includes(retiredMixedMotionAssessmentId)))
const astronomyAssessments = new Map([
  ['14cc61c4-4909-5671-b1ee-930a02cb9f51', 'af5dfdbc-5fd6-5c3e-a81b-093cb7c14b93'],
  ['50521f0d-71b1-51cf-b30d-650e3abf3036', '1b060e79-dc2d-5e4e-abb5-42eca39f9cc7'],
])
for (const [taskId, basisId] of astronomyAssessments) {
  const task = canonicalById.get(taskId)!
  assert.equal(task.examData?.reviewStatus, 'released')
  assert.deepEqual(task.requires, [basisId])
  assert.deepEqual(task.examData?.coveredGoalIds, [basisId])
}
const diodeSekIJurisdictions = new Set(['DE-BB', 'DE-BE', 'DE-HB', 'DE-HH', 'DE-MV', 'DE-NI', 'DE-NW', 'DE-SH'])
const diodeTaskIds = [
  'c61b2a69-b5cd-5785-bb04-5d6bca53b218',
  '4ac5a07c-fff0-5eae-890d-89e13eaf69c3',
  '18fb1470-5a03-5277-9486-ae74c63c8a8c',
]
const expectedSekITasks = (view: CompositionView): Array<{ goalId: string; wrapperId: string }> => {
  if (view.scope.stage !== 'CrossStage') return []
  const jurisdiction = view.scope.jurisdiction ?? ''
  // Upper-secondary demand alone does not establish a lower-secondary source placement.
  if (diodeSekIJurisdictions.has(jurisdiction)) return []
  const diodeTasks = diodeTaskIds.map((goalId) => ({ goalId, wrapperId: 'physics-final-diode-seki' }))
  if (['DE-SL', 'DE-SN'].includes(jurisdiction)) return [
    ...diodeTasks,
    ...[...astronomyAssessments.keys()].slice(0, jurisdiction === 'DE-SL' ? 2 : 1)
      .map(goalId => ({ goalId, wrapperId: 'physics-b040-source-local-astronomy' })),
  ]
  if (['DE-ST', 'DE-TH'].includes(jurisdiction)) return diodeTasks.slice(0, 1)
  if (!jurisdiction) {
    return [{ goalId: '74a32716-2b46-5d96-8b57-3f6edb90e088', wrapperId: 'physics-b034-assessments-seki' }, ...diodeTasks]
  }
  return []
}

// Existing scope exclusions, independent of the references being restored.
// A new direct goalEntry must not override these prerequisite-only subtrees.
const q4SupportTaskIds = {
  opticalSound: '51af53cb-8866-52cd-b2ca-af8bd8a836e0',
  opticalChannels: '4dbe6eb9-4d77-58a9-a15c-f0b8bb110a65',
  storedSwitch: '5902ebe8-2025-5a7c-b95d-13057398d6e6',
  elementFormation: '6da29199-f086-512c-89f2-1b5ca865eef9',
  stellarEndStates: '6c87a996-9166-5c6e-8cda-01d40720f9c8',
  reactor: '74a32716-2b46-5d96-8b57-3f6edb90e088',
  emitterCircuit: '144007cb-e2bc-5c82-bf9d-dda705b15257',
}
const q4SupportJurisdictions = new Set([...diodeSekIJurisdictions, 'DE-SL', 'DE-SN', 'DE-ST', 'DE-TH'])
const expectedPrerequisiteOnlyTasks = (view: CompositionView): string[] => {
  if (view.scope.stage !== 'CrossStage') return []
  if (q4SupportJurisdictions.has(view.scope.jurisdiction ?? '')) {
    return Object.values(q4SupportTaskIds).filter((id) => view.scope.courseProfile === 'GK' || id !== q4SupportTaskIds.emitterCircuit)
  }
  if (!view.scope.jurisdiction) {
    return view.scope.courseProfile === 'GK'
      ? [q4SupportTaskIds.opticalSound, q4SupportTaskIds.opticalChannels, q4SupportTaskIds.emitterCircuit]
      : [q4SupportTaskIds.elementFormation, q4SupportTaskIds.stellarEndStates]
  }
  return []
}

const collectDescendants = (
  rootId: string,
  byId: Map<string, UiGoal>,
  childrenByParent?: Map<string, string[]>,
): Set<string> => {
  const result = new Set<string>()
  const visit = (id: string) => {
    if (result.has(id)) return
    result.add(id)
    const goal = byId.get(id)
    assert(goal, `Missing referenced goal ${id}`)
    ;(childrenByParent ? childrenByParent.get(id) ?? [] : goal.contains).forEach(visit)
  }
  visit(rootId)
  return result
}

const assertAstronomyTargetVisibility = (view: CompositionView, visible: Set<string>): number => {
  const { targetGoalIds } = collectCompositionProjectionRoleGoalIds(view.rootNodes, canonicalById)
  const filters = [view.scope.courseProfile, view.scope.jurisdiction].filter((value): value is string => !!value)
  // Derive obligations from ordinary targets and canonical prerequisites,
  // independently of whether an assessment reference is present in the view.
  const pending = [...targetGoalIds].filter(id => {
    const goal = canonicalById.get(id)
    return goal && goal.contains.length === 0 && !goal.examData && goalMatchesFilters(goal, filters)
  })
  const demanded = new Set<string>()
  while (pending.length) {
    const id = pending.pop()!
    if (demanded.has(id)) continue
    demanded.add(id)
    pending.push(...(canonicalById.get(id)?.requires ?? []).map(ref => ref.split(':').at(-1)!))
  }
  let expected = 0
  for (const [taskId, basisId] of astronomyAssessments) {
    if (!demanded.has(basisId)) continue
    assert(visible.has(taskId), `${view.viewId}: existing astronomy demand needs its released assessment ${taskId}`)
    expected++
  }
  return expected
}

const isBesideExistingAstronomyPreparation = (nodes: CompositionView['rootNodes'], taskId: string): boolean => {
  const basisId = astronomyAssessments.get(taskId)
  if (!basisId) return false
  const references = nodes.filter(node => 'goalId' in node).map(node => node.goalId)
  return (references.includes(taskId) && references.includes(basisId))
    || nodes.some(node => node.kind === 'structure' && isBesideExistingAstronomyPreparation(node.children, taskId))
}

// Assessment coverage is not a prerequisite edge. It still determines which
// content an exercise belongs with: do not schedule it before the competency
// it assesses. Compare authored partial orders, never sibling-array positions.
const assertAssessmentPlacement = (
  viewId: string, task: UiGoal, byId: Map<string, UiGoal>, ancestorsById: Map<string, string[]>,
): void => {
  const taskPath = ancestorsById.get(task.id)
  if (!taskPath) return
  const stage = (path: string[]) => path.map(id => byId.get(id)!.title)
    .find(title => /^Sekundarstufe (?:I|II)(?:\s|$)/u.test(title))
  for (const reference of task.examData?.coveredGoalIds ?? []) {
    const covered = reference.split(':').at(-1)!
    const coveredPath = ancestorsById.get(covered)
    if (!coveredPath) continue
    assert(!(stage(taskPath)?.match(/^Sekundarstufe I(?:\s|$)/u)
      && stage(coveredPath)?.match(/^Sekundarstufe II(?:\s|$)/u)),
    `${viewId}: assessment ${task.id} is in Sek I before its assessed competency ${covered} in Sek II`)
    let index = 0
    while (index < Math.min(taskPath.length, coveredPath.length) && taskPath[index] === coveredPath[index]) index++
    if (!index || index === Math.min(taskPath.length, coveredPath.length)) continue
    const parent = byId.get(taskPath[index - 1])!
    const order = parent.extendedData?.compositionChildOrder as { after: Array<{ unit: string; after: string }> } | undefined
    if (!order) continue
    const taskUnit = byId.get(taskPath[index])?.extendedData?.compositionNodeId as string | undefined
    const coveredUnit = byId.get(coveredPath[index])?.extendedData?.compositionNodeId as string | undefined
    if (!taskUnit || !coveredUnit) continue
    const pending = [coveredUnit], reached = new Set<string>()
    while (pending.length) {
      const current = pending.pop()!
      if (reached.has(current)) continue
      reached.add(current)
      pending.push(...order.after.filter(pair => pair.unit === current).map(pair => pair.after))
    }
    assert(!reached.has(taskUnit),
      `${viewId}: assessment ${task.id} precedes its assessed competency ${covered} by declared after order`)
  }
}

let viewCount = 0
let fermiScopeViewCount = 0
let practiceTaskPairs = 0
let abiturTaskPairs = 0
let preservedSekITaskPairs = 0
let preservedPrerequisiteOnlyPairs = 0
let filteredPrerequisiteOnlyPairs = 0
let kinematicsTaskPairs = 0
let astronomyTaskPairs = 0
const counts = () => ({ viewCount, fermiScopeViewCount, practiceTaskPairs, abiturTaskPairs,
  preservedSekITaskPairs, preservedPrerequisiteOnlyPairs, filteredPrerequisiteOnlyPairs,
  kinematicsTaskPairs, astronomyTaskPairs })
const newDurationCounts = Object.fromEntries(Object.keys(counts()).map(key => [key, 0])) as ReturnType<typeof counts>
const newLandCounts = { ...newDurationCounts }
const precedingMultiphaseOffers = new Set<string>(readRepoJson('curricula/DE/Gymnasium/quality/assessment-review/physik/e1-multiphase-disposition-20261124/old-offer-views.actual.json').previousVisibleViewIds)
assert.equal(precedingMultiphaseOffers.size, 32)
// The mixed E.1 exam "Bewegungsanalyse und freier Fall" (Grundkurs only) was retired on 25 Nov 2026.
const precedingMixedMotionOffers = new Set<string>(readRepoJson('curricula/DE/Gymnasium/quality/assessment-review/physik/e1-mixed-exam-retirement-20261125-v1/retirement.actual.json').views.previousVisibleViewIds)
assert.equal(precedingMixedMotionOffers.size, 32)
// #428 (8 December 2026): the quantum task b585ff81 names the Leistungskurs only (its parts examine Leistungskurs content
// of the Hessian Q4.1). It left the 32 Grundkurs views that offered it; the role count of #428 names their files.
const quantumTaskId = 'b585ff81-6332-5d11-ae63-ee6a9928c00d'
const quantumTaskLeftViewFiles = new Set<string>((readRepoJson('curricula/DE/Gymnasium/quality/learning-units/physics-he-task-edges-428-2026-12-08/role-changes.actual.json')
  .changes as Array<{ goalId: string; from: string; to: string; viewFiles: string[] }>)
  .find(change => change.goalId === quantumTaskId && change.from === 'Z' && change.to === '-')!.viewFiles)
assert.equal(quantumTaskLeftViewFiles.size, 32)
const quantumTaskLeftViews = new Set<string>()
const bellGoalId = 'b9fcbad4-a855-54b7-8017-4caac1e2ffb7'
const bellTaskId = '528c6dca-bf5f-51c5-990e-ed3cd2c7d446'
const mvQuantumGoal = 'dd725435-fcd1-5649-b1b2-ab93f23e032f'
const mvQuantumTask = '82f9324b-dc65-5623-b7e7-828a1f91d4bc'
const mvQuantumDeck = '39eb74b9-41fa-5980-87d9-aaf819d9fc8b'
const mvQuantumViews = new Set<string>()
const bellCourseDecision = readRepoJson('curricula/DE/Gymnasium/quality/learning-units/physics-quantenlokalitaet-k428b-2026-12-10/bell-assessment-course-profiles.json') as {
  assessmentGoalId: string
  understandingGoalId: string
  nationalCourseProfiles: string[]
  jurisdictions: Record<string, { courseProfiles: string[]; sources: Array<{ path: string; sha256: string }> }>
}
assert.equal(bellCourseDecision.assessmentGoalId, bellTaskId)
assert.equal(bellCourseDecision.understandingGoalId, bellGoalId)
assert.equal(Object.keys(bellCourseDecision.jurisdictions).length, 16)
for (const [land, decision] of Object.entries(bellCourseDecision.jurisdictions)) {
  assert(decision.sources.length > 0, land)
  for (const source of decision.sources) {
    assert.equal(createHash('sha256').update(readFileSync(resolve(root, source.path))).digest('hex'), source.sha256, land)
  }
}
const bellTaskViews = new Set<string>()
const derivationGoalId = '2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b'
const derivationTaskId = 'e0085acf-af64-5c73-8abf-85a5bbfbdaa6'
let derivationTargetViews = 0
const jurisdictions = new Set<string>()
function learnerProjection(view: CompositionView) {
  const course = view.scope.courseProfile
  const [projected] = normalizeLearnerProjectedEntries(applyCompositionViewProjection([canonical], view))
  assert(projected)
  const byId = new Map(projected.goals.map((goal) => [goal.id, goal]))
  const filters = [course, view.scope.jurisdiction].filter((value): value is string => !!value)
  const children = buildVisibleChildrenMap(byId, undefined, {
    [CANONICAL_GYMNASIUM_ROOT_ID]: { selected: true, stage: view.scope.stage },
    [canonical.meta.landscapeId]: { selected: true, filterId: filters.join(',') },
  })
  const visible = new Set<string>()
  const ancestorsById = new Map<string, string[]>()
  const visit = (id: string, ancestors: string[] = []) => {
    assert(!visible.has(id), `${view.viewId}: learner tree repeats ${id}`)
    visible.add(id)
    ancestorsById.set(id, ancestors)
    ;(children.get(id) ?? []).forEach((childId) => visit(childId, [...ancestors, id]))
  }
  projected.goals.filter((goal) => goal.tags?.includes('root')).forEach((goal) => visit(goal.id))
  return { course, projected, byId, filters, children, visible, ancestorsById }
}

const coursePlans = readRepoJson(PHYSICS_COURSE_PATH) as {
  openingIds: Record<string, string>
  blocks: Array<{ level: string; id: string; title: string; titleEn: string; goalIds: string[]
    plannedGoalIds?: string[]; taskId?: string; practiceIds?: string[] }>
  folders: Record<string, Array<{ id: string; closingTaskId?: string }>>
  practice: Array<{ profiles: string[]; taskIds: string[] }>
  papers?: CoursePaper[]
}
const physicsReleases = readRepoJson(PHYSICS_ASSESSMENT_REPLAY_PATH).assessments
checkPhysicsAssessmentReleases(root, canonicalLandscape, sectionGraph, coursePlans, physicsReleases)
const withoutReading = (criterion: string) => () => checkPhysicsAssessmentReleases(root, canonicalLandscape, sectionGraph, coursePlans,
  physicsReleases, physicsBlockRecords(root).filter(row => row.criterion !== criterion))
assert.throws(withoutReading('acceptance'), /not accepted by an independent reader/)
if (coursePlans.papers?.length) assert.throws(withoutReading('paper'), /its paper was not read by an independent reader/)

const nationalProfiles = new Set<string>()
function checkNationalAssessmentProjection(view: CompositionView) {
  const { course, byId, visible, ancestorsById } = learnerProjection(view)
  const { stage } = view.scope
  const track = course?.toLowerCase()
  const profile = stage === 'SekI' ? 'seki' : stage === 'SekII' ? 'sekii-' + track : track
  const levels: Record<string, string> = { seki: 'I', gk: 'IEG', lk: 'IEGLX', 'sekii-gk': 'EG', 'sekii-lk': 'EGLX' }
  assert(profile && levels[profile] && !nationalProfiles.has(profile), view.viewId)
  nationalProfiles.add(profile)
  const places = (id: string) => (ancestorsById.get(id) ?? []).map(parent => byId.get(parent)?.extendedData?.compositionNodeId)
  const expected = new Set<string>()
  for (const block of coursePlans.blocks) {
    if (!levels[profile].includes(block.level)) continue
    const tasks = [...(block.practiceIds ?? []), ...(block.taskId ? [block.taskId] : [])]
    for (const id of tasks) {
      assert(!expected.has(id) && places(id).includes(block.id), id)
      expected.add(id)
    }
  }
  for (const group of stage === 'CrossStage' ? ['seki', profile] : [profile.replace('sekii-', '')]) {
    for (const { id, closingTaskId } of coursePlans.folders[group]) {
      if (!closingTaskId) continue
      assert(!expected.has(closingTaskId) && places(closingTaskId).includes(id), id)
      expected.add(closingTaskId)
    }
  }
  for (const row of coursePlans.practice) if (row.profiles.includes(profile)) {
    for (const id of row.taskIds) {
      assert(!expected.has(id), id)
      expected.add(id)
    }
  }
  const offered = new Set([...visible].filter(id => byId.get(id)?.examData))
  assert.deepEqual(offered, expected, view.viewId)
  for (const id of offered) {
    const source = canonicalById.get(id)!
    const priorPaper = places(id).includes('physics-abitur') && source.examData?.reviewStatus === undefined
    assert(priorPaper || source.examData?.reviewStatus === 'released', id)
    assert.equal(byId.get(id)?.nodeKind, 'exam', id)
    assert.deepEqual(byId.get(id)?.examData, source.examData, id)
    assert.equal(places(id).filter(section => typeof section === 'string' && /^physics-sek(?:i|ii-(?:gk|lk))$/u.test(section)).length, 1, id)
  }
  // The closing task of its extension has taken the place of the older Fermi task; the Länder keep the older one.
  assert(withdrawnNationalTasks.has(fermiAssessmentId) && !visible.has(fermiAssessmentId), view.viewId)
  assert.equal(visible.has(fermiGoalId), course === 'LK', view.viewId)
  for (const id of [multiphaseGoal, historicalTwoMotionsGoal, retainedVerticalAssessmentId, retiredMixedMotionAssessmentId]) {
    assert(!visible.has(id), id)
  }
  if (course === 'GK') assert(!visible.has(quantumTaskId), view.viewId)
  if (course === 'GK' || course === 'LK') {
    const exams = [...collectDescendants(abiturRootIds[course], canonicalById)].filter(id => canonicalById.get(id)?.examData)
    assert.equal(exams.length, 8, view.viewId)
    // The historical tests below retain all eight proposals per course.
    // Independently derive today's offer from the Physics actions required
    // by each proposal. Earlier stages are available to both upper courses.
    const levelByGoal = new Map(coursePlans.blocks.flatMap(block => block.goalIds
      .filter(id => !block.plannedGoalIds?.includes(id)).map(id => [id, block.level] as const)))
    const papers = (coursePlans.papers ?? []).filter(paper => paper.course === course.toLowerCase())
      .flatMap(paper => paper.parts.flatMap(part => part.taskIds))
    const eligible = new Set<string>()
    for (const id of exams) {
      const levelsNeeded = new Set<string>()
      const pending = [id]
      const visited = new Set<string>()
      while (pending.length) {
        const goal = pending.pop()!
        if (visited.has(goal)) continue
        visited.add(goal)
        for (const ref of canonicalById.get(goal)!.requires) {
          const prerequisite = ref.split(':').at(-1)!
          if (!canonicalById.has(prerequisite) || Object.values(coursePlans.openingIds).includes(prerequisite)) continue
          const level = levelByGoal.get(prerequisite)
          assert(level, prerequisite)
          levelsNeeded.add(level)
          pending.push(prerequisite)
        }
      }
      assert(levelsNeeded.size, id)
      // A complete paper has taken the place of the older proposals of its course; they stay in the Länder.
      const admitted = !(papers.length && withdrawnNationalTasks.has(id))
        && [...levelsNeeded].every(level => levels[course.toLowerCase()].includes(level))
      assert.equal(visible.has(id), admitted, id)
      if (!admitted) continue
      eligible.add(id)
      assert.equal(places(id).includes('physics-extensions'), levelsNeeded.has('X'), id)
      assert.equal(places(id).includes('physics-q4'), !levelsNeeded.has('X'), id)
    }
    assert.equal(eligible.size, 0, view.viewId)
    assert.equal(papers.length, 4, view.viewId)
    for (const id of papers) assert(places(id).includes('physics-q4'), id)
    assert.deepEqual(new Set([...offered].filter(id => places(id).includes('physics-abitur'))), new Set([...eligible, ...papers]), view.viewId)
  }
}

for (const filename of readdirSync(viewDirectory).filter((name) => name.endsWith('.view.json')).sort()) {
  const raw = readFileSync(resolve(viewDirectory, filename), 'utf8')
  const national = filename.startsWith('de-de-gym-')
  if (national) checkNationalAssessmentProjection(JSON.parse(raw) as CompositionView)
  // Source collections, course exceptions and their complete counters
  // are obligations of the edition in which they were reviewed.
  const view = JSON.parse(national ? physicsViewAtPathA(root, raw) : raw) as CompositionView
  const previousCounts = counts()
  const recordDurationCounts = () => {
    const added = newHesseDurationViewIds.has(view.viewId) ? newDurationCounts
      : newLandSekIViewIds.has(view.viewId) ? newLandCounts : undefined
    if (!added) return
    for (const key of Object.keys(added) as Array<keyof typeof added>) {
      added[key] += counts()[key] - previousCounts[key]
    }
  }
  const { course, projected, byId, filters, children, visible, ancestorsById } = learnerProjection(view)
  if (quantumTaskLeftViewFiles.has(filename)) {
    assert.equal(course, 'GK', `${view.viewId}: the quantum task left Grundkurs views only`)
    assert(!visible.has(quantumTaskId), `${view.viewId}: the quantum task names the Leistungskurs only (#428)`)
    quantumTaskLeftViews.add(view.viewId)
  }
  const { targetGoalIds, prerequisiteOnlyGoalIds } = collectCompositionProjectionRoleGoalIds(view.rootNodes, canonicalById)
  const offersBellGoal = visible.has(bellGoalId) && targetGoalIds.has(bellGoalId)
  const bellProfiles = view.scope.jurisdiction
    ? bellCourseDecision.jurisdictions[view.scope.jurisdiction].courseProfiles : bellCourseDecision.nationalCourseProfiles
  const offersBellTask = offersBellGoal && !!course && bellProfiles.includes(course)
  assert.equal(visible.has(bellTaskId), offersBellTask, `${view.viewId}: course scope of the Bell assessment`)
  assert.equal(targetGoalIds.has(bellTaskId), offersBellTask, view.viewId)
  assert(!prerequisiteOnlyGoalIds.has(bellTaskId), view.viewId)
  if (offersBellTask) bellTaskViews.add(view.viewId)
  const offersMvQuantum = view.scope.jurisdiction === 'DE-MV' && course === 'LK'
  if (offersMvQuantum) mvQuantumViews.add(view.viewId)
  for (const id of [mvQuantumGoal, mvQuantumTask, mvQuantumDeck]) {
    assert.equal(visible.has(id), offersMvQuantum, `${view.viewId}: learner scope for ${id}`)
    const rawCollectionChild = id === mvQuantumTask && view.scope.jurisdiction === 'DE-HE' && view.scope.stage === 'SekII'
    assert.equal(targetGoalIds.has(id), offersMvQuantum || rawCollectionChild, `${view.viewId}: raw role for ${id}`)
    assert(!prerequisiteOnlyGoalIds.has(id), view.viewId)
  }
  const admitsHesseE1Assessments = hesseStageViewIds.has(view.viewId)
  const offersIndividualProtocol = childMaterial.unit.viewIds.includes(view.viewId)
  if (admitsHesseE1Assessments) {
    const handover = '627f0953-1c61-5215-922e-158b39b78428'
    const laws = '262f807a-30d0-503e-986f-856cbd048e8e'
    assert(visible.has(handover) && targetGoalIds.has(handover) && !prerequisiteOnlyGoalIds.has(handover), view.viewId)
    assert.deepEqual(byId.get(handover)?.requires, [laws])
    assert.deepEqual(byId.get(handover)?.examData?.coveredGoalIds, [laws])
    const path = ancestorsById.get(handover)!.map(id => byId.get(id)?.extendedData?.compositionNodeId)
    assert.equal(path.at(-1), 'physics-e-phase', view.viewId)
    assert(!path.includes('physics-e1-motion'), view.viewId)
  }
  assert.equal(visible.has(protocolOffer.assessmentGoalId), offersIndividualProtocol,
    `${view.viewId}: the individual assessment must be offered only in its eight bound Hessen views`)
  for (const [id, points] of hesseE1Assessments) {
    assert.equal(targetGoalIds.has(id), admitsHesseE1Assessments, `${view.viewId}: wrong E.1 assessment target role for ${id}`)
    assert(!prerequisiteOnlyGoalIds.has(id), `${view.viewId}: E.1 assessment is not prerequisite support`)
    assert.equal(visible.has(id), admitsHesseE1Assessments, `${view.viewId}: wrong E.1 assessment visibility for ${id}`)
    if (!admitsHesseE1Assessments) continue
    const projectedTask = byId.get(id)!
    const assessment = projectedTask.examData
    assert.equal(projectedTask.nodeKind, 'exam')
    assert.deepEqual(assessment, canonicalById.get(id)?.examData)
    const path = ancestorsById.get(id)!.map(parentId => byId.get(parentId)!)
    assert(path.some(parent => parent.extendedData?.compositionNodeId === 'physics-e1-motion'))
    assert.equal(path.filter(parent => /^Sekundarstufe (?:I|II)(?:\s|$)/u.test(parent.title)).length, 1)
    assert.equal(assessment?.reviewStatus, 'released')
    assert.equal(assessment?.scoring?.maxPoints, points.maxPoints)
    assert.equal(assessment?.scoring?.passingPoints, points.passingPoints)
    assert.deepEqual(assessment?.coveredGoalIds, [])
    practiceTaskPairs++
  }
  for (const [id, spec] of hesseChildAssessments) {
    assert.equal(targetGoalIds.has(id), admitsHesseE1Assessments, `${view.viewId}: wrong child assessment target role`)
    assert.equal(visible.has(id), admitsHesseE1Assessments, `${view.viewId}: wrong child assessment visibility`)
    assert(!prerequisiteOnlyGoalIds.has(id), `${view.viewId}: a child assessment is not prerequisite support`)
    if (!admitsHesseE1Assessments) continue
    assert(!targetGoalIds.has(spec.historical) && !prerequisiteOnlyGoalIds.has(spec.historical) && !visible.has(spec.historical),
      `${view.viewId}: historical and revised child assessments must not coexist`)
    const placement = ancestorsById.get(id)!.map(parentId => byId.get(parentId)!)
    assert(placement.some(parent => parent.extendedData?.compositionNodeId === 'physics-e1-motion'))
    assert(placement.some(parent => /^Sekundarstufe II(?:\s|$)/u.test(parent.title)))
    assert.deepEqual(byId.get(id)?.examData, canonicalById.get(id)?.examData)
  }
  for (const id of visible) if (byId.get(id)?.examData) {
    assertAssessmentPlacement(view.viewId, byId.get(id)!, byId, ancestorsById)
  }

  // Composition previews retain shared exercise collections across courses.
  // Check the assessment's exact target scope in the final learner tree,
  // including its course/jurisdiction filters and prerequisite-only overrides.
  assert.equal(
    visible.has(fermiAssessmentId),
    visible.has(fermiGoalId),
    `${view.viewId}: the Fermi assessment must follow exactly its competency's target scope`,
  )
  const offersDerivation = ['SekII', 'CrossStage'].includes(view.scope.stage ?? '')
    && (course === 'GK' || course === 'LK')
    && (view.scope.jurisdiction === 'DE-HE' || view.scope.jurisdiction === 'DE-SL'
      || (view.scope.jurisdiction === 'DE-SN' && course === 'LK'))
  assert.equal(visible.has(derivationGoalId), offersDerivation, `${view.viewId}: source scope for kinetic-energy derivation`)
  assert.equal(visible.has(derivationTaskId), offersDerivation, `${view.viewId}: K3 must follow its assessed derivation`)
  if (offersDerivation) {
    derivationTargetViews++
    assert.deepEqual(byId.get(derivationTaskId)?.examData, canonicalById.get(derivationTaskId)?.examData)
  }
  fermiScopeViewCount++
  assert(!visible.has('2b9e565f-d9b4-5e23-b5b7-b7977cecff06'),
    `${view.viewId}: the retired 18/30 exam must stay outside learning offers`)
  assert(!visible.has(historicalTwoMotionsGoal),
    `${view.viewId}: historical ZB must not become a current learning offer`)
  assert(!visible.has(retainedVerticalAssessmentId),
    `${view.viewId}: the retained mixed task must not become an active assessment target`)
  assert(!visible.has(retiredMixedMotionAssessmentId),
    `${view.viewId}: the retired mixed E.1 exam must stay outside learning offers`)
  astronomyTaskPairs += assertAstronomyTargetVisibility(view, visible)
  for (const taskId of astronomyAssessments.keys()) {
    if (!visible.has(taskId)) continue
    assert.deepEqual(byId.get(taskId)?.examData, canonicalById.get(taskId)?.examData,
      `${view.viewId}: astronomy tasks retain their complete canonical payload`)
  }

  if ((course !== 'GK' && course !== 'LK') || !['SekII', 'CrossStage'].includes(view.scope.stage ?? '')) {
    recordDurationCounts()
    continue
  }
  // Bavaria and Baden-Wuerttemberg author separate course structures; this
  // independent scope list must not silently skip a broken or removed reference.
  if (['DE-BY', 'DE-BW'].includes(view.scope.jurisdiction ?? '')) {
    recordDurationCounts()
    continue
  }
  const expectedRootIds = [...practiceRootIds, abiturRootIds[course]]
  const hesseCollection = (rootId: string): string | undefined => {
    if (!hesseStageViewIds.has(view.viewId) || ![practiceRootIds[2], practiceRootIds[3]].includes(rootId)) return undefined
    const nodeId = `he-physics-topic-${rootId}`
    const matches = projected.goals.filter(goal => goal.extendedData?.compositionNodeId === nodeId)
    assert.equal(matches.length, 1, `${view.viewId}: exactly one collection ${nodeId}`)
    return matches[0].id
  }
  if (hesseStageViewIds.has(view.viewId)) {
    for (const [unitId, taskIds] of Object.entries(hesseIntroductoryAssessmentPlaces)) {
      for (const id of taskIds) {
        const source = canonicalById.get(id)!
        assert(source.examData, `${id}: missing canonical assessment`)
        const applicable = goalMatchesFilters(source, filters)
        assert.equal(visible.has(id), applicable, `${view.viewId}: wrong assessment scope for ${source.title}`)
        assert(targetGoalIds.has(id) && !prerequisiteOnlyGoalIds.has(id), `${view.viewId}: changed role for ${source.title}`)
        if (!applicable) continue
        const ancestors = ancestorsById.get(id)!.map(parentId => byId.get(parentId)!)
        assert.equal(ancestors.at(-1)?.extendedData?.compositionNodeId, unitId,
          `${view.viewId}: ${source.title} must be directly under ${unitId}`)
        assert(ancestors.some(goal => goal.extendedData?.compositionNodeId === 'physics-e-phase'),
          `${view.viewId}: ${source.title} must remain in the introductory phase`)
        assert.deepEqual(byId.get(id)?.examData, source.examData,
          `${view.viewId}: ${source.title} must retain its complete canonical payload`)
        assert.equal(byId.get(id)?.nodeKind, 'exam', `${view.viewId}: ${source.title} lost its exam presentation`)
      }
    }
  }
  const preservedSekITasks = expectedSekITasks(view)
  viewCount++
  if (view.scope.jurisdiction) jurisdictions.add(view.scope.jurisdiction)
  for (const assessment of kinematicsAssessments) {
    const id = (admitsHesseE1Assessments && hesseChildVariantByHistorical.get(assessment.id)) || assessment.id
    const maxPoints = id === assessment.id ? assessment.maxPoints : 20
    assert(visible.has(id), `${view.viewId}: the reviewed vector-free kinematics task must remain reachable`)
    assert.equal(byId.get(id)?.examData?.reviewStatus, 'released')
    assert.equal(byId.get(id)?.examData?.scoring.maxPoints, maxPoints)
    assert.deepEqual(byId.get(id)?.examData, canonicalById.get(id)?.examData,
      `${view.viewId}: both language bodies and exact scoring must survive projection`)
    kinematicsTaskPairs++
  }

  for (const goalId of expectedPrerequisiteOnlyTasks(view)) {
    assert(prerequisiteOnlyGoalIds.has(goalId) && !targetGoalIds.has(goalId),
      `${view.viewId}: ${goalId} must retain its existing prerequisite-only role`)
    assert(!visible.has(goalId), `${view.viewId}: restoring exercises must not add prerequisite-only ${goalId} to the target tree`)
    assert(byId.has(goalId), `${view.viewId}: prerequisite-only ${goalId} remains available for prerequisite and mastery lookup`)
    preservedPrerequisiteOnlyPairs++
    if (goalMatchesFilters(canonicalById.get(goalId)!, filters)) filteredPrerequisiteOnlyPairs++
  }

  assert(!visible.has(abiturRootIds[course === 'GK' ? 'LK' : 'GK']),
    `${view.viewId}: the other course's Abitur collection must not appear as a second Abitur entry`)

  for (const preservedSekITask of preservedSekITasks) {
    assert(visible.has(preservedSekITask.goalId), `${view.viewId}: previously visible Sek-I assessment disappeared`)
    const ancestors = (ancestorsById.get(preservedSekITask.goalId) ?? []).map((id) => byId.get(id)!)
    assert(ancestors.some((goal) => /^Sekundarstufe I(?:\s|$)/u.test(goal.title)),
      `${view.viewId}: assessment must remain in Sek I after restoring the Q4 collection`)
    assert(!ancestors.some((goal) => /^Sekundarstufe II(?:\s|$)/u.test(goal.title)),
      `${view.viewId}: assessment must not move from Sek I to Sek II`)
    preservedSekITaskPairs++
  }

  for (const rootId of expectedRootIds) {
    const sourceRoot = canonicalById.get(rootId)!
    // The source collections define exact task obligations. Their old Hessian
    // E/Q folder names do not define other Länder's source-backed year units.
    const isAbitur = rootId === abiturRootIds[course]
    const abiturUnits = isAbitur ? projected.goals.filter(goal => visible.has(goal.id)
      && goal.extendedData?.compositionNodeId && goal.title === 'Abiturprüfung') : []
    if (isAbitur) assert.equal(abiturUnits.length, 1,
      `${view.viewId}: exactly one dedicated Abitur unit must remain visible`)
    const projectedRootId = isAbitur ? abiturUnits[0].id : hesseCollection(rootId)
    if (projectedRootId) {
      assert(visible.has(projectedRootId), `${view.viewId}: missing assessment collection ${sourceRoot.title}`)
      assert((ancestorsById.get(projectedRootId) ?? []).some(id => /^Sekundarstufe II(?:\s|$)/u.test(byId.get(id)!.title)),
        `${view.viewId}: ${sourceRoot.title} must remain in Sek II`)
      assert((children.get(projectedRootId)?.length ?? 0) > 0,
        `${view.viewId}: ${sourceRoot.title} became an empty placeholder`)
    }
    const collectionIds = projectedRootId ? collectDescendants(projectedRootId, byId, children) : undefined
    const expectedTasks = [...collectDescendants(rootId, canonicalById)]
      .map((id) => canonicalById.get(id)!)
      .filter((goal) => goal.examData && goalMatchesFilters(goal, filters) && !prerequisiteOnlyGoalIds.has(goal.id)
        && (goal.id !== derivationTaskId || offersDerivation)
        && (goal.id !== bellTaskId || offersBellTask)
        && (goal.id !== mvQuantumTask || offersMvQuantum)
        && (goal.id !== protocolOffer.assessmentGoalId || offersIndividualProtocol)
        && !(admitsHesseE1Assessments && hesseChildVariantByHistorical.has(goal.id))
        && (admitsHesseE1Assessments || !hesseChildAssessments.has(goal.id))
        && (!hesseUnitClosingTasks.has(goal.id) || (admitsHesseE1Assessments && releasedHesseUnitTasks.includes(goal.id))))
    assert(expectedTasks.length > 0, `${view.viewId}: ${sourceRoot.title} has no applicable source tasks`)

    for (const source of expectedTasks) {
      assert(visible.has(source.id), `${view.viewId}: missing task ${source.title} (${source.id})`)
      const ancestors = (ancestorsById.get(source.id) ?? []).map(id => byId.get(id)!)
      const establishedLowerTask = rootId === practiceRootIds[4]
        && preservedSekITasks.some(task => task.goalId === source.id)
      const astronomyPreparation = isBesideExistingAstronomyPreparation(view.rootNodes, source.id)
      if (collectionIds) assert(collectionIds.has(source.id) || astronomyPreparation || establishedLowerTask,
        `${view.viewId}: ${source.title} must remain in its collection or its established preparation section`)
      assert(ancestors.some(goal => goal.extendedData?.compositionNodeId
        && !/^Sekundarstufe (?:I|II)(?:\s|$)/u.test(goal.title) && goal.title !== 'Physik'),
        `${view.viewId}: ${source.title} needs an authored learning unit`)
      assert.equal(ancestors.filter(goal => /^Sekundarstufe (?:I|II)(?:\s|$)/u.test(goal.title)).length, 1,
        `${view.viewId}: ${source.title} needs exactly one stage placement; source timing is checked by the Land generator`)
      const projectedTask = byId.get(source.id)!
      assert(['', 'released'].includes(source.examData?.reviewStatus ?? ''),
        `${source.title}: assessment review status must permit the existing GoalCard presentation`)
      assert((source.examData?.taskContent.trim().length ?? 0) > 0, `${source.title}: missing task text`)
      assert((source.examData?.solutionContent.trim().length ?? 0) > 0, `${source.title}: missing solution text`)
      assert.deepEqual(projectedTask.examData, source.examData,
        `${view.viewId}: projection must preserve the complete task, solution and scoring for ${source.title}`)
      assert.equal(projectedTask.nodeKind, 'exam', `${view.viewId}: ${source.title} lost its exam presentation`)
    }

    if (rootId === abiturRootIds[course]) {
      assert.deepEqual([...collectionIds!].filter(id => byId.get(id)?.examData).sort(),
        expectedTasks.map(task => task.id).sort(), `${view.viewId}: the Abitur unit retains exactly both sample exams' proposals`)
      if (hesseStageViewIds.has(view.viewId)) assert.deepEqual([...(children.get(projectedRootId!) ?? [])].sort(),
        [...sourceRoot.contains].sort(), `${view.viewId}: the Hessian exam unit retains exactly the canonical sample exams`)
      assert.equal(expectedTasks.length, 8, `${view.viewId}: both Abitur sample exams must retain four proposals`)
      abiturTaskPairs += expectedTasks.length
    } else {
      practiceTaskPairs += expectedTasks.length
    }
  }
  recordDurationCounts()
}
console.log('Physics duration assessment counts:', JSON.stringify({ total: counts(), addedHesseDuration: newDurationCounts, addedLandSekI: newLandCounts }))
assert.deepEqual(nationalProfiles, new Set(['seki', 'gk', 'lk', 'sekii-gk', 'sekii-lk']))
const assertCount = (key: keyof typeof newDurationCounts, legacy: number, added: number, message: string): void => {
  assert.equal(counts()[key] - newDurationCounts[key] - newLandCounts[key], legacy, `${message} Preserve the exact existing-view floor.`)
  assert.equal(newDurationCounts[key], added, `${message} Check every additional HE duration obligation.`)
  assert.equal(counts()[key], legacy + added + newLandCounts[key], message)
}
assert.equal(newLandCounts.fermiScopeViewCount, 15, 'Check each additional source-backed Land Sek-I view.')
assertCount('viewCount', 60, 4, 'Cover every existing GK/LK and SekII/CrossStage assessment-collection view.')
assertCount('fermiScopeViewCount', 69, 6, 'Check exact Fermi assessment target visibility in every Physics composition view.')
assert.equal(jurisdictions.size, 14, 'Cover all jurisdictions using these Physics assessment collections.')
assertCount('kinematicsTaskPairs', 120, 8, 'Both reviewed kinematics assessments must appear in all shared GK/LK exercise views.')
assertCount('astronomyTaskPairs', 136, 8, 'Every existing ordinary astronomy demand needs its applicable task across all views.')
// The historical inventory has one withdrawn assessment in 30 original and two
// additional duration views. Keep all other practice-task obligations pinned.
const retiredHesseDurationPairs = [...precedingMultiphaseOffers].filter(id => newHesseDurationViewIds.has(id)).length
assert.equal(retiredHesseDurationPairs, 2)
const retiredOriginalPairs = precedingMultiphaseOffers.size - retiredHesseDurationPairs
assert.equal(retiredOriginalPairs, 30)
// The retired mixed E.1 exam was visible in 30 original and two additional duration views as well.
const retiredMixedMotionDurationPairs = [...precedingMixedMotionOffers].filter(id => newHesseDurationViewIds.has(id)).length
assert.equal(retiredMixedMotionDurationPairs, 2)
const retiredMixedMotionOriginalPairs = precedingMixedMotionOffers.size - retiredMixedMotionDurationPairs
assert.equal(retiredMixedMotionOriginalPairs, 30)
assert.equal(derivationTargetViews, 14, 'Eight Hessian, four Saarland and two Saxon LK views offer the derivation and K3.')
// The closing tasks of the Hessian units E.2 and E.3 (1 Dec 2026): twelve in each Grundkurs and thirteen in each
// Leistungskurs view (N14), so 50 in the four original and 50 in the four duration views.
const hesseUnitClosingTaskPairs = releasedHesseUnitTasks.length ? 2 * 12 + 2 * 13 : 0
// The quantum task of #428 left 30 original and two additional duration Grundkurs views.
assert.equal(quantumTaskLeftViews.size, 32)
const quantumTaskDurationPairs = [...quantumTaskLeftViews].filter(id => newHesseDurationViewIds.has(id)).length
assert.equal(quantumTaskDurationPairs, 2)
const quantumTaskOriginalPairs = quantumTaskLeftViews.size - quantumTaskDurationPairs
// KK3 (a) (9 December 2026): the own Leistungskurs task 28c24066 joins the collection "Übungen Q3" of the 30 original
// and the two additional duration Leistungskurs views.
const interferenceTaskOriginalPairs = 30
const interferenceTaskDurationPairs = 2
// Six of the 44 course memberships are in the separate Bavarian and Baden-Württemberg
// structures. Four are additional Hessian duration views.
assert.equal(bellTaskViews.size, 44)
assert.deepEqual([...mvQuantumViews].sort(), ['de-mv-gym-physics-lk', 'de-mv-gym-sekii-physics-lk'])
const bellOriginalCollectionPairs = 34
const bellDurationCollectionPairs = 4
assertCount('practiceTaskPairs',
  4278 - retiredOriginalPairs - retiredMixedMotionOriginalPairs - quantumTaskOriginalPairs + 10 + hesseUnitClosingTaskPairs
    + interferenceTaskOriginalPairs + bellOriginalCollectionPairs + mvQuantumViews.size,
  320 - retiredHesseDurationPairs - retiredMixedMotionDurationPairs - quantumTaskDurationPairs + 4 + hesseUnitClosingTaskPairs
    + interferenceTaskDurationPairs + bellDurationCollectionPairs,
  'Expose every current canonical collection obligation, including the new individual and nested assessments.')
assertCount('abiturTaskPairs', 480, 32, 'Every applicable view must expose both Abitur sample exams and all eight proposals.')
assertCount('preservedSekITaskPairs', 30, 0, 'Preserve the source-backed Sek-I task placements, including six SL/SN astronomy placements.')
assertCount('preservedPrerequisiteOnlyPairs', 161, 0, 'Preserve every existing Q4 prerequisite-only role affected by explicit task references.')
assertCount('filteredPrerequisiteOnlyPairs', 48, 0, 'Course and jurisdiction filters must not silently reintroduce these support tasks as targets.')
const missingAstronomyFixture = mkdtempSync(resolve(tmpdir(), 'physics-missing-astronomy-'))
try {
  const missingView = JSON.parse(readFileSync(resolve(viewDirectory, 'de-bb-gk.view.json'), 'utf8')) as CompositionView
  const missingTaskId = [...astronomyAssessments.keys()][0]
  const removeTask = (nodes: CompositionView['rootNodes']): void => {
    for (let index = nodes.length - 1; index >= 0; index--) {
      const node = nodes[index]
      if ('goalId' in node && node.goalId === missingTaskId) nodes.splice(index, 1)
      else if (node.kind === 'structure') removeTask(node.children)
    }
  }
  removeTask(missingView.rootNodes)
  const missingViewPath = resolve(missingAstronomyFixture, 'missing.json')
  writeFileSync(missingViewPath, JSON.stringify(missingView))
  const missingVisible = collectRenderedAtomicGoalIdsFromCompositionView(canonicalLandscape, missingViewPath, ['GK'])
  assert.throws(() => assertAstronomyTargetVisibility(missingView, missingVisible),
    /existing astronomy demand needs its released assessment/,
    'Removing a task must fail while its independently derived preparation demand remains.')
} finally {
  rmSync(missingAstronomyFixture, { recursive: true, force: true })
}
const routeProfile = routeProfiles.find((profile) => profile.profileId === 'canonical-physics-sek1')
assert(routeProfile, 'The actual Physics Sek-I route profile must remain configured.')
const routeStatus = evaluateRouteProfile(canonicalLandscape, routeProfile, buildApplicabilityCompilation(), currentCatalog)
const compositionRule = routeStatus.rules.find((rule) => rule.id === 'CQR-104')
assert(compositionRule, 'The actual endpoint-composition rule must run over the current Physics views.')
assert.equal(compositionRule.status, 'pass', JSON.stringify(compositionRule, null, 2))
console.log(`Physics CQR-104 passed: ${compositionRule.metrics?.relevantCompositionViews} views, ${compositionRule.metrics?.evaluatedProjectionScopes} actual route scopes.`)
console.log(`Physics assessment projection passed: ${viewCount} views, ${practiceTaskPairs} practice-task pairs, ${abiturTaskPairs} Abitur-task pairs, ${preservedSekITaskPairs} preserved Sek-I placements; complete texts, solutions and unique course-specific navigation preserved.`)
