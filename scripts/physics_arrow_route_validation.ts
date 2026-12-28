// SPDX-License-Identifier: Apache-2.0
// Actual authored scope, Personal Curriculum, navigation and native unit map.
import {readFileSync, readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {fingerprintSemanticKindSourceGoal} from '../app/scripts/goalBookModel'
import {prepareLandscapeEntries} from '../app/src/hooks/useLandscapes'
import {collectCompositionProjectionRoleGoalIds} from '../app/src/utils/authoring/compositionViewAuthoring'
import {applyCompositionViewProjection, applyPersonalCurriculumProjection} from '../app/src/utils/compositionViewRuntime'
import {normalizeLearnerProjectedEntries, buildLearnerNavigationProjection} from '../app/src/utils/learnerTreeProjection'
import {buildDirectChildrenMap} from '../app/src/utils/treeProjectionRuntime'
import {goalMatchesFilters} from '../app/src/utils/goalFilters'
import {deriveLearnerUnitMapPreview} from '../app/src/utils/learnerNavigation/learnerUnitMapPreview'
import {buildLearnerUnitMapProjection} from '../app/src/utils/learnerNavigation/learnerUnitMapProjection'
import {createLearnerRequirementResolver} from '../app/src/utils/learnerNavigation/learnerMapProjection'
import {isNationalCourseView, withdrawnNationalTasks} from '../app/scripts/lib/nationalCourseEndpoints'
import {goalsBeforeEnglishImages} from '../app/scripts/lib/goalsBeforeEnglishImages'

export const arrowId = 'b77a7e93-22f9-5722-a4cc-f18a149ab030'
export const k4Id = '2569d84a-5bf1-542b-bc43-6ade1df971c4'
export const routeEvidenceDirectory = 'curricula/DE/Gymnasium/quality/learning-units/physics-directed-quantity-arrows-20261126-v1/routes'
/** The current consumer receipt; scripts/config/physics-arrow-current-receipts.json points at it. */
export const arrowConsumerSuccessorPath = (root: string): string =>
  JSON.parse(readFileSync(resolve(root, 'scripts/config/physics-arrow-current-receipts.json'), 'utf8')).arrowConsumers
export const w1ArrowConsumerIds = [
  '4af06e7e-c566-566d-bc99-53ada98fbf0e',
  '6ba20688-8cbf-5db1-bda8-346893798d2f',
  '77b44d13-4368-5950-a943-decb377c7302',
  'd513289a-80a3-5e48-95d3-5791736cddba',
]
/** The Hessian pilot E.1 to E.3 (1 Dec 2026) adds two closing tasks that draw force and velocity arrows:
 * N7 (friction, through 5fd45dbc) and N16 (reference frames, requiring b77a7e93 directly). */
export const heP1ArrowConsumerIds = [
  '90c1eaca-f54d-5d18-8639-d7c6a0d0abf6',
  'ff194dd3-4c7d-509f-89ff-279aaa34957f',
]
/** Closing tasks of course building blocks that draw force or velocity arrows; each was read with its block. */
export const courseArrowConsumerIds = [
  '0a134e40-7270-5acd-9913-5c5ef3190105', // static and sliding friction, through 5fd45dbc
  '75dc50f0-4aac-5937-8d1f-742233b49cc7', // force on a circular path, through e918b31f
  '1efd90d0-96a1-5e28-a426-1138048ae951', // velocity in moving frames, names b77a7e93 itself
  '7937568d-bab7-5c9a-a675-de1824e6fbad', // velocity of a horizontal throw, names b77a7e93 itself
  '006bb12a-1aee-5488-9f4d-c9d44b0dca25', // weight and drag of a falling capsule, names b77a7e93 itself
  '639e999e-c27c-57ab-83f7-cf36f7412200', // field strength and force at a map point of a moon
  'c4b0e421-9878-5e4b-aad6-e0ab74928a28', // velocity and force of a planet on a circular orbit
  'e7e55310-0f96-5da5-812d-ecbc1025b756', // two field contributions and their sum at one point, former edition
  '03530dc0-9cc2-506c-b07c-6ed746a36034', // the present edition of the same task
  '6c641fa2-f9f9-5814-af1b-88b42e60142a', // resultant field at a holder
  '9122cc19-d19d-5672-ac44-1326180c00d0', // field at the centre of a contact grid, names b77a7e93 itself
  '15b9d8a7-8c10-5c22-a805-653d77cf7600', // velocity arrows of a ball before and after a wall, former edition
  '5394b09f-d94d-51ff-bcf4-a246a978c3f1', // the present edition of the same task, through d61ea362
  '1f8e6771-4ef7-5a52-b62f-fe47a695d4b9', // two forces on a boat and their sum, former edition
  '87deea3e-d99d-5217-9bb9-41604490a5e8', // the present edition of the same task, through 6ba20688 and 41d35667
  'aeb102fc-16a7-5dee-891f-47f71f18b570', // weight on a slope split into two components, through 77b44d13
  '7154f047-3916-55ce-ac8d-ab04a8934dd8', // lift and drag on a kite, names b77a7e93 itself
]
const arrowLedgerPath = 'curricula/DE/Gymnasium/quality/release-model/physik.semantic-kinds.json'
const arrowDigest = (value: Buffer | string) => createHash('sha256').update(value).digest('hex')

/** The reviewed W1 cut extends the immutable A2 cohort by exactly B/G/KB/KG, the Hessian pilot by N7 and N16. */
export function buildPhysicsArrowConsumerSuccessor(root: string, catalog: any[], ledger: any) {
  assert.equal(ledger.sourceLandscapePath, 'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json')
  assert.equal(ledger.sourceLandscapeId, '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a')
  assert.equal(ledger.sourceFingerprintContractId, 'semantic-kind-source-fingerprint-v1')
  const predecessorPath = `${routeEvidenceDirectory}/native-90-routes.actual.json`
  const predecessorBytes = readFileSync(resolve(root, predecessorPath))
  const predecessor = JSON.parse(predecessorBytes.toString('utf8'))
  const priorIds: string[] = predecessor.consumerGoalIds
  assert.equal(priorIds.length, 24, 'Historical A2 consumer cohort changed')
  assert.equal(new Set(priorIds).size, 24, 'Historical A2 consumers must be unique')
  const currentIds: string[] = ledger.decisions
    .filter((decision: any) => decision.directedQuantityArrows?.usage === 'required')
    .map((decision: any) => decision.goalId)
    .filter((id: string) => ![arrowId, k4Id].includes(id))
  // The pilot's closing tasks enter the catalog with their release; each present one is a reviewed consumer.
  const catalogIds = new Set(catalog.flatMap(document => document.goals.map((goal: any) => goal.id)))
  const heP1Present = heP1ArrowConsumerIds.filter(id => catalogIds.has(id))
  const coursePresent = courseArrowConsumerIds.filter(id => catalogIds.has(id))
  const expectedIds = [...priorIds, ...w1ArrowConsumerIds, ...heP1Present, ...coursePresent].sort()
  assert.equal(new Set(currentIds).size, currentIds.length, 'Duplicate reviewed arrow consumer')
  assert.deepEqual([...currentIds].sort(), expectedIds, 'Current arrow consumer set differs from reviewed A2 plus W1 cut, Hessian pilot and course tasks')
  const added = [...w1ArrowConsumerIds, ...heP1ArrowConsumerIds, ...courseArrowConsumerIds]
  assert.deepEqual(currentIds.filter(id => !added.includes(id)), priorIds,
    'Historical A2 consumer identities or order changed')
  // The English edition of a goal image has a reading of its own and is bound in the register of the subject.
  const goals = new Map<string, any>(catalog.flatMap(document => goalsBeforeEnglishImages(document).goals
    .map((goal: any) => [goal.id, goal] as const)))
  const binding = (goalId: string) => {
    const goal = goals.get(goalId)
    assert(goal && goal.type !== 'cluster', `Missing reviewed arrow consumer ${goalId}`)
    const nativeSourceFingerprint = fingerprintSemanticKindSourceGoal(goal)
    assert.equal(ledger.decisions.find((decision: any) => decision.goalId === goalId).sourceFingerprint,
      nativeSourceFingerprint, `Current arrow consumer source fingerprint differs: ${goalId}`)
    return {goalId, canonicalGoalJsonStringifySha256: arrowDigest(JSON.stringify(goal)), nativeSourceFingerprint}
  }
  return {
    schemaVersion: 1,
    contract: 'physics-arrow-exact-a2-plus-w1-plus-he-p1-consumer-successor-v1',
    predecessor: {path: predecessorPath, sha256: arrowDigest(predecessorBytes)},
    predecessorConsumerGoalIds: priorIds,
    addedGoalIds: w1ArrowConsumerIds,
    heP1AddedGoalIds: heP1Present,
    ...(coursePresent.length ? { courseAddedGoalIds: coursePresent, courseAddedGoalBindings: coursePresent.map(binding) } : {}),
    consumerGoalIds: currentIds,
    heP1AddedGoalBindings: heP1Present.map(binding),
    addedGoalBindings: w1ArrowConsumerIds.map(goalId => {
      const goal = goals.get(goalId)
      assert(goal && goal.type !== 'cluster', `Missing reviewed W1 arrow consumer ${goalId}`)
      const nativeSourceFingerprint = fingerprintSemanticKindSourceGoal(goal)
      assert.equal(ledger.decisions.find((decision: any) => decision.goalId === goalId).sourceFingerprint,
        nativeSourceFingerprint, `Current W1 arrow consumer source fingerprint differs: ${goalId}`)
      return {goalId, canonicalGoalJsonStringifySha256: arrowDigest(JSON.stringify(goal)), nativeSourceFingerprint}
    }),
    ledger: {path: arrowLedgerPath, sha256: arrowDigest(readFileSync(resolve(root, arrowLedgerPath))),
      jsonStringifySha256: arrowDigest(JSON.stringify(ledger))},
  }
}

function reviewedPhysicsArrowConsumers(root: string, catalog: any[], ledger: any): string[] {
  const receipt = JSON.parse(readFileSync(resolve(root, arrowConsumerSuccessorPath(root)), 'utf8'))
  const actual = buildPhysicsArrowConsumerSuccessor(root, catalog, ledger)
  assert.deepEqual(actual, receipt, 'Current reviewed arrow consumer successor is stale')
  return actual.consumerGoalIds
}

export function compareNativeUnitPaths(a: any[], b: any[], edges: Map<string, string[]>): string {
  if (!a || !b) return 'not-visible'
  let i = 0
  while (i < Math.min(a.length, b.length) && a[i].id === b[i].id) i++
  if (i === Math.min(a.length, b.length)) return 'same-path'
  if (a[i].kind !== 'unit' && b[i].kind !== 'unit') return 'same-unit'
  const reaches = (start: string, end: string) => {
    const seen = new Set<string>(), queue = [start]
    for (let j = 0; j < queue.length; j++) {
      if (queue[j] === end) return true
      if (seen.has(queue[j])) continue
      seen.add(queue[j]); queue.push(...edges.get(queue[j]) ?? [])
    }
    return false
  }
  if (reaches(a[i].id, b[i].id)) return 'earlier-unit'
  if (reaches(b[i].id, a[i].id)) return 'later-unit'
  return 'unordered-units'
}

export function measurePhysicsArrowRoutes(root: string, options: {
  viewFiles?: string[], mutateView?: (view: any) => any, mutateCatalog?: (catalog: any[]) => any[], consumerIds?: string[]
} = {}) {
  const read = (p: string) => JSON.parse(readFileSync(resolve(root, p), 'utf8'))
  const decisions = read(`${routeEvidenceDirectory}/source-decisions.actual.json`)
  const catalogDirectory = 'curricula/DE/Gymnasium/canonical'
  let catalog = readdirSync(resolve(root, catalogDirectory)).filter(n => n.endsWith('.json')).sort().map(n => read(`${catalogDirectory}/${n}`))
  if (options.mutateCatalog) catalog = options.mutateCatalog(structuredClone(catalog))
  // K4 left the course without a Land on 26 December 2026. The closing task of the block that teaches the arrows examines them there.
  const closingTask: string = read('scripts/config/canonical-course-physik.json').blocks
    .find((block: any) => block.goalIds.includes(arrowId)).taskId
  const source = prepareLandscapeEntries(catalog)
  const goals = new Map<string, any>(source.flatMap(e => e.goals.map(g => [g.id, g] as const)))
  const roots = new Map(catalog.map(d => [d.landscapeId, d.goals.find((g: any) => (g.tags ?? []).includes('root'))?.id]))
  const ledger = read('curricula/DE/Gymnasium/quality/release-model/physik.semantic-kinds.json')
  // Read the single current semantic decision, rather than a parallel marker list.
  const consumers = reviewedPhysicsArrowConsumers(root, catalog, ledger)
  if (options.consumerIds) assert.deepEqual(options.consumerIds, consumers, 'An override must retain the exact reviewed arrow consumer cohort')
  const resolver = createLearnerRequirementResolver(goals, goals, () => undefined)
  const requirements = new Map<string, string[]>([...goals].filter(([, g]) => g.type !== 'cluster' && !g.contains.length).map(([id]) => [id, [...new Set(resolver.directRequirementContext(id).flatMap(c => c.sourceGoalIds))]]))
  const prerequisitePaths = (seed: Set<string>) => {
    const paths = new Map<string, string[]>([...seed].map(id => [id, [id]])), queue = [...seed]
    for (let i = 0; i < queue.length; i++) for (const raw of requirements.get(queue[i]) ?? []) {
      const id = raw.split(':').at(-1)
      if (!goals.has(id)) throw Error('Unresolved actual prerequisite ' + raw)
      if (!paths.has(id)) { paths.set(id, [...paths.get(queue[i])!, id]); queue.push(id) }
    }
    return paths
  }
  const rows = (options.viewFiles ?? decisions.views.map((r: any) => r.file)).map((file: string) => {
    let view = read(`curricula/DE/Gymnasium/composition-views/physik/${file}`)
    if (options.mutateView) view = options.mutateView(structuredClone(view))
    const expected = decisions.views.find((r: any) => r.viewId === view.viewId)
    if (!expected) throw Error('Missing reviewed source route ' + view.viewId)
    const roles = collectCompositionProjectionRoleGoalIds(view.rootNodes, goals, roots)
    const filters = [view.scope.courseProfile, view.scope.jurisdiction, view.scope.durationModel].filter(Boolean)
    const seed = new Set<string>([...roles.targetGoalIds].filter(id => {
      const goal = goals.get(id)
      return goal && goal.type !== 'cluster' && !goal.contains.length && goalMatchesFilters(goal, filters)
    }))
    const paths = prerequisitePaths(seed)
    const remaining = new Set(paths.keys()), frontier = new Map<string, number>()
    let layer = 0
    while (remaining.size) {
      const ready = [...remaining].filter(id => (requirements.get(id) ?? []).every(p => frontier.has(p)))
      if (!ready.length) throw Error('Cyclic or unresolved actual native frontier ' + view.viewId)
      for (const id of ready) { remaining.delete(id); frontier.set(id, layer) }
      layer++
    }
    const personal = source.map(e => ({...e, meta: {...e.meta, personalCurriculumProjection: {
      revision: 'atomic-prerequisite-learning-v1' as const, rootLandscapeId: 'a0e13c56-c25f-4742-9272-3a1a603ee52e',
      scopeRevision: 'physics-directed-quantity-arrows-20261126-current',
      seedAtomicGoalIds: e.goals.filter(g => seed.has(g.id)).map(g => g.id),
      targetGoalIds: e.goals.filter(g => paths.has(g.id)).map(g => g.id),
      requiredByPaths: Object.fromEntries(e.goals.filter(g => paths.has(g.id) && !seed.has(g.id)).map(g => [g.id, paths.get(g.id)!])),
    }}}))
    const runtimeSource = source.filter(e => e.meta.landscapeId === view.landscapeId || e.goals.some(g => paths.has(g.id))).map(e => e.meta.landscapeId === view.landscapeId ? e : {...e, goals: e.goals.filter(g => paths.has(g.id))})
    const composed = normalizeLearnerProjectedEntries(applyCompositionViewProjection(runtimeSource, view))
    const actual = applyPersonalCurriculumProjection(composed, personal)
    const index = new Map(actual.flatMap(e => e.goals.map(g => [g.id, g] as const)))
    const nav = buildLearnerNavigationProjection(index, buildDirectChildrenMap(index))
    const tree = {rootGoals: [...nav.navigationGoals.values()].filter(g => (g.tags ?? []).includes('root') && g.contains.length),
      goalIndexAll: nav.navigationGoals, canonicalGoalIndexAll: goals, visibleGoalIds: new Set(nav.navigationGoals.keys()),
      visibleChildrenByParent: nav.childrenByParent, landscapeSources: actual}
    const preview = deriveLearnerUnitMapPreview(tree)
    const unitMap = buildLearnerUnitMapProjection({...tree, units: preview.units, after: preview.after, memberUnits: preview.memberUnits})
    const edges = new Map<string, string[]>()
    for (const relations of Object.values(unitMap.scopeRelations ?? {})) for (const relation of relations) if (relation.unitOrder === 'declared') edges.set(relation.source, [...edges.get(relation.source) ?? [], relation.target])
    const timing = (id: string) => unitMap.entryPaths?.[id]?.map(key => ({id: key, title: unitMap.entries[key]?.title, kind: unitMap.entries[key]?.kind})) ?? null
    const arrowTiming = timing(arrowId)
    const uses = consumers.filter(id => paths.has(id)).map(goalId => ({goalId,
      role: seed.has(goalId) ? 'target' : 'requiredPreparation',
      frontier: frontier.get(goalId),
      pathToArrow: prerequisitePaths(new Set([goalId])).get(arrowId) ?? null,
      nativeUnitPath: timing(goalId), calendar: compareNativeUnitPaths(arrowTiming!, timing(goalId)!, edges)}))
    const arrowRole = roles.targetGoalIds.has(arrowId) ? 'target' : roles.prerequisiteOnlyGoalIds.has(arrowId) ? 'prerequisiteOnly' : 'absent'
    const roleOf = (id: string) => roles.targetGoalIds.has(id) ? 'target' : roles.prerequisiteOnlyGoalIds.has(id) ? 'prerequisiteOnly' : 'absent'
    const k4Role = roleOf(k4Id)
    const withoutK4 = isNationalCourseView(view) && withdrawnNationalTasks.has(k4Id)
    return {file, viewId: view.viewId, scope: view.scope, expectedRole: expected.projectionRole, arrowRole, k4Role,
      ...(withoutK4 ? {closingTaskIsOffered: roleOf(closingTask) === 'target' && seed.has(closingTask) && !!timing(closingTask)} : {}),
      arrowInLearningBasis: paths.has(arrowId), arrowVisible: !!arrowTiming, arrowFrontier: frontier.get(arrowId), nativeRequirementResolver: true,
      k4Visible: !!timing(k4Id), k4OperationalTarget: seed.has(k4Id),
      arrowNativeUnitPath: arrowTiming, k4NativeUnitPath: timing(k4Id), consumers: uses,
      declaredUnitOrder: [...edges].flatMap(([source, targets]) => targets.map(target => ({source, target}))),
      findings: unitMap.findings.filter(f => ['unknownUnit', 'afterNotSiblings', 'contradictoryAfter', 'selfAfter'].includes(f.kind)),
    }
  })
  const violations = rows.flatMap(row => [
    ...(row.arrowRole !== row.expectedRole ? [{viewId: row.viewId, kind: 'wrong-role'}] : []),
    ...(!row.arrowVisible || !row.arrowInLearningBasis ? [{viewId: row.viewId, kind: 'missing-arrow-acquisition'}] : []),
    ...(row.closingTaskIsOffered === undefined
      ? ((row.expectedRole === 'target') !== (row.k4Role === 'target' && row.k4OperationalTarget && row.k4Visible) || (row.expectedRole !== 'target' && (row.k4Role !== 'absent' || row.k4Visible)) ? [{viewId: row.viewId, kind: 'wrong-k4-exposure'}] : [])
      : [...(row.k4Role !== 'absent' || row.k4Visible ? [{viewId: row.viewId, kind: 'wrong-k4-exposure'}] : []),
        ...((row.expectedRole === 'target') !== row.closingTaskIsOffered ? [{viewId: row.viewId, kind: 'missing-closing-task'}] : [])]),
    ...row.consumers.filter(r => r.pathToArrow && !(row.arrowFrontier! < r.frontier!)).map(r => ({viewId: row.viewId, goalId: r.goalId, kind: 'unguarded-native-frontier'})),
    ...row.consumers.filter(r => !r.pathToArrow).map(r => ({viewId: row.viewId, goalId: r.goalId, kind: 'broken-arrow-path'})),
    ...row.consumers.filter(r => ['later-unit', 'not-visible'].includes(r.calendar)).map(r => ({viewId: row.viewId, goalId: r.goalId, kind: 'late-arrow-place'})),
    ...row.findings.map(f => ({viewId: row.viewId, kind: 'invalid-native-unit-order', finding: f})),
  ])
  return {schema: 'physics-arrow-native-route-audit-v1', method: 'Actual eligible authored seeds and complete prerequisite closure; composition, Personal Curriculum, navigation, and native unit map projections. The production requirement resolver supplies direct atomic demand; independent Kahn frontier layers confirm A precedes every required current marked consumer, including preparation. Native calendar partial order and requires paths are separate facts.',
    consumerGoalIds: consumers, counts: {views: rows.length, lowerLandTargetViews: rows.filter(r => r.expectedRole === 'target' && (r.scope.jurisdiction ?? 'DE') !== 'DE').length,
      ownNationalLowerTargetViews: rows.filter(r => r.expectedRole === 'target' && (r.scope.jurisdiction ?? 'DE') === 'DE').length,
      preparationViews: rows.filter(r => r.expectedRole === 'prerequisiteOnly').length,
      consumers: rows.reduce((n, r) => n + r.consumers.length, 0), unorderedConsumers: rows.flatMap(r => r.consumers).filter(r => r.calendar === 'unordered-units').length,
      violations: violations.length}, violations, views: rows,
    boundaries: ['All inputs are synthetic selections of the actual authored offers; no learner state is created or changed.', 'Unordered native units remain explicitly unordered; actual prerequisite paths protect their frontiers.', 'Official lower-stage target authority, own early acquisition place, and own upper-stage preparation are recorded separately.']}
}
