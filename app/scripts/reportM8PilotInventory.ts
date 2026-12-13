// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import { projectCatalogLearningUnits, type ProjectedCatalogUnit } from '../src/utils/catalogLearningUnits'
import type { ProjectedViewUnit, ViewUnitProjection } from '../src/utils/compositionViewUnits'
import { collectCompositionProjectionRoleGoalIds, type CompositionView } from '../src/utils/authoring/compositionViewAuthoring'
import { compareLearnerCompositionScopeMatches, scoreLearnerCompositionScope } from '../src/utils/learnerCompositionScopeMatching'
import { atomicGoalKind } from '../src/utils/taskUnitPlacement'
import { fingerprintCurrentCurriculumDocument as digest, loadCurrentCurriculumCatalog } from './currentCurriculumCatalog'
import { assessmentReviewRevisions, UnitGraph, type UnitGraphLandscape } from './lib/learningUnitContracts'
import { liveVerificationInputs } from './lib/verificationInputSnapshot'
import { projectSourceViewUnits } from './lib/viewLearningUnits'
import { concreteExamReadinessIssues } from './lib/concreteExamReadiness'
import { reviewAlgebraUnits } from './lib/m8LinearAlgebraUnitReviews'
import { evaluateM8PilotControls } from './lib/m8PilotControls'
import { listRepositorySchoolOfferings } from './reportMathPhysicsNativeInventory'

import { schoolProjectionBinding, type SchoolMaterialSource } from './lib/schoolUnitReviewBinding'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const algebraDirectory = 'curricula/US/MIT_OCW/18.06-aligned'
const schoolDirectory = 'curricula/DE/Gymnasium'
const physicsId = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
const algebraId = '3bdc6a37-9468-50ab-aee4-0a6180db477b'
const scope = { schoolForm: 'Gymnasium', jurisdiction: 'DE-HE', stage: 'SekII', courseProfile: 'GK' }
const read = (path: string) => JSON.parse(readFileSync(join(root, path), 'utf8'))
const unique = <T>(values: readonly T[], name: string) => {
  assert.equal(values.length, 1, `Expected exactly one ${name}, found ${values.length}`)
  return values[0]
}

function viewOfSchoolOffering(physics: SkillLandscape) {
  const offering = unique(listRepositorySchoolOfferings([physics]).filter(entry =>
    Object.entries(scope).every(([key, value]) => entry.scope[key] === value)), 'repository school offering for HE SekII physics GK')
  const directory = `${schoolDirectory}/composition-views/physik`
  const matches = readdirSync(join(root, directory)).filter(name => name.endsWith('.view.json')).flatMap(name => {
    const path = `${directory}/${name}`
    const view = read(path) as CompositionView
    if (view.landscapeId !== offering.landscapeId) return []
    const score = scoreLearnerCompositionScope(view.scope ?? {}, offering.scope)
    return score ? [{ path, view, score }] : []
  }).sort((a, b) => compareLearnerCompositionScopeMatches(a.score, b.score))
  assert(matches.length > 0, 'No learner view for the selected school offering')
  const match = unique(matches.filter(m => !compareLearnerCompositionScopeMatches(m.score, matches[0].score)), 'best school view')
  assert.equal(match.view.viewId, 'de-he-gym-sekii-physics-gk', 'Unexpected view for the pilot offering')
  return { offering, ...match }
}

type Unit = ProjectedCatalogUnit | ProjectedViewUnit

export function inventoryUnits(units: Unit[], allGoals: ReadonlyMap<string, LearningGoal>, outsideUnitIds: string[],
  expectedUnitIds: ReadonlySet<string>) {
  assert(units.length, 'Empty unit inventory')
  const unitById = new Map(units.map(unit => [unit.id, unit]))
  assert.equal(unitById.size, units.length, 'Duplicate unit ID')
  assert.deepEqual(new Set(unitById.keys()), expectedUnitIds, 'Inventory differs from the units in the offering')
  const childIds = units.flatMap(unit => unit.childUnitIds)
  assert.equal(childIds.length, new Set(childIds).size, 'A child belongs to more than one unit')
  const goal = (id: string) => {
    const result = allGoals.get(id)
    assert(result, `Unknown inventory goal ${id}`)
    return result
  }
  const offered = units.flatMap(unit => unit.ownGoalIds).concat(outsideUnitIds)
  assert.equal(new Set(offered).size, offered.length, 'An atomic goal has more than one placement')
  offered.forEach(id => assert.equal(goal(id).type, 'atomic', `Non-atomic placement ${id}`))
  assert(offered.length, 'Empty goal inventory')
  const roots = units.filter(unit => !unit.parentUnitId)
  assert(roots.length, 'No root unit')
  const reachable = new Set<string>()
  const visit = (unit: Unit) => {
    assert(!reachable.has(unit.id), `Cycle in unit tree at ${unit.id}`)
    reachable.add(unit.id)
    for (const id of unit.childUnitIds) {
      const child = unitById.get(id)
      assert(child && child.parentUnitId === unit.id, `Broken parent/child binding ${unit.id} -> ${id}`)
      visit(child)
    }
  }
  roots.forEach(visit)
  assert.equal(reachable.size, units.length, 'Unreachable unit')
  const assessment = (id: string) => {
    const assessmentGoal = goal(id)
    const issues = concreteExamReadinessIssues(assessmentGoal)
    const exam = assessmentGoal.examData
    return { goalId: id, reviewStatus: exam?.reviewStatus ?? null, readyForHardCheck: !issues.length,
      readinessIssues: issues, maxPoints: exam?.scoring?.maxPoints ?? null, passingPoints: exam?.scoring?.passingPoints ?? null,
      examDataDigest: digest(exam ?? null) }
  }
  const assessmentsOf = (ids: string[]) => ids.filter(id => atomicGoalKind(goal(id)) === 'assessment').map(assessment)
  const rows = units.map(unit => {
    const preparationGoalIds = 'preparationGoalIds' in unit ? unit.preparationGoalIds : []
    const closingTaskIds = 'closingTaskIds' in unit ? unit.closingTaskIds ?? [] : undefined
    const ownedAssessments = assessmentsOf(unit.ownGoalIds)
    const row = { unitId: unit.id, label: unit.label, labelEn: unit.labelEn ?? null, declaration: unit.declaration ?? null,
      order: unit.order, parentUnitId: unit.parentUnitId ?? null, childUnitIds: unit.childUnitIds,
      openingGoalId: unit.openingGoalId ?? null, after: unit.after ?? [], ownGoalIds: unit.ownGoalIds,
      directRequires: Object.fromEntries(unit.ownGoalIds.map(id => [id, goal(id).requires ?? []])),
      preparationGoalIds, ...(closingTaskIds && { projectedClosingTaskIds: closingTaskIds }), assessments: ownedAssessments }
    return { ...row, contentBinding: digest({ row, goals: [...unit.ownGoalIds, ...preparationGoalIds].map(goal) }),
      didacticReview: 'unverified' as const }
  })
  const allAssessments = [...rows.flatMap(row => row.assessments), ...assessmentsOf(outsideUnitIds)]
  return { expectedUnitCount: expectedUnitIds.size, inventoriedUnitCount: rows.length, didacticallyAcceptedUnitCount: 0,
    rootUnitIds: roots.map(unit => unit.id), placedAtomicGoals: offered.length - outsideUnitIds.length,
    preparationPlacements: rows.reduce((sum, row) => sum + row.preparationGoalIds.length, 0),
    assessmentCount: allAssessments.length, hardCheckReadyAssessments: allAssessments.filter(a => a.readyForHardCheck).length,
    outsideUnitGoalIds: outsideUnitIds, outsideUnitAssessments: assessmentsOf(outsideUnitIds), units: rows }
}

export function inventorySchoolUnits(projection: ViewUnitProjection, goals: ReadonlyMap<string, LearningGoal>) {
  const { units, goalIdsOutsideUnits, targetNodeIds } = projection
  const paths = Object.entries(targetNodeIds)
  const expectedUnits = new Set(paths.flatMap(([, path]) => path))
  const result = inventoryUnits(units, goals, goalIdsOutsideUnits, expectedUnits)
  const byId = new Map(units.map(unit => [unit.id, unit]))
  const outside = new Set(goalIdsOutsideUnits)
  const offered = new Set([...units.flatMap(unit => unit.ownGoalIds), ...outside])
  assert.deepEqual(offered, new Set(projection.targetOrder), 'Missing offered school goals')
  assert.deepEqual(offered, new Set(Object.keys(targetNodeIds)), 'Missing learner target paths')
  for (const [goalId, path] of paths) {
    for (const [index, unitId] of path.entries()) {
      assert.equal(byId.get(unitId)!.parentUnitId, path[index - 1], `Wrong parent on learner path to ${goalId}`)
    }
    const owner = path.at(-1)
    assert(owner ? byId.get(owner)!.ownGoalIds.includes(goalId) : outside.has(goalId),
      `Wrong placement on learner path to ${goalId}`)
  }
  return result
}

interface SchoolMaterial {
  unit: { landscapeId: string; compositionNodeId: string; viewIds: string[]; assessmentGoalId?: string
    assessmentContract?: { revision: string; viewIds: string[]; parts: { goalId: string; material: unknown }[] }
    sectionAssessmentPolicy?: { unitContractRevision: string; requiredPartsFingerprint: string; voluntaryAssessmentGoalIds: string[]
      additionalVoluntaryAssessmentGoalIdsByView?: Record<string, string[]> } }
  individualAssessmentOffers?: { targetGoalId: string; assessmentGoalId: string }[]
}

export function readSchoolMaterialSources(): SchoolMaterialSource[] {
  const sources = read('curricula/unit-learning-materials.json') as { schemaVersion: number; materials: string[] }
  assert.equal(sources.schemaVersion, 1)
  return sources.materials.map(name => {
    const source = 'curricula/' + name
    return { source, document: read(source) }
  })
}

/** A goal placed in the tree can also be one of several required section parts, or a voluntary individual offer. */
function schoolAssessmentRoutes(viewId: string, offered: ReadonlySet<string>, goals: ReadonlyMap<string, LearningGoal>, unitIds: Set<string>, sources: SchoolMaterialSource[]) {
  const materials: { unitId: string; source: string; binding: string }[] = []
  const routes = sources.flatMap(({source: path, document: raw}) => {
    const document = raw as unknown as SchoolMaterial
    const unit = document.unit
    if (unit.landscapeId !== physicsId || !unit.viewIds.includes(viewId)) return []
    assert(unitIds.has(unit.compositionNodeId), `Missing material unit ${unit.compositionNodeId}`)
    materials.push({ unitId: unit.compositionNodeId, source: path, binding: digest(document) })
    const { assessmentGoalId, assessmentContract, sectionAssessmentPolicy } = unit
    const parts = assessmentContract?.viewIds.includes(viewId) ? assessmentContract.parts : []
    const voluntaryGoalIds = sectionAssessmentPolicy ? [...sectionAssessmentPolicy.voluntaryAssessmentGoalIds,
      ...(sectionAssessmentPolicy.additionalVoluntaryAssessmentGoalIdsByView?.[viewId] ?? [])] : []
    const individualOffers = document.individualAssessmentOffers ?? []
    if (!assessmentGoalId && !parts.length && !voluntaryGoalIds.length && !individualOffers.length) return []
    for (const id of [...individualOffers.map(o => o.targetGoalId), ...voluntaryGoalIds]) {
      assert(offered.has(id), `Unplaced route goal ${id}`)
    }
    const ids = [...(assessmentGoalId ? [assessmentGoalId] : []), ...parts.map(p => p.goalId),
      ...voluntaryGoalIds, ...individualOffers.map(o => o.assessmentGoalId)]
    for (const id of ids) {
      const goal = goals.get(id)
      assert(offered.has(id) && goal?.examData?.reviewStatus === 'released', `Unavailable route assessment ${id}`)
      assert.deepEqual(concreteExamReadinessIssues(goal), [], `Assessment not ready on route: ${id}`)
    }
    for (const part of parts) {
      const goal = goals.get(part.goalId)!
      const revisions = assessmentReviewRevisions(goal)
      const { taskContentEn, solutionContentEn } = goal.examData!
      assert.deepEqual(part.material, { ...revisions, fingerprint: digest({ ...revisions,
        ...(taskContentEn != null && { taskContentEn }), ...(solutionContentEn != null && { solutionContentEn }) }) },
      `Stale unit part ${part.goalId}`)
    }
    if (sectionAssessmentPolicy) {
      assert(parts.length && sectionAssessmentPolicy.unitContractRevision === assessmentContract?.revision, 'Unbound section policy')
      assert.equal(sectionAssessmentPolicy.requiredPartsFingerprint, digest(parts), 'Stale required parts')
    }
    return [{ unitId: unit.compositionNodeId, source: path, materialBinding: digest(document),
      singleAssessmentGoalId: assessmentGoalId ?? null, requiredAssessmentParts: parts.map(p => p.goalId), voluntaryGoalIds, individualOffers }]
  })
  assert(routes.some(route => route.requiredAssessmentParts.length), 'Missing the bound assessment route of the pilot school offering')
  return { materials, routes }
}

export function buildM8PilotInventory() {
  const manifestPath = `${algebraDirectory}/curriculum_manifest.json`
  const manifest = read(manifestPath) as { curricula: { id: string }[] }
  const standalone = unique(manifest.curricula.filter(item => item.id === algebraId), 'standalone curriculum declaration')
  const registeredRoots = read('curricula/curriculum_manifest.json') as typeof manifest
  unique(registeredRoots.curricula.filter(item => item.id === standalone.id), 'global course root')
  const algebraPath = `${algebraDirectory}/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json`
  const algebra = read(algebraPath) as SkillLandscape
  assert.equal(algebra.landscapeId, standalone.id, 'Incorrect standalone curriculum root')
  const algebraProjection = projectCatalogLearningUnits(algebra)
  assert.deepEqual(algebraProjection.findings, [])
  assert.deepEqual(algebraProjection.goalIdsOutsideUnits, [], 'Standalone curriculum contains unplaced goals')
  const algebraGoals = new Map(algebra.goals.map(g => [g.id, g]))
  const declaredUnits = new Set(algebra.goals.filter(goal => goal.learningUnit).map(goal => goal.id))
  const algebraInventory = inventoryUnits(algebraProjection.units, algebraGoals, [], declaredUnits)
  const unitReviews = reviewAlgebraUnits(algebra, algebraProjection.units, join(root, algebraDirectory), join(root,
    'backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1LinearAlgebraWalkthroughIntegrationTest.java'))
  const algebraOffered = new Set(algebraProjection.units.flatMap(u => u.ownGoalIds))
  assert.deepEqual(algebraOffered, new Set(algebra.goals.filter(g => g.type === 'atomic').map(g => g.id)), 'Missing standalone goals')

  const schools = loadCurrentCurriculumCatalog(liveVerificationInputs).entries
  const school = unique(schools.filter(s => s.landscape.landscapeId === physicsId), 'current Physics catalog')
  const physics = school.landscape as unknown as SkillLandscape
  const graph = new UnitGraph(schools.map(entry => entry.landscape) as unknown as UnitGraphLandscape[])
  const { view, path: viewPath, offering } = viewOfSchoolOffering(physics)
  const schoolProjection = projectSourceViewUnits(physics, view, { graph, courseProfile: offering.scope.courseProfile })
  assert.deepEqual(schoolProjection.findings.filter(f => f.level === 1), [], 'Invalid learner projection')
  const allGoals = new Map((schools.flatMap(entry => entry.landscape.goals) as unknown as LearningGoal[]).map(g => [g.id, g]))
  const physicsOffered = new Set([...schoolProjection.units.flatMap(u => u.ownGoalIds), ...schoolProjection.goalIdsOutsideUnits])
  const physicsInventory = inventorySchoolUnits(schoolProjection, allGoals)
  const roles = collectCompositionProjectionRoleGoalIds(view.rootNodes, allGoals)
  const materialSources = readSchoolMaterialSources()
  const { materials: unitMaterials, routes: assessmentRoutes } = schoolAssessmentRoutes(view.viewId, physicsOffered, allGoals, new Set(schoolProjection.units.map(u => u.id)), materialSources)
  const statusPath = 'docs/qa-ci/status/curriculum-quality-status.json'
  const schoolStatus = unique((read(statusPath).curricula as { landscapeId: string; maturity: string }[])
    .filter(row => row.landscapeId === physicsId), 'school subject maturity')
  assert(schoolStatus.maturity, 'Missing school maturity')
  const profile = read(algebraPath).courseQualityProfile as { levels: { level: string; status: string }[] }
  assert(profile.levels.length && profile.levels.every(level => level.level && level.status), 'Missing course quality status')
  return { schemaVersion: 1, scope: 'pilot', m8Award: null,
    offerings: [
      { offeringId: standalone.id, mode: 'standaloneCatalog', landscapeId: algebraId, catalog: algebraPath,
        binding: digest({ manifest, catalog: algebra }), courseQualityLevels: profile.levels.map(({ level, status }) => ({ level, status })),
        ...algebraInventory, didacticCaseCount: unitReviews.filter(r => r.teaching.state === 'verified').length,
        unitsWithBothWalks: unitReviews.filter(r => r.walks.every(w => w.state === 'verified')).length,
        didacticallyAcceptedUnitCount: unitReviews.filter(r => r.didacticReview === 'accepted').length,
        units: algebraInventory.units.map((unit, i) => ({ ...unit, didacticReview: unitReviews[i].didacticReview, review: unitReviews[i] })) },
      { offeringId: offering.key, mode: 'repositorySchoolOffering', landscapeId: physicsId, scope: offering.scope,
        projectionSha256: schoolProjectionBinding(offering.scope, view, schoolProjection, physicsInventory, materialSources),
        catalog: school.path, selectedViewId: view.viewId, selectedView: viewPath, subjectMaturity: schoolStatus.maturity,
        binding: digest({ offering, view, unitMaterials, assessmentRoutes, catalog: physics, unitBindings: physicsInventory.units.map(u => u.contentBinding) }),
        authoredPrerequisiteOnlyGoalIds: [...roles.prerequisiteOnlyGoalIds].sort(), unitMaterials, assessmentRoutes, ...physicsInventory },
    ], controls: evaluateM8PilotControls(physics, algebra, physicsOffered, algebraOffered) }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  assert(args.length === 0 || (args.length === 2 && args[0] === '--output' && args[1].trim()), 'Usage: [--output FILE]')
  const report = buildM8PilotInventory()
  const output = args.length ? resolve(process.cwd(), args[1]) : join(root, 'tmp/m8-pilot/inventory.json')
  mkdirSync(dirname(output), { recursive: true })
  writeFileSync(output, JSON.stringify(report, null, 2) + '\n')
  for (const row of report.offerings) {
    console.log(`${row.offeringId}: ${row.inventoriedUnitCount} units, ${row.hardCheckReadyAssessments}/${row.assessmentCount} assessments ready, ${row.didacticallyAcceptedUnitCount} didactically accepted`)
    if ('didacticCaseCount' in row) console.log(`  ${row.didacticCaseCount}/${row.inventoriedUnitCount} current teaching case files; ${row.unitsWithBothWalks}/${row.inventoriedUnitCount} verified in both AutoPilot modes.`)
  }
  console.log(`Pilot; M8 not awarded. ${relative(root, output)}`)
}
