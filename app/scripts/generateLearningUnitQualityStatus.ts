// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import type { CompositionView } from '../src/utils/authoring/compositionViewAuthoring'
import type { CourseQualityProfile } from '../src/utils/curriculumQualityStatus'
import { compareLearnerCompositionScopeMatches, scoreLearnerCompositionScope } from '../src/utils/learnerCompositionScopeMatching'
import { atomicGoalKind } from '../src/utils/taskUnitPlacement'
import { fingerprintCurrentCurriculumDocument as digest, loadCurrentCurriculumCatalog } from './currentCurriculumCatalog'
import { UnitGraph, type UnitGraphLandscape } from './lib/learningUnitContracts'
import { courseUnitAwardInputs } from './lib/courseUnitAwardEvidence'
import { evaluateOfferingCoverage, evaluateUnitMaturity, type ExpectedOffering, type ExpectedUnit } from './lib/learningUnitMaturity'
import { schoolProjectionBinding } from './lib/schoolUnitReviewBinding'
import { liveVerificationInputs } from './lib/verificationInputSnapshot'
import { projectSourceViewUnits } from './lib/viewLearningUnits'
import { reportUnderstanding } from './reportLinearAlgebraUnderstanding'
import { buildM8PilotInventory, inventorySchoolUnits, readSchoolMaterialSources } from './reportM8PilotInventory'
import { listRepositorySchoolOfferings } from './reportMathPhysicsNativeInventory'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const output = join(root, 'docs/qa-ci/status/learning-unit-quality-status.json')
const courseDirectory = 'curricula/US/MIT_OCW/18.06-aligned'
const catalogPath = courseDirectory + '/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json'
const rulesVersion = 'learning-unit-quality-v1'
const read = (file: string) => JSON.parse(readFileSync(join(root, file), 'utf8'))

const object = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

export function hasVerifiedCourseBaseline(course: SkillLandscape, profile: unknown, measuredMaterial: readonly string[]): boolean {
  if (course.learningUnitCoverage !== 'complete' || !object(profile) || profile.schemaVersion !== 1
      || profile.profileId !== 'unit-course-v1' || profile.scope !== 'full'
      || typeof profile.contentSha256 !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(profile.contentSha256)
      || measuredMaterial.length !== 2 || !measuredMaterial.every(sha => sha === profile.contentSha256)
      || !Array.isArray(profile.levels) || profile.levels.length !== 8) return false
  return profile.levels.every((level, index) => object(level) && level.level === 'M' + (index + 1)
    && level.status === (index === 7 ? 'planned' : 'verified') && Array.isArray(level.evidence)
    && (index === 7 || level.evidence.length > 0) && level.evidence.every(link =>
      typeof link === 'string' && /^https:\/\/[^\s]+$/.test(link)))
}

function declaration(unitId: string, parentUnitId: string | null | undefined, childUnitIds: string[],
  ownGoalIds: string[], goals: ReadonlyMap<string, LearningGoal>): ExpectedUnit {
  const members = ownGoalIds.map(id => {
    const goal = goals.get(id)
    assert(goal, 'Unknown unit member ' + id)
    return goal
  })
  return { unitId, parentUnitId: parentUnitId ?? null, childUnitIds, ownGoalIds,
    understandingGoalIds: members.filter(g => g.semanticKind === 'curricularAtomic').map(g => g.id),
    structuralGroup: childUnitIds.length > 0 && members.every(g => !g.examData && ['orientation', 'memory'].includes(g.semanticKind ?? '')),
    assessmentIds: members.filter(g => atomicGoalKind(g) === 'assessment').map(g => g.id) }
}

export function expectedCourse(course: SkillLandscape): ExpectedOffering {
  const goals = new Map(course.goals.map(g => [g.id, g]))
  const units = course.goals.filter(g => g.learningUnit)
  const scope = { offeringId: course.landscapeId, landscapeId: course.landscapeId, units: units.map(g => {
    const parent = units.filter(p => p.contains.includes(g.id))
    assert(parent.length <= 1, 'Multiple parents of ' + g.id)
    return declaration(g.id, parent[0]?.id, g.contains.filter(id => goals.get(id)?.learningUnit),
      g.contains.filter(id => goals.get(id)?.type === 'atomic'), goals)
  }) }
  return { ...scope, projectionSha256: digest(scope) }
}

export function projectSchoolOffering(subject: SkillLandscape, view: CompositionView,
  offering: { key: string; scope: Record<string, string> }, graph: UnitGraph, goals: ReadonlyMap<string, LearningGoal>, materials = readSchoolMaterialSources()) {
  const scope = projectSourceViewUnits(subject, view, { graph, courseProfile: offering.scope.courseProfile })
  const inventory = inventorySchoolUnits(scope, goals)
  const projectionSha256 = schoolProjectionBinding(offering.scope, view, scope, inventory, materials)
  const expected: ExpectedOffering = { offeringId: offering.key, landscapeId: subject.landscapeId, projectionSha256,
    units: scope.units.map(u => declaration(u.id, u.parentUnitId, u.childUnitIds, u.ownGoalIds, goals)) }
  return { expected, viewId: view.viewId, outsideUnitGoalIds: scope.goalIdsOutsideUnits, projectionSha256 }
}

/** Real school routes are independent of the standalone course and of the sampled Hessian audit. */
function schoolScope(physicsId: string) {
  const schools = loadCurrentCurriculumCatalog(liveVerificationInputs).entries.map(x => x.landscape) as unknown as SkillLandscape[]
  const subject = schools.find(s => s.landscapeId === physicsId)
  assert(subject, 'Missing current physics catalog')
  const goals = new Map(schools.flatMap(s => s.goals).map(g => [g.id, g]))
  const graph = new UnitGraph(schools as unknown as UnitGraphLandscape[])
  const directory = 'curricula/DE/Gymnasium/composition-views/physik'
  const views: CompositionView[] = readdirSync(join(root, directory)).filter(n => n.endsWith('.view.json')).map(n => read(directory + '/' + n))
  const materials = readSchoolMaterialSources()
  return listRepositorySchoolOfferings([subject]).map(offering => {
    const ranked = views.flatMap(view => {
      const match = scoreLearnerCompositionScope(view.scope ?? {}, offering.scope)
      return match && view.landscapeId === physicsId ? [{ view, match }] : []
    }).sort((a, b) => compareLearnerCompositionScopeMatches(a.match, b.match))
    assert(ranked.length && (ranked.length === 1 ||
      compareLearnerCompositionScopeMatches(ranked[0].match, ranked[1].match) !== 0), 'Unresolved school offering ' + offering.key)
    const view = ranked[0].view
    return projectSchoolOffering(subject, view, offering, graph, goals, materials)
  })
}

export async function generateLearningUnitQualityStatus() {
  const pilot = buildM8PilotInventory()
  const algebra = pilot.offerings.find(o => o.mode === 'standaloneCatalog')
  const physics = pilot.offerings.find(o => o.mode === 'repositorySchoolOffering')
  assert(algebra && 'didacticCaseCount' in algebra && physics && 'subjectMaturity' in physics)
  const course: SkillLandscape & { courseQualityProfile: Pick<CourseQualityProfile, 'profileId' | 'scope' | 'levels'>
    & { schemaVersion: number; contentSha256: string } } = read(catalogPath)
  const profile = course.courseQualityProfile
  assert(profile, 'A published course baseline is required')
  const expected = expectedCourse(course)
  const understanding = await reportUnderstanding()
  assert.equal(understanding.landscapeId, expected.landscapeId)
  const walks = ['manual', 'autopilot'].map(mode => {
    const trace = read(courseDirectory + '/reviews/units/' + mode + '.json')
    return { mode, material: trace.courseContentSha256, verifiedCards: new Set<string>(trace.verifiedCards).size }
  })
  const baseline = { currentM7: hasVerifiedCourseBaseline(course, profile, walks.map(walk => walk.material)),
    expectedGoalIds: course.goals.filter(g => g.semanticKind === 'curricularAtomic').map(g => g.id),
    verifiedGoalIds: understanding.complete }
  const byId = new Map(course.goals.map(g => [g.id, g]))
  const audited = { ...algebra, projectionSha256: digest({ offeringId: algebra.offeringId, landscapeId: algebra.landscapeId,
    units: algebra.units.map(u => declaration(u.unitId, u.parentUnitId, u.childUnitIds, u.ownGoalIds, byId)) }) }
  const decision = evaluateUnitMaturity(expected.landscapeId, baseline, [expected], [audited])
  // The school M7 baseline remains the centrally published assessment of the subject. Only one
  // offering has been audited here and a course award cannot become a subject award.
  const scopes = schoolScope(physics.landscapeId)
  const checkedSchool = evaluateOfferingCoverage(physics.landscapeId,
    scopes.map(s => s.expected), [physics])
  const openSchoolUnits = new Map(checkedSchool.openUnits.map(u => [u.offeringId, u.unitIds]))
  const inputs = courseUnitAwardInputs(root, courseDirectory)
  for (const path of ['app/scripts/generateLearningUnitQualityStatus.ts', 'app/scripts/lib/courseUnitAwardEvidence.ts',
    'app/scripts/lib/learningUnitMaturity.ts', 'app/scripts/lib/schoolUnitReviewBinding.ts']) {
    inputs[path] = 'sha256:' + createHash('sha256').update(readFileSync(join(root, path))).digest('hex')
  }
  const openUnitIds = decision.validatedOfferings.includes(expected.offeringId) ? [] :
    decision.openUnits.find(offer => offer.offeringId === expected.offeringId)?.unitIds ?? expected.units.map(unit => unit.unitId).sort()
  const assessmentIds = expected.units.flatMap(u => u.assessmentIds).sort()
  const unitIds = expected.units.map(u => u.unitId).sort()
  const row = { mode: 'standaloneCatalog', landscapeId: expected.landscapeId, offeringId: expected.offeringId,
    contentSha256: profile.contentSha256, projectionSha256: expected.projectionSha256,
    baselineSha256: digest({ profileId: profile.profileId, scope: profile.scope, levels: profile.levels.slice(0, 7) }),
    awardedM8: decision.awardedM8, unitIds, assessmentIds, understandingGoalIds: baseline.expectedGoalIds.sort(),
    expectedUnits: expected.units.length, acceptedUnits: expected.units.length - openUnitIds.length,
    expectedGoals: understanding.expected, verifiedGoals: understanding.complete.length,
    assessments: algebra.assessmentCount, hardCheckReadyAssessments: algebra.hardCheckReadyAssessments,
    unitsWithBothWalks: algebra.unitsWithBothWalks,
    verifiedCardsPerWalk: Object.fromEntries(walks.map(walk => [walk.mode, walk.verifiedCards])), openUnitIds, inputs }
  const evidenceSha256 = digest({ rulesVersion, course: row })
  return { schemaVersion: 1, rulesVersion, courses: [{ ...row, evidenceSha256 }],
    schoolControls: [{ landscapeId: physics.landscapeId, subjectMaturity: physics.subjectMaturity,
      expectedOfferings: scopes.length, fullyValidatedOfferings: checkedSchool.validatedOfferings.length,
      offerings: scopes.map(s => ({ offeringId: s.expected.offeringId, viewId: s.viewId, projectionSha256: s.projectionSha256,
        expectedUnits: s.expected.units.length, outsideUnits: s.outsideUnitGoalIds.length,
        audited: s.expected.offeringId === physics.offeringId, openUnitIds: openSchoolUnits.get(s.expected.offeringId) ?? null })) }] }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  assert(args.length === 1 && ['--check', '--write'].includes(args[0]), 'Expected --write or --check')
  const result = await generateLearningUnitQualityStatus()
  const bytes = JSON.stringify(result, null, 2) + '\n'
  if (args[0] === '--write') writeFileSync(output, bytes)
  else assert.equal(readFileSync(output, 'utf8'), bytes, 'Central unit status differs from the native course and school evidence')
  console.log('Central learning-unit status', result.courses.map(c => [c.offeringId, c.acceptedUnits, c.expectedUnits, c.awardedM8]))
}
