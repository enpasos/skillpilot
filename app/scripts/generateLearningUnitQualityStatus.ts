// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import type { CompositionView } from '../src/utils/authoring/compositionViewAuthoring'
import type { CourseQualityProfile } from '../src/utils/curriculumQualityStatus'
import { compareLearnerCompositionScopeMatches, scoreLearnerCompositionScope } from '../src/utils/learnerCompositionScopeMatching'
import { atomicGoalKind } from '../src/utils/taskUnitPlacement'
import { fingerprintCurrentCurriculumDocument as digest, loadCurrentCurriculumCatalog } from './currentCurriculumCatalog'
import { UnitGraph, type UnitGraphLandscape } from './lib/learningUnitContracts'
import { courseMapAwardInputs } from './lib/courseMapAwardInputs'
import { evaluateRepositoryCourseMap } from './lib/courseMap'
import { evaluateOfferingCoverage, type ExpectedOffering, type ExpectedUnit } from './lib/learningUnitMaturity'
import { schoolProjectionBinding } from './lib/schoolUnitReviewBinding'
import { liveVerificationInputs } from './lib/verificationInputSnapshot'
import { projectSourceViewUnits } from './lib/viewLearningUnits'
import { reportUnderstanding } from './reportLinearAlgebraUnderstanding'
import { pilotSchoolOffering, inventorySchoolUnits, readSchoolMaterialSources } from './reportM8PilotInventory'
import { listRepositorySchoolOfferings } from './reportMathPhysicsNativeInventory'

import { reportingCourses, type UnitCourse } from './lib/unitCourses'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const output = join(root, 'docs/qa-ci/status/learning-unit-quality-status.json')
const rulesVersion = 'learning-unit-quality-v2'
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

/** M8 "The map stands": the course meets M7 for its goals and all six conditions of the map. */
async function courseRow(definition: UnitCourse) {
  const courseDirectory = definition.directory
  const catalogPath = join(courseDirectory, definition.catalog)
  const course: SkillLandscape & { courseQualityProfile: Pick<CourseQualityProfile, 'profileId' | 'scope' | 'levels'>
    & { schemaVersion: number; contentSha256: string } } = read(catalogPath)
  const profile = course.courseQualityProfile
  assert(profile, 'A published course baseline is required')
  const expected = expectedCourse(course)
  const levels = profile.levels ?? []
  const verifiedM7 = levels.some(level => level.level === 'M7' && level.status === 'verified')
  const understandingIds = course.goals.filter(goal => goal.semanticKind === 'curricularAtomic').map(goal => goal.id)
  const understanding = verifiedM7 ? await reportUnderstanding(definition)
    : { expected: understandingIds.length, complete: [], open: understandingIds }
  const walks = ['manual', 'autopilot'].map(mode => {
    const path = courseDirectory + '/reviews/units/' + mode + '.json'
    const trace = existsSync(join(root, path)) ? read(path) : {}
    return { mode, material: trace.courseContentSha256, verifiedCards: new Set<string>(trace.verifiedCards).size }
  })
  const currentM7 = hasVerifiedCourseBaseline(course, profile, walks.map(walk => walk.material))
  const map = evaluateRepositoryCourseMap(course, join(root, courseDirectory))
  const unitIds = expected.units.map(u => u.unitId).sort()
  const openUnitIds = [...new Set(map.open.flatMap(finding => finding.unitId ?? []))].sort()
  const openConditions = [...new Set(map.open.map(finding => finding.condition))].sort()
  const row = { mode: 'standaloneCatalog', landscapeId: expected.landscapeId, offeringId: expected.offeringId,
    contentSha256: profile.contentSha256, projectionSha256: expected.projectionSha256, mapSha256: map.mapSha256,
    baselineSha256: digest({ profileId: profile.profileId, scope: profile.scope, levels: levels.slice(0, 7) }),
    awardedM8: currentM7 && !understanding.open.length && !map.open.length, unitIds, assessmentIds: map.assessmentIds,
    understandingGoalIds: [...understanding.complete, ...understanding.open].sort(),
    expectedUnits: unitIds.length, acceptedUnits: unitIds.length - openUnitIds.length,
    buildingBlocks: map.buildingBlockIds.length, folders: map.folderIds.length,
    expectedGoals: understanding.expected, verifiedGoals: understanding.complete.length,
    assessments: map.assessmentIds.length, hardCheckReadyAssessments: map.readyAssessmentIds.length,
    verifiedCardsPerWalk: Object.fromEntries(walks.map(walk => [walk.mode, walk.verifiedCards])),
    openConditions, openUnitIds, inputs: courseMapAwardInputs(root, courseDirectory, currentM7 && !map.open.length) }
  return { ...row, evidenceSha256: digest({ rulesVersion, course: row }) }
}

export async function generateLearningUnitQualityStatus() {
  const { row: physics } = pilotSchoolOffering()
  // No school course is awarded: the central M7 of a subject is no award of its courses, and one offering is audited.
  const scopes = schoolScope(physics.landscapeId)
  const checkedSchool = evaluateOfferingCoverage(physics.landscapeId, scopes.map(s => s.expected), [physics])
  const openSchoolUnits = new Map(checkedSchool.openUnits.map(u => [u.offeringId, u.unitIds]))
  return { schemaVersion: 1, rulesVersion, courses: await Promise.all(reportingCourses(root).map(courseRow)),
    schoolControls: [{ landscapeId: physics.landscapeId, subjectMaturity: physics.subjectMaturity,
      expectedOfferings: scopes.length, fullyValidatedOfferings: checkedSchool.validatedOfferings.length,
      offerings: scopes.map(s => {
        const audited = s.expected.offeringId === physics.offeringId
        // An audit is bound to a projection. For the other offerings nothing compares the digest, and as Physics builds on
        // Mathematics and Chemistry, pull requests of several subjects would change it at the same time.
        return { offeringId: s.expected.offeringId, viewId: s.viewId, ...(audited ? { projectionSha256: s.projectionSha256 } : {}),
          expectedUnits: s.expected.units.length, outsideUnits: s.outsideUnitGoalIds.length,
          audited, openUnitIds: openSchoolUnits.get(s.expected.offeringId) ?? null }
      }) }] }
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
