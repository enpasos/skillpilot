// SPDX-License-Identifier: Apache-2.0
// Bind independent content/image decisions to the exact authored pilot.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fingerprintCurrentCurriculumDocument } from './currentCurriculumCatalog'
import { buildApplicabilityCompilation } from './applicabilityCompiler'
import { goalsBeforeEnglishImages } from './lib/goalsBeforeEnglishImages'
import { withEarlierImageTexts, type ImageTextsByGoalId } from './lib/physicsCoursePredecessor'

const root = new URL('../../', import.meta.url)
const read = (path: string) => JSON.parse(readFileSync(new URL(path, root), 'utf8'))
const bytes = (path: string) => readFileSync(new URL(path, root))
const hash = (value: unknown) => fingerprintCurrentCurriculumDocument(value).slice(7)
const imageHash = (path: string) => createHash('sha256').update(bytes(path)).digest('hex')
const landscape = goalsBeforeEnglishImages(read('curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json'))
// The reviews bind each goal with the texts its image had then. Only such image texts were completed since.
const earlierImageTexts: ImageTextsByGoalId =
  read('scripts/config/physics-course-assessment-replay-20261217.json').previousImageTextsByGoalId ?? {}
landscape.goals = landscape.goals.map((goal: { id: string }) =>
  earlierImageTexts[goal.id] ? withEarlierImageTexts(goal, earlierImageTexts[goal.id]) : goal)
const materialReviewDirectory = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-materials-2026-11-24'
function currentMaterialReview(file: string) {
  const record = read(`${materialReviewDirectory}/${file}.actual.json`)
  assert.equal(record.decision, 'accepted')
  assert.deepEqual(record.requiredCorrections, [])
  assert.equal(imageHash(record.supersedes.path), record.supersedes.sha256, 'The superseded review must retain its exact bytes')
  assert.equal(imageHash(record.independentReview.path), record.independentReview.sha256, 'The independent review must match its receipt')
  return record
}
const review = currentMaterialReview('mp-retirement-policy-20261124-v1/no_successor/guided-entry')
const regularStudyReview = currentMaterialReview('mp-retirement-policy-20261124-v1/no_successor/regular-study')
// The content reviews retain their exact former unit+intro input. The only
// successor is the independently approved voluntary assessment identity in
// sectionAssessmentPolicy; the introduction itself has no content successor.
const voluntaryScopePath = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-planning-release-2026-11-24/zb-successor-voluntary-scope-20261124/scope-successor.actual.json'
assert.equal(imageHash(voluntaryScopePath), '48f67d6a51d9b7d561b63d0864adcc1f81dd1490475d866dd937fd0e02294008')
const voluntaryScope = read(voluntaryScopePath)
for (const binding of [voluntaryScope.identityActivation, voluntaryScope.materialBefore, voluntaryScope.materialAfter]) {
  assert.equal(imageHash(binding.path), binding.sha256, 'The additive voluntary identity scope keeps exact before/after evidence')
}
const parentBefore = read(voluntaryScope.materialBefore.path)
const parentAfter = read(voluntaryScope.materialAfter.path)
assert.equal(voluntaryScope.allowedDelta.path, '/unit/sectionAssessmentPolicy/voluntaryAssessmentGoalIds/0')
assert.equal(voluntaryScope.allowedDelta.before, '6ea3fb3c-abdc-568f-ab13-97c36dc274e4')
assert.equal(voluntaryScope.allowedDelta.after, 'bcc56921-7107-5f5f-b721-3d5e0d7e1cd9')
const expectedParentAfter = structuredClone(parentBefore)
assert.equal(expectedParentAfter.unit.sectionAssessmentPolicy.voluntaryAssessmentGoalIds[0], voluntaryScope.allowedDelta.before)
expectedParentAfter.unit.sectionAssessmentPolicy.voluntaryAssessmentGoalIds[0] = voluntaryScope.allowedDelta.after
assert.deepEqual(parentAfter, expectedParentAfter, 'The whole material changes in exactly one reviewed voluntary identity field')
assert.deepEqual(parentAfter.intro, parentBefore.intro, 'Both language introductions retain their exact reviewed content')
// 25 Nov 2026: one further reviewed one-field successor. The mixed exam "Bewegungsanalyse und freier
// Fall" is retired for all Länder, so the parent material no longer names it as closing exam. The
// introduction never referred to that exam; its texts and images are the reviewed bytes.
const mixedRetirement = read('curricula/DE/Gymnasium/quality/assessment-review/physik/e1-mixed-exam-retirement-20261125-v1/retirement.actual.json')
for (const binding of [mixedRetirement.material.before, mixedRetirement.material.after]) {
  assert.equal(imageHash(binding.path), binding.sha256, 'The closing-exam removal keeps exact before/after evidence')
}
assert.equal(mixedRetirement.material.before.sha256, voluntaryScope.materialAfter.sha256,
  'The removal starts from the bytes the voluntary-identity successor ended with')
assert.deepEqual(mixedRetirement.material.supersedes, { path: voluntaryScopePath, sha256: imageHash(voluntaryScopePath) })
assert.deepEqual(mixedRetirement.material.allowedDelta,
  { path: '/unit/assessmentGoalId', before: 'a9562b05-c54d-5635-9244-3f7dd24a8642', after: null, operation: 'remove' })
const parentCurrent = read(mixedRetirement.material.after.path)
const expectedParentCurrent = structuredClone(parentAfter)
assert.equal(expectedParentCurrent.unit.assessmentGoalId, mixedRetirement.material.allowedDelta.before)
delete expectedParentCurrent.unit.assessmentGoalId
assert.deepEqual(parentCurrent, expectedParentCurrent, 'The whole material changes in exactly one removed field')
assert.deepEqual(parentCurrent.intro, parentBefore.intro, 'Both language introductions retain their exact reviewed content')
assert.equal(mixedRetirement.material.currentPath, voluntaryScope.currentMaterialPath)
// The required practical now includes the canonical warm-up. Keep the exact
// independently reviewed experiment, both local duties and the entire unit contract.
const cartId = '971beafa-6ba5-4c82-ac8b-7ebf66eec3dd'
const sharedCart = read('curricula/DE/Gymnasium/materials/physics/motion-cart.json')
  .exercises.find((e: Exercise) => e.goalId === cartId)
const priorCart = parentCurrent.exercises.find((e: Exercise) => e.goalId === cartId)
assert.equal(priorCart.requiredForRegularLearning, true)
assert.equal(sharedCart.requiredForRegularLearning, undefined)
for (const lang of ['de', 'en']) {
  const prior = priorCart[lang], shared = sharedCart[lang]
  assert(shared.prompt.endsWith('\n\n' + prior.prompt))
  assert(shared.solution.endsWith('\n\n' + prior.solution))
  assert.deepEqual(shared.evidenceCriteria.slice(0, -1), prior.evidenceCriteria)
  assert.deepEqual({ ...shared, prompt: prior.prompt, solution: prior.solution,
    evidenceCriteria: prior.evidenceCriteria }, prior)
}
const withWarmUp = structuredClone(parentCurrent)
const requiredCart = withWarmUp.exercises.find((e: Exercise) => e.goalId === cartId)
Object.assign(requiredCart, { de: sharedCart.de, en: sharedCart.en })
assert.deepEqual(read(voluntaryScope.currentMaterialPath), withWarmUp)
assert.equal(imageHash(voluntaryScope.currentMaterialPath), '5b5e2396a5d3ad7dfb1414b5bf81556e9c63c13dd88646ab5279b54fa929ce29')
assert.equal(hash({ unit: parentBefore.unit, intro: parentBefore.intro }), '975f8ca9da549e21c7ee19d1b6ceffd8a332de3356a5abcaf3101b4e82f5d22a')
assert.equal(hash({ unit: parentAfter.unit, intro: parentAfter.intro }), '060c8ba5bae89686f2436e01e6b9b56dd06e37d894f35f17ca570ee48b182d99')
const practicalReview = currentMaterialReview('individual-experiments')
assert.deepEqual(practicalReview.scope.exercises, regularStudyReview.scope.exercises)
assert.equal(practicalReview.scope.mode, 'requiredForRegularLearning')
const expected = new Map([
  ['physics-e1-motion', 'a4d4efe1-7d30-526b-ac9c-806113da4363'],
  ['physics-e1-accelerated-and-free-fall', 'b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e'],
])
type ViewNode = { id?: string; goalId?: string; children?: ViewNode[] }
type Exercise = { goalId: string; requiredForRegularLearning?: boolean }
type ReviewedExercise = { goalId: string; exerciseSha256: string; goalSha256: string }
type ReviewedOpening = { goalId: string; materialSha256: string }
const fallId = '09029573-864f-40ca-bf8a-cee7bf6dcb73'
const protocolId = 'e0004439-ed34-5caf-858a-6107918224eb'
const protocolReview = read('curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-measurement-entry-2026-11-23/review-v2.json')
assert.deepEqual(protocolReview.requiredCorrections, [])
const modelReview = currentMaterialReview('modellbruecke')
assert.equal(modelReview.decision, 'accepted')
const modelExercise = read(modelReview.materialPath).exercises.find((exercise: Exercise) => exercise.goalId === modelReview.goalId)
assert(modelExercise)
const modelSuccessorPath = 'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261216-acceleration-v1/assessment/model-bridge.actual.json'
assert.equal(imageHash(modelSuccessorPath), 'd33ef96a221f3db706dc3015a73814b31b9c6f4322b6922bfe550fbff4234feb')
const modelSuccessor = read(modelSuccessorPath)
assert.equal(modelSuccessor.goalId, modelReview.goalId)
assert.equal(modelSuccessor.decision, 'accepted')
assert.deepEqual(modelSuccessor.requiredCorrections, [])
assert.equal(modelSuccessor.supersedes.path, `${materialReviewDirectory}/modellbruecke.actual.json`)
assert.equal(imageHash(modelSuccessor.supersedes.path), modelSuccessor.supersedes.sha256)
assert.equal(imageHash(modelSuccessor.previousMaterial.path), modelSuccessor.previousMaterial.sha256)
const priorModelMaterial = read(modelSuccessor.previousMaterial.path)
const modelIndex = priorModelMaterial.exercises.findIndex((entry: Exercise) => entry.goalId === modelReview.goalId)
assert.ok(modelIndex >= 0)
assert.equal(hash(priorModelMaterial.exercises[modelIndex]), modelReview.exerciseSha256)
assert.equal(hash(modelExercise), modelSuccessor.exerciseSha256)
priorModelMaterial.exercises[modelIndex] = modelExercise
assert.deepEqual(read(modelReview.materialPath), priorModelMaterial,
  'Only the model exercise changes. The independent measurement with a held-out control stays intact.')
assert.equal(modelSuccessor.controlGoalId, fallId)
const modelGoal = landscape.goals.find((goal: { id: string }) => goal.id === modelReview.goalId)
assert.equal(hash(modelGoal), modelSuccessor.goalSha256)
assert.deepEqual(Object.keys(modelSuccessor.previousGoalFields).sort(), ['description', 'descriptionEn', 'requires'])
assert.equal(hash({ ...modelGoal, ...modelSuccessor.previousGoalFields }), modelReview.goalSha256)
const protocol = protocolReview.scope.exercises[0]
assert.equal(protocol.goalId, protocolId)
assert.equal(imageHash(protocol.imagePath), protocol.imageSha256)
const individualReviewBase = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-measurement-entry-2026-11-23/individual-assessment-review'
const previousReviewPath = `${individualReviewBase}-v2.json`
const previousReviewSha256 = 'c130f7de83e64957fa1f7014370161b2d688e2d0469406362befcdf434e5f7cd'
assert.equal(imageHash(previousReviewPath), previousReviewSha256)
assert.equal(imageHash(`${individualReviewBase}-v2.md`), '48516b30ae8d8a101122dcf89a23c3290bf2b54b39cace4c00c17e3f9b02dae5')
const previousReview = read(previousReviewPath)
const individualReview = read(`${individualReviewBase}-v3.json`)
assert.deepEqual(individualReview.supersedes, { path: previousReviewPath, sha256: previousReviewSha256 })
for (const field of ['goalId', 'targetGoalId', 'targetGoalSha256', 'taskPath', 'taskSha256']) {
  assert.equal(individualReview[field], previousReview[field], `The successor must preserve ${field}`)
}
const passMarkReviewPath = `curricula/DE/Gymnasium/quality/assessment-review/physik/e1-achievable-pass-marks-20261124-v1/${previousReview.goalId}/accepted.actual.json`
assert.deepEqual(individualReview.reviewBasis, { path: passMarkReviewPath, sha256: imageHash(passMarkReviewPath) })
const passMarkReview = read(passMarkReviewPath)
assert.equal(passMarkReview.goalId, individualReview.goalId)
assert.equal(passMarkReview.originalGoalSha256, previousReview.goalSha256)
assert.equal(passMarkReview.currentGoalSha256, individualReview.goalSha256)
assert.equal(individualReview.decision, 'accepted')
assert.deepEqual(individualReview.requiredCorrections, [])
const individualExam = landscape.goals.find((entry: { id: string }) => entry.id === individualReview.goalId)
assert(individualExam, 'The individually reviewed assessment exists')
assert.equal(hash(individualExam), individualReview.goalSha256)
const { maxPoints, passingPoints, steps } = individualExam.examData.scoring
assert.deepEqual(individualReview.rubric, {
  available: maxPoints,
  required: passingPoints,
  criterionPoints: steps.map((step: { points: number }) => step.points),
})
assert.equal(individualReview.targetGoalSha256, protocol.goalSha256)
assert.equal(individualReview.targetGoalId, protocolId)
assert.equal(individualExam.examData.sourceArtifactPath, individualReview.taskPath)
assert.equal(imageHash(individualReview.taskPath), individualReview.taskSha256)
assert.deepEqual(individualExam.examData.coveredGoalIds, [protocolId])
assert.deepEqual(individualExam.requires, [protocolId])
// 1 Dec 2026: one reviewed one-field successor per required study goal whose image was replaced after the
// independent image review. The goal is accepted only if putting the former image link back gives exactly the
// reviewed bytes, so its text, prerequisites and learning obligation are unchanged.
type ImageSuccessor = { goalId: string; goalSha256Before: string; goalSha256After: string
  supersedes: { path: string; sha256: string }
  imageReview: { qaLedger: string; imageUrl: string; publicAssetPath: string; assetSha256: string }
  allowedDelta: { path: string; before: unknown; after: unknown } }
const imageSuccessorPaths = [
  'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-materials-2026-11-24/image-successor-20261201-v1/regular-study-goal-971beafa.actual.json',
  'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-materials-2026-11-24/image-successor-20261224-v1/regular-study-goal-09029573.actual.json',
  'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-materials-2026-11-24/image-successor-20261224-v1/regular-study-goal-e0004439.actual.json',
]
const imageSuccessors = new Map(imageSuccessorPaths.map((path) => {
  const successor = read(path) as ImageSuccessor
  assert.equal(imageHash(successor.supersedes.path), successor.supersedes.sha256, 'The superseded review keeps its exact bytes')
  // The image is bound by the QA ledger record of its goal and the bytes of the file (both in every checkout).
  const qaRecord = read(successor.imageReview.qaLedger).records
    .find((record: { goalId: string }) => record.goalId === successor.goalId)
  assert.equal(qaRecord?.imageUrl, successor.imageReview.imageUrl, 'The QA ledger names the replaced image')
  assert.equal(qaRecord?.assetSha256, successor.imageReview.assetSha256, 'The QA ledger binds the replaced bytes')
  assert.equal(`sha256:${imageHash(successor.imageReview.publicAssetPath)}`, successor.imageReview.assetSha256)
  assert.equal(successor.imageReview.imageUrl, (successor.allowedDelta.after as { url?: string }).url)
  assert.equal(successor.allowedDelta.path, '/resourceLinks/0')
  return [successor.goalId, successor]
}))
function reviewedStudyGoalSha256(goalId: string): string {
  const goal = landscape.goals.find((entry: { id: string }) => entry.id === goalId)
  const current = hash(goal)
  const successor = imageSuccessors.get(goalId)
  if (!successor) return current
  assert.equal(current, successor.goalSha256After, 'The study goal changed beyond its reviewed image successor')
  assert.deepEqual(goal.resourceLinks[0], successor.allowedDelta.after, 'The current image link is the reviewed replacement')
  assert.equal((goal.resourceLinks[0] as { type?: string; role?: string }).type, 'goal-visualization')
  const before = structuredClone(goal)
  before.resourceLinks[0] = successor.allowedDelta.before
  assert.equal(hash(before), successor.goalSha256Before, 'The goal changes in exactly its primary image link')
  return successor.goalSha256Before
}
const exercises: ReviewedExercise[] = regularStudyReview.scope.exercises
const openings: ReviewedOpening[] = regularStudyReview.scope.openings
assert.deepEqual(regularStudyReview.requiredCorrections, [])
assert.deepEqual(exercises.map(row => row.goalId).sort(), [fallId, cartId])
assert.deepEqual(openings.map(row => row.goalId).sort(), [...expected.values()].sort())
const descendants = (nodes: ViewNode[]): ViewNode[] => nodes.flatMap(node => [node, ...descendants(node.children ?? [])])
assert.equal(review.scope.openings.length, 2)
assert.deepEqual(review.requiredCorrections, [])
for (const opening of review.scope.openings) {
  const material = read(opening.materialPath)
  const goal = landscape.goals.find((entry: { id: string }) => entry.id === opening.goalId)
  assert.equal(material.schemaVersion, material.unit.compositionNodeId === 'physics-e1-motion' ? 4 : 3)
  if (material.unit.compositionNodeId === 'physics-e1-accelerated-and-free-fall') {
    assert.deepEqual(material.individualAssessmentOffers, [{ targetGoalId: protocolId, assessmentGoalId: individualExam.id }],
      'The individually reviewed exam must be explicitly offered on the regular exercise')
  }
  assert.equal(expected.get(material.unit.compositionNodeId), opening.goalId)
  assert.equal(material.unit.orientationGoalId, opening.goalId)
  assert.equal(hash(goal), opening.goalSha256, 'Orientation changed since its independent content review')
  const historicalMaterial = opening.materialPath === voluntaryScope.currentMaterialPath ? parentBefore : material
  if (opening.materialPath === voluntaryScope.currentMaterialPath) {
    assert.deepEqual(material, withWarmUp, 'Only the common exercise changes after the two one-field successors')
  }
  assert.equal(hash({ unit: historicalMaterial.unit, intro: historicalMaterial.intro }), opening.materialSha256,
    'The immutable introduction review remains bound to its actual input, including its former voluntary identity')
  assert.equal(opening.materialSha256,
    openings.find(row => row.goalId === opening.goalId)?.materialSha256,
    'Unit introduction changed since its independent bilingual review')
  assert.equal(imageHash(opening.imagePath), opening.imageSha256, 'Image changed since its actual visual review')
  assert.equal(goal.type, 'atomic')
  assert.equal(goal.semanticKind, 'orientation')
  assert.deepEqual(goal.contains, [])
  assert.deepEqual(goal.requires, [])
  assert.equal(goal.examData, undefined, 'Orientation never certifies subject knowledge')
  const required = material.exercises.filter((exercise: Exercise) => exercise.requiredForRegularLearning)
  const expectedIds = material.unit.compositionNodeId === 'physics-e1-motion' ? [fallId, cartId] : [fallId, protocolId]
  assert.deepEqual(required.map((exercise: Exercise) => exercise.goalId).sort(), expectedIds)
  for (const exercise of required as Exercise[]) {
    const approved = exercise.goalId === protocolId ? protocol : exercises.find(row => row.goalId === exercise.goalId)
    assert(approved)
    if (exercise.goalId === cartId) assert.deepEqual(exercise, requiredCart)
    assert.equal(hash(exercise.goalId === cartId ? priorCart : exercise), approved.exerciseSha256,
      'The regular study task must retain its independently reviewed bilingual content and learning obligation')
    assert.equal(reviewedStudyGoalSha256(exercise.goalId), approved.goalSha256)
  }
  assert(landscape.goalPlacements.some((entry: { goalId: string }) => entry.goalId === goal.id))
  for (const language of ['de', 'en']) {
    const intro = material.intro[language]
    assert.equal(intro.imageUrl, '/' + opening.imagePath.replace(/^app\/public\//u, ''))
    assert.equal(goal.resourceLinks[0].url, intro.imageUrl)
    const source = `curricula/DE/Gymnasium/visualizations/physik/${goal.id}/${goal.id}.png`
    assert.equal(imageHash(source), opening.imageSha256, 'Source and public scene must retain exact bytes')
    assert(intro.question && intro.promise && intro.scene && intro.imageAlt && intro.topics.length)
  }
  assert(landscape.goals.every((entry: { requires?: string[]; examData?: { coveredGoalIds?: string[] } }) =>
    !entry.requires?.includes(goal.id) && !entry.examData?.coveredGoalIds?.includes(goal.id)),
  'New orientation must not widen historical prerequisites or assessment recognition')
  for (const course of ['gk', 'lk']) for (const suffix of ['', '-g8', '-g9', '-sekii']) {
    const name = suffix === '-sekii' ? `de-he-sekii-${course}` : `de-he-${course}${suffix}`
    const view = read(`curricula/DE/Gymnasium/composition-views/physik/${name}.view.json`)
    const nodes = descendants(view.rootNodes)
    const unit = nodes.find(node => node.id === material.unit.compositionNodeId)
    assert(unit, `${view.viewId}: pilot unit is present`)
    const phaseExams = nodes.find(node => node.id === 'physics-he-ephase-cross-topic-assessments')
    assert(phaseExams?.children?.some(node => node.goalId === individualExam.id),
      'The individual evidence task is available in the separate E-phase assessment group')
    assert(!descendants(unit.children ?? []).some(node => node.goalId === individualExam.id),
      'The individual evidence task must not be a fifth assessment inside the E.1 unit')
    assert.equal(unit.children?.[0].goalId, goal.id, `${view.viewId}: own orientation appears first`)
    assert.equal(nodes.filter(node => node.goalId === goal.id).length, 1, `${view.viewId}: no duplicate orientation`)
  }
}
assert.equal(new Set(review.scope.openings.map((entry: { goalId: string }) => entry.goalId)).size, 2)
const pilotIds = new Set(expected.values())
const compilation = buildApplicabilityCompilation()
const pilotApplicability = compilation.reports.flatMap(report => report.goals)
  .filter(goal => pilotIds.has(goal.goalId))
assert.equal(pilotApplicability.length, 2)
for (const goal of pilotApplicability) assert.deepEqual(goal.compiledApplicability, { jurisdiction: ['DE-HE'] },
  'A Hessen-only orientation must not inherit sixteen Länder mappings from its content cluster')
const pilotFindings = compilation.reports.flatMap(report => report.findings)
  .filter(finding => pilotIds.has(finding.goalId ?? ''))
assert(pilotFindings.every(finding => finding.code === 'APV-201' && finding.severity === 'warning'
  && finding.dimension === 'jurisdiction' && finding.message === 'Goal uses applicability override for DE-HE.'),
'Only the independently reviewed explicit Hessen overrides are allowed; mismatches and source claims remain failures')
assert.equal(new Set(pilotFindings.map(finding => finding.goalId)).size, 2)
const accepted = read('docs/qa-ci/applicability-accepted-warnings.json').acceptedWarnings
for (const opening of review.scope.openings) {
  const bindings = accepted.filter((entry: { code: string; goalId: string; landscapeId: string }) =>
    entry.code === 'APV-201' && entry.goalId === opening.goalId && entry.landscapeId === landscape.landscapeId)
  assert.equal(bindings.length, 1, 'The explicit pilot scope needs one independent warning review')
  assert.equal(bindings[0].evidence?.canonicalGoalInputSha256, opening.goalSha256)
  assert.equal(bindings[0].evidence?.reviewPath,
    'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-guided-entry-2026-11-22/fachreview.md')
  assert.equal(bindings[0].evidence.reviewFileSha256, imageHash(bindings[0].evidence.reviewPath))
  assert.equal(bindings[0].evidence.exactWarningKey,
    `APV-201|${landscape.landscapeId}|${opening.goalId}|jurisdiction|`)
  assert.deepEqual(bindings[0].evidence.authoredJurisdictions, ['DE-HE'])
  assert.deepEqual(bindings[0].evidence.compiledJurisdictions, ['DE-HE'])
}
console.log('Hessen Physics guided-entry materials PASS: two real orientations, eight views, exact independent bilingual/image bindings, retained assessment claims.')
