import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { SkillLandscape } from '../src/landscapeTypes'
import type { CompositionView, CompositionViewNode } from '../src/utils/authoring/compositionViewAuthoring'
import { buildApplicabilityCompilation } from './applicabilityCompiler'
import { createRouteProfiles, evaluateRouteProfile } from './generateCurriculumQualityStatus'
import { withdrawnNationalTasks } from './lib/nationalCourseEndpoints'

const repository = resolve(import.meta.dirname, '../..')
const canonicalDir = resolve(repository, 'curricula/DE/Gymnasium/canonical')
const files = readdirSync(canonicalDir).filter(file => file.endsWith('.json')).map(file => resolve(canonicalDir, file))
const catalog = files.map(file => JSON.parse(readFileSync(file, 'utf8')) as SkillLandscape)
const landscape = catalog.find(candidate => candidate.landscapeId === '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a')!
const applicability = buildApplicabilityCompilation(catalog.map((source, index) => ({ file: files[index], landscape: source })))
// This isolated fixture binds the full exposure and the independent BW stage
// authority. Production
// continues to enumerate all sixteen supported jurisdictions and all real views.
const scopedApplicability = { ...applicability, summary: { ...applicability.summary, supportedValues: ['DE-BW'] } }
const profile = createRouteProfiles().find(candidate => candidate.profileId === 'canonical-physics-sek1')!
const viewDir = resolve(repository, 'curricula/DE/Gymnasium/composition-views/physik')
const national = JSON.parse(readFileSync(resolve(viewDir, 'de-de-gym-physics-gk.view.json'), 'utf8')) as CompositionView
const bw = JSON.parse(readFileSync(resolve(viewDir, 'de-bw-gk.view.json'), 'utf8')) as CompositionView
const bwStage = JSON.parse(readFileSync(resolve(viewDir, 'de-bw-seki.view.json'), 'utf8')) as CompositionView
const fixtureParent = resolve(import.meta.dirname, '../node_modules/.tmp')
mkdirSync(fixtureParent, { recursive: true })
const fixture = mkdtempSync(resolve(fixtureParent, 'cqr-national-stage-native-'))
try {
  const nationalFile = resolve(fixture, 'national.view.json'), bwFile = resolve(fixture, 'bw.view.json')
  const stageFile = resolve(fixture, 'bw-stage.view.json')
  const advancedFile = resolve(viewDir, 'de-de-gym-physics-lk.view.json')
  writeFileSync(stageFile, JSON.stringify(bwStage))
  const invoke = (candidate: CompositionView, land: CompositionView = bw) => {
    writeFileSync(nationalFile, JSON.stringify(candidate))
    writeFileSync(bwFile, JSON.stringify(land))
    return evaluateRouteProfile(landscape, profile, scopedApplicability, catalog, [nationalFile, advancedFile, bwFile, stageFile])
      .rules.find(rule => rule.id === 'CQR-104')!
  }
  const baseline = invoke(national)
  assert.equal(baseline.status, 'pass', `The real native BW fixture must initially pass: ${JSON.stringify(baseline.details)}`)
  // The closing task of a block of year 9 without a Land, and the older task on the same subject that Baden-Württemberg keeps.
  const terminal = '01e65135-cbef-5efc-ad9a-dce0f1077908'
  const landTask = '4996346f-ab5d-4d09-9b9e-b9e559af153d'
  assert(withdrawnNationalTasks.has(landTask))
  const prerequisite = 'cbb26ed2-6979-46f6-a4ae-128f5c5d9d76'
  const without = (source: CompositionView, goalId: string, removeContainingSubtrees = false) => {
    const candidate = structuredClone(source)
    const goalById = new Map(landscape.goals.map(goal => [goal.id, goal]))
    const contains = (id: string): boolean => id === goalId || (goalById.get(id)?.contains ?? []).some(contains)
    const remove = (nodes: CompositionViewNode[]) => {
      for (let i = nodes.length - 1; i >= 0; i--) {
        const node = nodes[i]
        if ((node.kind === 'goalEntry' || node.kind === 'canonicalSubtree') && node.goalId === goalId) nodes.splice(i, 1)
        else if (removeContainingSubtrees && node.kind === 'canonicalSubtree' && contains(node.goalId)) nodes.splice(i, 1)
        else if (node.kind === 'structure') remove(node.children)
      }
    }
    remove(candidate.rootNodes)
    return candidate
  }
  const missingTerminal = invoke(without(national, terminal))
  assert.equal(missingTerminal.status, 'fail')
  assert.equal(missingTerminal.metrics?.minimumRequiredTerminalAutonomyGoals, baseline.metrics?.minimumRequiredTerminalAutonomyGoals)
  assert.equal(missingTerminal.metrics?.requiredTerminalAutonomyGoals, baseline.metrics?.requiredTerminalAutonomyGoals)
  assert(missingTerminal.details?.some(detail => detail.includes('de-de-gym-physics-gk: Missing national target: ' + terminal)),
    'The actual CQR-104 invocation must reject a missing closing task of the course despite the unchanged BW and LK views')
  const missingLandTask = invoke(national, without(bw, landTask))
  assert.equal(missingLandTask.status, 'fail')
  assert(missingLandTask.details?.some(detail => detail.startsWith('Missing terminal autonomy goal(s):')
    && detail.includes('bw.view.json') && detail.includes(landTask)),
  'The Land still owes the older task that left the course without a Land')
  const early = without(national, terminal)
  const moveToStart = (nodes: CompositionViewNode[]): boolean => nodes.some(node => {
    if (node.kind !== 'structure') return false
    if (node.id !== 'physics-j5') return moveToStart(node.children)
    node.children.unshift({ kind: 'goalEntry', goalId: terminal })
    return true
  })
  assert(moveToStart(early.rootNodes))
  const premature = invoke(early)
  assert.equal(premature.status, 'fail')
  assert(premature.details?.some(detail => detail.includes('Expected ' + terminal + ' in ')),
    'A fully visible task in an earlier semester must fail the independent placement check.')
  const missingPreparation = invoke(without(national, prerequisite, true))
  assert.equal(missingPreparation.status, 'fail')
  assert(missingPreparation.details?.some(detail => detail.startsWith('Explicitly scoped terminal prerequisite(s) missing from projection:')
    && detail.includes(`${landTask}->${prerequisite}`)),
  'The actual CQR-104 invocation must reject missing whole-task preparation despite an intact Land route')
  // An older task that left the course is no obligation there. Offered again, it is an error although Baden-Württemberg keeps it.
  const older = 'dfd2628f-b44e-51b3-86e8-99158861be8c'
  assert(withdrawnNationalTasks.has(older))
  const returned = structuredClone(national)
  const offerAgain = (nodes: CompositionViewNode[]): boolean => nodes.some(node => {
    if (node.kind !== 'structure') return false
    if (node.id !== 'physics-e1') return offerAgain(node.children)
    node.children.push({ kind: 'goalEntry', goalId: older })
    return true
  })
  assert(offerAgain(returned.rootNodes))
  const again = invoke(returned)
  assert.equal(again.status, 'fail')
  assert(again.details?.some(detail => detail.includes('Unexpected national target: ' + older)),
    'A withdrawn task must not come back into the course without a Land.')
  assert.deepEqual(JSON.parse(readFileSync(resolve(viewDir, 'de-de-gym-physics-gk.view.json'), 'utf8')), national)
  assert.deepEqual(JSON.parse(readFileSync(resolve(viewDir, 'de-bw-gk.view.json'), 'utf8')), bw)
  assert.deepEqual(JSON.parse(readFileSync(resolve(viewDir, 'de-bw-seki.view.json'), 'utf8')), bwStage)
  console.log('Native CQR-104: real BW baseline PASS; missing closing task FAIL with identical expected counts; missing BW task FAIL; missing whole-task preparation FAIL. Active views unchanged.')
} finally {
  rmSync(fixture, { recursive: true, force: true })
}
