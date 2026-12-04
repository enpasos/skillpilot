// SPDX-License-Identifier: Apache-2.0
// Units of a Gymnasium subject delivered without a view: its catalog clusters (rule of 3 December 2026,
// app/src/utils/catalogUnitsByRule.ts). Asserts the shared fixture (contracts/composition-view/v1.4/examples/catalog-units,
// expected-catalog-units.json, which the backend asserts too) on the rule's pure functions, on the learner's tree, sorted
// tree and map as the Cockpit builds them, and on the unit validator and its report; that a subject with a view keeps
// its view and that the rule's input and every stored field stay as they are; and the real catalogs: every Gymnasium
// subject gets one place per goal and complete units, Englisch and Chinesisch in numbers, the linear algebra course and
// the overview never; and the review findings of 3 December 2026 on the real catalogs and views: no units for a subject
// that only supplies prerequisites (F4a), a focus on a catalog unit follows the moved tasks (F6), a presentation folder
// gives no unit and an atom no root reaches is a level 2 finding (F7); and a learner of the upper stage without a stored
// course gets tree, map and focus picker of the catalog units, as the backend delivers them (decision of 4 December 2026).
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { prepareLandscapeEntries, type LandscapeEntry } from '../src/hooks/useLandscapes'
import type { SkillLandscape } from '../src/landscapeTypes'
import { MOVED_TASK_RANK, type UiGoal } from '../src/goalTypes'
import { normalizeCompositionView } from '../src/utils/authoring/compositionViewAuthoring'
import {
  applyCatalogUnitsByRule, catalogOnePlace, catalogUnitsApply, catalogUnitsViewId, isCatalogUnitByRule, placeCatalogUnitsByRule,
  placeLearnerTreeUnits, projectCatalogUnits, selectCatalogUnitLandscapeIds, shownCatalogClustersAbove,
} from '../src/utils/catalogUnitsByRule'
import {
  applyCompositionViewProjection, applyPersonalCurriculumProjection, deriveRuntimeCompositionScope, isLearnerViewCandidate,
  isPersonalCurriculumSubjectSelected, planLearnerCompositionRequest, resolveLearnerCompositionRequest,
} from '../src/utils/compositionViewRuntime'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../src/utils/curriculumDisplay'
import {
  compareLearnerCompositionScopeMatches, normalizeLearnerCompositionScope, scoreLearnerCompositionScope,
} from '../src/utils/learnerCompositionScopeMatching'
import { deriveLearnerUnitMapPreview, learnerUnitMapSubjectIds } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildLearnerUnitMapProjection } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildSortedChildrenMap } from '../src/utils/learnerNavigation/treeSiblingOrder'
import { buildLearnerNavigationProjection, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { countTasksExaminingNothing, countTaskUnitPlacement, materialBindsUnit, placeTasksInLearnerTree, shownSectionsAbove } from '../src/utils/taskUnitPlacement'
import { buildCanonicalFocusScope, buildGoalContainsClosure } from '../src/utils/plannedScope'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { UnitGraph } from './lib/learningUnitContracts'
import {
  catalogAtomsNoRootReaches, checkViewLearningUnits, projectCatalogUnitsWithoutView, projectSourceViewUnits, repositoryUnitMaterials,
} from './lib/viewLearningUnits'
import { buildViewUnitFindingsReport, catalogScopes, formatCatalogUnitsSummary } from './lib/viewUnitFindingsReport'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const FIXTURE = 'contracts/composition-view/v1.4/examples/catalog-units'
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
type ExpectedUnit = { id: string; parentUnitId: string | null; children?: string[]; ownGoals: string[]; opening: string | null
  label?: string; labelEn?: string | null }
type ExpectedTask = { rule: string; section: string | null; unit: string | null; examines: string[] }
type ExpectedCase = {
  id: string; scope: Record<string, string>; view: string | null; ruleApplies: boolean; units: ExpectedUnit[]
  secondPlaces?: Array<{ goal: string; kept: string; dropped: string[]; by: string; cluster: boolean }>
  emptiedClusters?: string[]; emptiedSections?: string[]; notShownInCockpit?: string[]; shownSectionAbove?: Record<string, string | null>
  tasks?: Record<string, ExpectedTask>
  counts?: Record<string, number>; rootChildren?: string[]; findings?: Array<{ level: number; rule: string; unitId: string | null; goalId?: string }>
}
const expected = read(`${FIXTURE}/expected-catalog-units.json`) as { subject: string; goals: Record<string, string>; cases: ExpectedCase[] }
const subject = read(`${FIXTURE}/${expected.subject}`) as SkillLandscape
const G = expected.goals
const keyOf = new Map(Object.entries(G).map(([key, id]) => [id, key]))
const keys = (ids: Iterable<string>) => [...ids].map(id => keyOf.get(id) ?? id)
const noView = expected.cases.find(item => item.ruleApplies)!
const withView = expected.cases.find(item => !item.ruleApplies)!
const viewId = catalogUnitsViewId(subject.landscapeId)
const graph = new UnitGraph([subject as never])
const sortedObject = <T>(value: Record<string, T>) => Object.fromEntries(Object.entries(value).sort(([left], [right]) => left < right ? -1 : 1))

/** A goal without its place in the tree (`contains`, and `extendedData` with its marks). */
const withoutPlace = (goal: UiGoal): Partial<UiGoal> => {
  const copy: Partial<UiGoal> = { ...goal }
  delete copy.contains
  delete copy.extendedData
  delete copy[MOVED_TASK_RANK]
  return copy
}

/** The learner's tree of a subject delivered without a view, as the Cockpit builds it (`useAppCore`), with its map. */
function learnerTree(landscape: SkillLandscape = subject) {
  const canonical = prepareLandscapeEntries([structuredClone(landscape)])
  const ids = selectCatalogUnitLandscapeIds(canonical, [landscape.landscapeId], {}, [landscape.landscapeId])
  const normalized = normalizeLearnerProjectedEntries(canonical, entry => ids.includes(entry.meta.landscapeId))
  const before = structuredClone(normalized)
  assert.deepEqual(ids, [landscape.landscapeId], `${landscape.title}: delivered without a view, the rule applies`)
  const ruled = placeCatalogUnitsByRule(normalized, { landscapeIds: ids })
  assert.deepEqual(normalized, before, `${landscape.title}: the rule never changes its input`)
  // The Cockpit's task rule, with the learning materials it is built with (no material binds a cluster by rule).
  const placed = placeTasksInLearnerTree(ruled.entries, { canonicalGoals: canonical.flatMap(entry => entry.goals) })
  const goals = new Map(placed.entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const { childrenByParent, navigationGoals } = buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
  const rootGoals = [...navigationGoals.values()].filter(goal => goal.tags?.includes('root'))
  const visibleGoalIds = new Set<string>()
  const visit = (id: string) => {
    if (visibleGoalIds.has(id)) return
    visibleGoalIds.add(id)
    for (const child of childrenByParent.get(id) ?? []) visit(child)
  }
  rootGoals.forEach(goal => visit(goal.id))
  const input = { rootGoals, goalIndexAll: navigationGoals, visibleGoalIds, visibleChildrenByParent: childrenByParent, language: 'de' as const,
    canonicalGoalIndexAll: new Map(canonical.flatMap(entry => entry.goals).map(goal => [goal.id, goal])), materials: [] }
  const preview = deriveLearnerUnitMapPreview({ ...input, landscapeSources: canonical })
  const map = buildLearnerUnitMapProjection({ ...input, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
  const shown = buildSortedChildrenMap(new Map([...childrenByParent].map(([id, children]) => [id, [...children]])), navigationGoals, 'learner',
    map, [])
  return { canonical, normalized, ruled, placed, goals, navigationGoals, shown, map, preview, visibleGoalIds }
}

// 1. Rule 2 alone, on the delivered catalog: the second places and the clusters they leave without children.
{
  const goals = new Map(subject.goals.map(goal => [goal.id, goal]))
  const tree = catalogOnePlace([G.R], id => goals.get(id)?.contains ?? [], id => goals.get(id)?.type === 'cluster')
  assert.deepEqual(tree.secondPlaces.map(place => ({ goal: keyOf.get(place.goalId), kept: keyOf.get(place.keptParentId),
    dropped: keys(place.droppedParentIds), by: place.by, cluster: place.cluster })), noView.secondPlaces, 'rule 2: second places')
  assert.deepEqual(keys(tree.emptiedClusterIds), noView.emptiedClusters, 'rule 2: clusters left without children')
  assert.equal(tree.order[0], G.R, 'catalog order starts at the root')
  assert.equal(new Set(tree.order).size, subject.goals.length, 'every goal and cluster has a place in catalog order')
}

// 2. The learner's tree of the case without a view, as the Cockpit builds it.
{
  const { canonical, ruled, placed, goals, shown, map, preview, visibleGoalIds } = learnerTree()
  const rule = ruled.catalogs.get(subject.landscapeId)!
  assert.equal(rule.viewId, viewId)
  const name = (id: string) => goals.get(id)?.type === 'cluster' && !isCatalogUnitByRule(goals.get(id))
    ? `cluster:${keyOf.get(id)}` : isCatalogUnitByRule(goals.get(id)) && noView.units.some(unit => G[unit.id] === id) ? `unit:${keyOf.get(id)}`
      : keyOf.get(id) ?? id
  // Rule 1: the marks. Every cluster of the one-place tree is a section of the units by rule, with its English title.
  for (const goal of subject.goals.filter(item => item.type === 'cluster')) {
    const marked = ruled.entries[0].goals.find(item => item.id === goal.id)!
    const emptied = noView.emptiedClusters!.includes(keyOf.get(goal.id)!)
    assert.equal(isCatalogUnitByRule(marked), !emptied, `${goal.title}: marked as a section unless rule 2 left it without children`)
    if (emptied) continue
    assert.deepEqual([marked.extendedData?.compositionViewId, marked.extendedData?.compositionAnchorNodeId, marked.extendedData?.compositionLabelEn],
      [viewId, goal.id, (goal as { titleEn?: string }).titleEn], `${goal.title}: mark, node ID and English label`)
  }
  // Rule 3: the task rule's decisions, its counts and the sections it leaves without a goal.
  const placement = placed.placements.get(viewId)!
  assert(placement, 'the task rule reads the clusters as sections')
  assert.deepEqual(sortedObject(Object.fromEntries([...placement.tasks].map(([taskId, place]) => [keyOf.get(taskId) ?? taskId,
    { rule: place.rule, section: keyOf.get(place.sectionId ?? '') ?? null, unit: keyOf.get(place.unitId ?? '') ?? null,
      examines: keys(place.examinedGoalIds).sort() }]))), sortedObject(noView.tasks!), 'rule 3: the decisions')
  assert.deepEqual(countTaskUnitPlacement(placement), noView.counts, 'rule 3: counts')
  assert.deepEqual(keys(placement.removedSectionGoalIds).sort(), noView.emptiedSections, 'rule 3: sections left without a goal')
  // Decision R8: the count of tasks that stay in a unit with goals and examine nothing (none in the fixture).
  assert.equal(countTasksExaminingNothing(placement), 0, 'R8: no task that stays examines nothing')
  // Decision R10: a moved task carries its place among the moved tasks as the runtime symbol only, never as authored data.
  for (const [, taskIds] of placement.movedInto) {
    taskIds.forEach((taskId, rank) => {
      assert.equal(goals.get(taskId)![MOVED_TASK_RANK], rank, `R10: ${name(taskId)} carries its runtime rank`)
      assert(!('movedTaskOrder' in (goals.get(taskId)!.extendedData ?? {})), `R10: ${name(taskId)} carries no rank in extendedData`)
    })
  }
  // The units, read by the one projection of the views, in tree order.
  const projection = projectCatalogUnits(goals, subject.landscapeId)
  assert.deepEqual(projection.units.map(unit => ({ id: keyOf.get(unit.id), parentUnitId: keyOf.get(unit.parentUnitId ?? '') ?? null,
    ownGoals: keys(unit.ownGoalIds).sort(), opening: keyOf.get(unit.openingGoalId ?? '') ?? null, label: unit.label, labelEn: unit.labelEn ?? null })),
  noView.units.map(unit => ({ id: unit.id, parentUnitId: unit.parentUnitId, ownGoals: unit.ownGoals, opening: unit.opening, label: unit.label,
    labelEn: unit.labelEn })), 'units after the three rules')
  for (const unit of projection.units) assert.equal(unit.goalId, unit.id, `${unit.label}: the unit's ID is the cluster's goal ID`)
  assert.deepEqual(projection.goalIdsOutsideUnits, [], 'coverage is complete by construction')
  assert.equal(projection.coverage, 'complete')
  assert.deepEqual(projection.findings.filter(finding => finding.level === 1), [], 'no level 1 finding')
  // The Cockpit shows each unit's children without the clusters that hold no goal (a display rule of the Cockpit).
  const hidden = new Set(noView.notShownInCockpit!.map(key => `cluster:${key}`))
  for (const unit of noView.units) {
    assert.deepEqual(goals.get(G[unit.id])!.contains.map(name), unit.children!.filter(child => !hidden.has(child)), `${unit.id}: children in tree order`)
  }
  const top = [...goals.values()].filter(goal => goal.tags?.includes('root')).map(goal => goal.id)
  assert.deepEqual(top.map(name), noView.rootChildren, 'top level')
  for (const key of noView.notShownInCockpit!) {
    assert(goals.has(G[key]), `${key}: stays addressable`)
    assert(!visibleGoalIds.has(G[key]), `${key}: not shown`)
  }
  // Decision R13: a focus on a cluster the Cockpit does not show displays the nearest shown cluster above it.
  const shownAbove = shownCatalogClustersAbove(ruled.catalogs, shownSectionsAbove(placed))
  assert.deepEqual(sortedObject(Object.fromEntries([...shownAbove].map(([id, above]) => [keyOf.get(id) ?? id, above === null ? null : keyOf.get(above) ?? above]))),
    sortedObject(noView.shownSectionAbove!), 'R13: the shown section above')
  for (const above of shownAbove.values()) assert(above === null || visibleGoalIds.has(above), 'R13: the section above is shown')
  // Every goal stays in the goal list with its ID, requires and fields; only places and the marks change.
  const canonicalGoals = new Map(canonical.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  assert.deepEqual([...goals.keys()].sort(), [...canonicalGoals.keys()].sort(), 'no goal leaves the goal list')
  const moved = new Set([...placement.movedInto.values()].flat())
  for (const [id, goal] of goals) {
    const before = canonicalGoals.get(id)!
    assert.deepEqual(withoutPlace(goal), withoutPlace(before), `fields of ${name(id)}`)
    if (!moved.has(id) && !rule.sectionIds.includes(id)) assert.deepEqual(goal.extendedData, before.extendedData, `extendedData of ${name(id)}`)
  }
  // The sorted tree: each board in the order of boardOrder.ts, ties in catalog order. The own goals of T1 and T4 that no
  // child unit needs close the board after the child unit (K1, KD); S2's cycle between T3 and T4 keeps the catalog order.
  const sortedOrder: Record<string, string[]> = {}
  for (const unit of noView.units) {
    const list = (shown.get(G[unit.id]) ?? []).map(name)
    assert.deepEqual([...list].sort(), unit.children!.filter(child => !hidden.has(child)).sort(), `${unit.id}: the sorted tree shows the children`)
    if (unit.opening) assert.equal(list[0], unit.opening, `${unit.id}: the opening comes first`)
    const movedHere = unit.children!.filter(child => noView.tasks![child]?.rule === 'moves')
    assert.deepEqual(list.slice(list.length - movedHere.length), movedHere, `${unit.id}: moved tasks come last`)
    sortedOrder[unit.id] = list
  }
  assert.deepEqual(sortedOrder, Object.fromEntries(noView.units.map(unit => [unit.id, unit.id === 'T1' ? ['O1', 'unit:K1', 'G11', 'TU1']
    : unit.id === 'T4' ? ['O4', 'unit:KD', 'G41', 'G42', 'T4A'] : unit.children!.filter(child => !hidden.has(child))])), 'the sorted tree')
  // The learner map: the subject qualifies by its derived complete coverage; each unit is a board with the tree's children.
  assert(learnerUnitMapSubjectIds(canonical, goals).includes(subject.landscapeId), 'the subject qualifies for the learner map')
  assert.deepEqual(map.findings, [], 'map findings')
  assert.deepEqual([...preview.units.keys()].map(id => keyOf.get(id)).sort(), noView.units.map(unit => unit.id).sort(), 'map units')
  for (const unit of noView.units) {
    const identity = preview.units.get(G[unit.id])!
    assert.equal(identity.key, `${subject.landscapeId}:${viewId}:${G[unit.id]}`, `${unit.id}: map key`)
    assert.equal(identity.openingGoalId, unit.opening ? G[unit.opening] : undefined, `${unit.id}: map opening`)
    assert.deepEqual((map.entries[G[unit.id]]?.children ?? []).map(name).sort(), unit.children!.filter(child => !hidden.has(child)).sort(),
      `${unit.id}: map board equals the tree`)
  }
  // Idempotent: the rule on its own result changes nothing.
  assert.deepEqual(applyCatalogUnitsByRule(ruled.entries), ruled.entries, 'idempotent')
}

// 3. The validator and its report: the configuration catalog:<subject>, its findings, counts and the rule's numbers.
{
  const check = checkViewLearningUnits([], new Map([[subject.landscapeId, subject]]), graph, undefined,
    { catalogs: [{ subject: 'fixture', landscape: subject }] })
  assert.deepEqual(check.configurations.map(item => [item.label, item.viewIds, item.selections]), [['catalog:fixture', [viewId], ['catalog']]])
  const findings = check.report.filter(finding => finding.configuration === 'catalog:fixture').map(finding => ({ level: finding.level,
    rule: finding.rule, unitId: keyOf.get(finding.unitId ?? '') ?? null, ...(finding.goalId ? { goalId: keyOf.get(finding.goalId) } : {}) }))
  const order = (items: readonly object[]) => items.map(item => JSON.stringify(item)).sort()
  assert.deepEqual(order(findings), order(noView.findings!), 'the findings of levels 1 to 3')
  const projected = projectCatalogUnitsWithoutView(subject, { graph })!
  assert.deepEqual(check.configurations[0].projection, projected.learner, 'the validator reads the Cockpit\'s projection')
  const view = read(`${FIXTURE}/${withView.view}`) as Record<string, unknown>
  const scopes = catalogScopes(subject.landscapeId, [view])
  assert.deepEqual(scopes, { total: 48, withView: 1, withoutView: 47 }, 'one combination of Land and stage has a view')
  const report = buildViewUnitFindingsReport(check, [], graph, new Map([[subject.landscapeId, scopes]]))
  assert.equal(report.schemaVersion, 3)
  assert.deepEqual(report.views, [], 'a catalog is no view row')
  const [row] = report.catalogs
  assert.deepEqual([row.subject, row.configuration, row.reachesFallback, row.units, row.unitsOwningGoals, row.unitsAboveEight, row.unitsWithOpening,
    row.targetsOutsideUnits, row.removedSections, row.secondPlaces, row.emptiedClusters, row.findings.level1, row.findings.level2],
  ['fixture', 'catalog:fixture', true, 11, 7, 1, 5, 0, 1, { lowest: 2, first: 2, clusters: 1 }, 1, 0, 5])
  assert.deepEqual(report.findings['catalog:fixture'].length, noView.findings!.length)
  assert.match(formatCatalogUnitsSummary(report), /^subject \(no view\)/u)
}

// 4. A subject with a view keeps its view: the rule does not apply, the view's sections are the units, no goal is marked.
{
  const view = read(`${FIXTURE}/${withView.view}`) as Record<string, unknown> & { viewId: string; landscapeId: string }
  assert.deepEqual(view.scope, withView.scope)
  const canonical = prepareLandscapeEntries([structuredClone(subject)])
  assert.deepEqual(selectCatalogUnitLandscapeIds(canonical, [subject.landscapeId], { [subject.landscapeId]: view }, [subject.landscapeId]), [],
    'a matched view wins')
  assert.deepEqual(selectCatalogUnitLandscapeIds(canonical, [], {}, [subject.landscapeId]), [], 'loading or a failed lookup: no fallback')
  assert.deepEqual(selectCatalogUnitLandscapeIds(canonical, [subject.landscapeId], {}, []), [], 'a subject the learner did not select: no units')
  const viewed = normalizeLearnerProjectedEntries(applyCompositionViewProjection(canonical, view))
  assert.deepEqual(applyCatalogUnitsByRule(viewed, { landscapeIds: [] }), viewed, 'the tree of a view is unchanged')
  assert(!viewed.flatMap(entry => entry.goals).some(isCatalogUnitByRule), 'no goal of a view carries the mark')
  const units = projectSourceViewUnits(subject, view)
  assert.deepEqual(units.units.map(unit => ({ id: unit.id, parentUnitId: unit.parentUnitId ?? null, ownGoals: keys(unit.ownGoalIds).sort(),
    opening: keyOf.get(unit.openingGoalId ?? '') ?? null })), withView.units, 'the view\'s units')
}

const reworkCounts = { unitsWithMovedTasks: 0, titleOrderDiffers: 0, notShown: 0 }
const f4a = { preparation: 0, mathematicsInPreparation: 0 }

// 5. Where the rule never applies: the overview, a course with units of its own, a landscape outside the Gymnasium.
{
  const canonicalDir = resolve(root, 'curricula/DE/Gymnasium/canonical')
  const files = readdirSync(canonicalDir).filter(file => file.endsWith('.json') && !/_deck/u.test(file)).sort()
  const catalogs = files.map(file => JSON.parse(readFileSync(resolve(canonicalDir, file), 'utf8')) as SkillLandscape)
  assert.deepEqual(catalogs.filter(catalog => catalogUnitsApply(catalog)).length, 20, 'the 20 Gymnasium subjects')
  assert(!catalogUnitsApply(catalogs.find(catalog => catalog.frameworkId === 'canonical-gymnasium-overview')), 'the overview')
  // The course's own folder is listed, never `curricula/` as a whole: the sealed evidence capsules under `quality/` hold
  // directory links back into the live tree, and a recursive listing follows them without end in a complete checkout.
  const courseDir = resolve(root, 'curricula/US/MIT_OCW/18.06-aligned/json')
  const linearAlgebra = readdirSync(courseDir).filter(file => file.endsWith('.json') && !/_deck/iu.test(file)).sort()
    .map(file => JSON.parse(readFileSync(resolve(courseDir, file), 'utf8')) as SkillLandscape)
    .filter(landscape => Array.isArray(landscape.goals) && landscape.landscapeId)
  assert(linearAlgebra.length > 0, 'the linear algebra course is in the repository')
  for (const course of linearAlgebra) {
    assert(!catalogUnitsApply(course), `${course.title}: the rule never applies to a course with units of its own`)
    const entries = prepareLandscapeEntries([structuredClone(course)])
    assert.deepEqual(applyCatalogUnitsByRule(entries), entries, `${course.title}: unchanged`)
  }

  // 6. Every Gymnasium subject: one place for every goal and cluster, complete units, no level 1 finding; the rework
  // decisions R2, R5, R10 and R13 of 3 December 2026 on the real catalogs.
  const materials = repositoryUnitMaterials()
  for (const catalog of catalogs.filter(item => catalogUnitsApply(item))) {
    const { goals, ruled, placed, visibleGoalIds, canonical } = learnerTree(catalog)
    const rule = ruled.catalogs.get(catalog.landscapeId)!
    const projection = projectCatalogUnits(goals, catalog.landscapeId)
    const parents = new Map<string, string[]>()
    const seen = new Set<string>()
    const walk = (id: string) => {
      if (seen.has(id)) return
      seen.add(id)
      for (const child of goals.get(id)?.contains ?? []) {
        parents.set(child, [...parents.get(child) ?? [], id])
        walk(child)
      }
    }
    rule.rootIds.forEach(walk)
    assert.deepEqual([...parents].filter(([, places]) => places.length > 1), [], `${catalog.title}: one place for every goal and cluster`)
    // No legacy phase hint prunes a catalog delivered without a view: the learner's tree reaches every atomic goal that the
    // delivered catalog reaches from its root, as the backend's tree does (before the exemption the Cockpit hid 44 goals
    // of Mathematik, Wirtschaft and Chemie).
    const delivered = new Map(canonical.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
    const reached = new Set<string>()
    const reach = (id: string) => {
      if (reached.has(id)) return
      reached.add(id)
      for (const child of delivered.get(id)?.contains ?? []) if (delivered.has(child)) reach(child)
    }
    rule.rootIds.forEach(reach)
    assert.deepEqual([...reached].filter(id => !delivered.get(id)!.contains.length && !seen.has(id)), [],
      `${catalog.title}: the phase filter hides no goal`)
    assert(projection.units.length > 0 && projection.coverage === 'complete', `${catalog.title}: complete units`)
    assert.deepEqual(projection.goalIdsOutsideUnits, [], `${catalog.title}: no target outside the units`)
    assert.deepEqual(projection.findings.filter(finding => finding.level === 1).map(finding => finding.message), [], `${catalog.title}: no level 1 finding`)
    assert(placed.placements.has(rule.viewId) || !placed.placements.size, `${catalog.title}: the task rule reads the clusters`)
    // R2: no unit of the tree delivered without a view is declared or bound by a learning material, so none needs a guard.
    assert.deepEqual(projection.units.filter(unit => unit.declaration || materialBindsUnit(materials, catalog.landscapeId, rule.viewId, unit.id))
      .map(unit => unit.id), [], `${catalog.title}: R2, no declared or bound unit`)
    // R5 and R10: several tasks moved into one unit keep the order of the learner's tree before the rule (depth first in
    // the order of contains), each with its runtime rank; no title order.
    const before = new Map(ruled.entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
    const treeOrder = new Map<string, number>()
    const visit = (id: string) => {
      if (treeOrder.has(id)) return
      treeOrder.set(id, treeOrder.size)
      for (const child of before.get(id)?.contains ?? []) visit(child)
    }
    rule.rootIds.forEach(visit)
    for (const [, taskIds] of placed.placements.get(rule.viewId)?.movedInto ?? []) {
      assert.deepEqual(taskIds, [...taskIds].sort((left, right) => treeOrder.get(left)! - treeOrder.get(right)!), `${catalog.title}: R5, tree order`)
      taskIds.forEach((taskId, rank) => assert.equal(goals.get(taskId)![MOVED_TASK_RANK], rank, `${catalog.title}: R10, runtime rank`))
      if (taskIds.length < 2) continue
      reworkCounts.unitsWithMovedTasks++
      const byTitle = [...taskIds].sort((left, right) => goals.get(left)!.title.localeCompare(goals.get(right)!.title))
      if (byTitle.some((taskId, index) => taskId !== taskIds[index])) reworkCounts.titleOrderDiffers++
    }
    // R13: a focus on any cluster the Cockpit does not show displays a shown cluster above it.
    const shownAbove = shownCatalogClustersAbove(ruled.catalogs, shownSectionsAbove(placed))
    for (const [id, above] of shownAbove) assert(above !== null && visibleGoalIds.has(above), `${catalog.title}: R13, ${id} reads as a shown cluster`)
    reworkCounts.notShown += shownAbove.size
  }
  assert(reworkCounts.titleOrderDiffers > 0, 'R5 is exercised: in some units the tree order differs from the title order')
  const byTitle = (name: string) => catalogs.find(catalog => (catalog as { subject?: string }).subject === name)!
  {
    // Englisch: five topics of the E-Phase and two of each Q phase are units; the exercise tasks move into the topic of
    // what they examine, four of five exercise clusters are left without a goal; the Abitur tasks close the subject.
    const { goals, placed, ruled } = learnerTree(byTitle('Englisch'))
    const rule = ruled.catalogs.get(byTitle('Englisch').landscapeId)!
    const projection = projectCatalogUnits(goals, byTitle('Englisch').landscapeId)
    const placement = placed.placements.get(rule.viewId)!
    assert.deepEqual([projection.units.length, projection.units.filter(unit => unit.ownGoalIds.length).length], [22, 22], 'Englisch: units')
    assert.deepEqual(countTaskUnitPlacement(placement), { stays: 0, closesUnitAbove: 7, moves: 7, staysNoExaminedGoal: 0, staysNoCommonUnit: 0 },
      'Englisch: tasks')
    assert.equal(placement.removedSectionGoalIds.filter(id => goals.get(id)?.title.startsWith('Übungen')).length, 4, 'Englisch: exercise clusters left empty')
    assert.deepEqual([rule.secondPlaces.length, rule.emptiedClusterIds.length], [0, 0], 'Englisch: no second place')
  }
  {
    // Chinesisch: its orientation goal lies under the subject and under the E-Phase, its ten exercise goals under a phase
    // and under that phase's "Übungen" cluster: each keeps the lowest place.
    const chinese = byTitle('Chinesisch')
    const { goals, ruled } = learnerTree(chinese)
    const rule = ruled.catalogs.get(chinese.landscapeId)!
    const placeOf = (id: string) => [...goals.values()].filter(goal => goal.contains.includes(id)).map(goal => goal.title)
    const why = chinese.goals.find(goal => goal.title.startsWith('Warum Chinesisch'))!
    assert.deepEqual(placeOf(why.id), ['E-Phase Chinesisch'], 'Chinesisch: the orientation goal opens the E-Phase')
    assert.deepEqual([rule.secondPlaces.length, rule.secondPlaces.filter(place => place.by === 'lowest').length, rule.emptiedClusterIds.length],
      [11, 11, 0], 'Chinesisch: eleven second places, the lowest wins each')
    for (const place of rule.secondPlaces.filter(item => item.goalId !== why.id)) {
      assert.deepEqual(placeOf(place.goalId).map(title => title.startsWith('Übungen')), [true], `Chinesisch: ${place.goalId} stays in its exercises`)
    }
  }
}

// The Gymnasium catalogs and views of the repository, and the view lookup as the dev server and the backend answer it for
// one view: the best scored view of the landscape, else 204 (null). The backend answers GK+LK with the merged pair; one of
// its two views stands for it here.
const gymnasiumCatalogs = readdirSync(resolve(root, 'curricula/DE/Gymnasium/canonical')).filter(file => file.endsWith('.json') && !/_deck/u.test(file))
  .sort().map(file => read(`curricula/DE/Gymnasium/canonical/${file}`) as SkillLandscape)
const gymnasiumSubject = (name: string) => gymnasiumCatalogs.find(catalog => (catalog as { subject?: string }).subject === name)!
const repositoryViews = readdirSync(resolve(root, 'curricula/DE/Gymnasium/composition-views'), { recursive: true }).map(String)
  .filter(file => file.endsWith('.view.json')).map(file => read(`curricula/DE/Gymnasium/composition-views/${file}`) as Record<string, unknown>)
const lookupView = (landscapeId: string, scope: Record<string, string | undefined> | null) => {
  if (!scope) return undefined
  const requested = normalizeLearnerCompositionScope(Object.fromEntries(Object.entries(scope).filter(([key]) => key !== 'landscapeId')))
  return repositoryViews.filter(view => view.landscapeId === landscapeId)
    .map(view => ({ view, score: scoreLearnerCompositionScope(view.scope as Record<string, unknown>, requested) }))
    .filter(match => match.score)
    .sort((left, right) => compareLearnerCompositionScopeMatches(left.score!, right.score!) || String(left.view.viewId).localeCompare(String(right.view.viewId)))[0]?.view ?? null
}
/** The Cockpit's lookups of a learner (useAppCore): the plan of each delivered landscape, its dispatch, the admission. */
async function learnerLookups(sources: LandscapeEntry[], personalCurriculum: string, curriculumId = CANONICAL_GYMNASIUM_ROOT_ID) {
  const matched: Record<string, unknown> = {}
  const noViewIds: string[] = []
  const requested: string[] = []
  for (const entry of sources) {
    const request = planLearnerCompositionRequest({ landscapeId: entry.meta.landscapeId, frameworkId: entry.meta.frameworkId, curriculumId,
      learnerPersonalCurriculum: personalCurriculum })
    if (!request) continue
    const answer = await resolveLearnerCompositionRequest(request, async (query) => {
      requested.push(entry.meta.landscapeId)
      const found = lookupView(query.landscapeId, query)
      return found ? { status: 200, view: found } : { status: 204 }
    })
    if (answer === 'noView') noViewIds.push(entry.meta.landscapeId)
    else matched[entry.meta.landscapeId] = normalizeCompositionView(answer.view)
  }
  const candidates = sources.map(entry => entry.meta.landscapeId)
    .filter(landscapeId => isLearnerViewCandidate(personalCurriculum, landscapeId, curriculumId))
  return { matched, noViewIds, requested, catalogUnitLandscapeIds: selectCatalogUnitLandscapeIds(sources, noViewIds, matched, candidates) }
}
/** The views of the matched landscapes and the entries of the catalog-unit subjects, as useAppCore joins them. */
const viewedEntries = (sources: LandscapeEntry[], matched: Record<string, unknown>, catalogUnitLandscapeIds: readonly string[]) =>
  Object.values(matched).reduce<LandscapeEntry[]>((entries, view) => applyCompositionViewProjection(entries, view as never),
    sources.filter(entry => matched[entry.meta.landscapeId] || catalogUnitLandscapeIds.includes(entry.meta.landscapeId)))

// 7. A subject that only supplies prerequisites gets no units (review finding F4a of 3 December 2026). Bavarian Physics,
// lower stage: the overview names DE-BY, Physics names Sek I, Mathematics is not selected. The Physics view of the Land
// matches; Physics goals of that view require Mathematics goals, so the backend delivers those Mathematics atoms with
// their catalog ancestors as prerequisites only (`LearnerService.isCompositionViewCandidate`: no candidate). The Cockpit
// asked for a Mathematics view as well and got 204 (since 4 December 2026 it settles Mathematics as "no view" without a
// lookup, as the backend looks up none); before the correction it made 36 Mathematics units of the clusters that came
// with the prerequisites. Now Mathematics stays out as on bef9aaeebe: its prerequisites wait in the Physics
// view's own section "Notwendige Grundlagen". The delivery is modelled from the repository: the atoms of the learner's Physics tree, closed
// over their atomic requires in every catalog, each with its catalog ancestors.
{
  const catalogs = gymnasiumCatalogs
  const physics = gymnasiumSubject('Physik'), mathematics = gymnasiumSubject('Mathematik')
  const personalCurriculum = JSON.stringify({
    [CANONICAL_GYMNASIUM_ROOT_ID]: { selected: true, filterId: 'DE-BY' },
    [physics.landscapeId]: { selected: true, stage: 'SekI' },
  })
  // The scope the Cockpit read before 4 December 2026 (display filter 'all'); for Physics the stored data name the same.
  const scopeOf = (landscapeId: string) => deriveRuntimeCompositionScope({ landscapeId, scopeEnabled: true, activeFilter: 'all',
    learnerPersonalCurriculum: personalCurriculum }) as Record<string, string | undefined> | null
  const physicsView = lookupView(physics.landscapeId, scopeOf(physics.landscapeId))
  assert.equal(physicsView?.viewId, 'de-by-gym-seki-physics', 'F4a: the Bavarian lower-stage Physics view matches')
  // The modelled delivery of the backend.
  const physicsTree = normalizeLearnerProjectedEntries(applyCompositionViewProjection(prepareLandscapeEntries([structuredClone(physics)]),
    normalizeCompositionView(physicsView)))
  const physicsGoals = new Map(physicsTree.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const seeds = new Set<string>()
  const reached = new Set<string>()
  const reach = (id: string) => {
    const goal = physicsGoals.get(id)
    if (!goal || reached.has(id)) return
    reached.add(id)
    if (!goal.contains.length && goal.type !== 'cluster' && !goal.preparationSource) seeds.add(id)
    goal.contains.forEach(reach)
  }
  physicsTree.flatMap(entry => entry.goals).filter(goal => goal.tags?.includes('root')).forEach(goal => reach(goal.id))
  const owner = new Map(catalogs.flatMap(catalog => catalog.goals.map(goal => [goal.id, { goal, landscapeId: catalog.landscapeId }] as const)))
  const closure = new Set<string>()
  const close = (id: string) => {
    const known = owner.get(id)
    if (closure.has(id) || !known || known.goal.contains?.length) return
    closure.add(id)
    ;(known.goal.requires ?? []).forEach(close)
  }
  seeds.forEach(close)
  const parentsOf = new Map<string, string[]>()
  for (const catalog of catalogs) for (const goal of catalog.goals) for (const child of goal.contains ?? []) {
    parentsOf.set(child, [...parentsOf.get(child) ?? [], goal.id])
  }
  const deliveredIds = new Set<string>()
  const withAncestors = (id: string) => {
    if (deliveredIds.has(id)) return
    deliveredIds.add(id)
    ;(parentsOf.get(id) ?? []).forEach(withAncestors)
  }
  closure.forEach(withAncestors)
  const deliveredLandscapes = catalogs.filter(catalog => catalog.landscapeId !== CANONICAL_GYMNASIUM_ROOT_ID
    && catalog.goals.some(goal => deliveredIds.has(goal.id))).map(catalog => {
    const goals = structuredClone(catalog.goals.filter(goal => deliveredIds.has(goal.id)))
    return { ...structuredClone(catalog), goals, personalCurriculumProjection: { revision: 'atomic-prerequisite-learning-v1' as const,
      rootLandscapeId: CANONICAL_GYMNASIUM_ROOT_ID, scopeRevision: 'f4a', seedAtomicGoalIds: goals.filter(goal => seeds.has(goal.id)).map(goal => goal.id),
      targetGoalIds: goals.filter(goal => closure.has(goal.id)).map(goal => goal.id), requiredByPaths: {} } }
  })
  const required = 'a6469c01-6ca3-5eb2-a82c-94f3d0560b32'
  assert(physics.goals.find(goal => goal.id === '2eecd0e2-a7ca-4568-9b12-3d47706c65fb')?.requires.includes(required) && closure.has(required),
    'F4a: the Physics goal 2eecd0e2 requires the Mathematics goal a6469c01, which the backend delivers')
  assert.deepEqual(deliveredLandscapes.map(landscape => landscape.landscapeId).sort(), [mathematics.landscapeId, physics.landscapeId].sort(),
    'F4a: Physics and the Mathematics prerequisites are delivered')
  // The Cockpit (`useAppCore`): the plan of each delivered landscape, its dispatch, the subjects without a view, the
  // admission, the views, then the shared tail. Since 4 December 2026 the Cockpit asks for no Mathematics view: the
  // backend looks up none for a subject that is not selected, and the plan settles it as "no view" without a lookup.
  const sources = prepareLandscapeEntries(deliveredLandscapes as SkillLandscape[])
  const { matched, noViewIds, requested, catalogUnitLandscapeIds } = await learnerLookups(sources, personalCurriculum)
  assert.deepEqual(requested, [physics.landscapeId], 'F4a: the Cockpit looks a view up for Physics only')
  assert.deepEqual(noViewIds, [mathematics.landscapeId], 'F4a: Mathematics is settled as "no view" without a lookup')
  assert.equal(lookupView(mathematics.landscapeId, scopeOf(mathematics.landscapeId)), null, 'F4a: a lookup would have answered 204')
  const selected = sources.map(entry => entry.meta.landscapeId)
    .filter(landscapeId => isPersonalCurriculumSubjectSelected(personalCurriculum, landscapeId, CANONICAL_GYMNASIUM_ROOT_ID))
  assert.deepEqual(selected, [physics.landscapeId], 'F4a: Physics is selected, Mathematics is not')
  assert.deepEqual(selectCatalogUnitLandscapeIds(sources, noViewIds, matched, [...selected, mathematics.landscapeId]), [mathematics.landscapeId],
    'F4a: a selected Mathematics without a view would take its catalog units')
  assert.deepEqual(catalogUnitLandscapeIds, [], 'F4a: no subject is admitted to its catalog units')
  const viewed = (ids: readonly string[]) => viewedEntries(sources, matched, ids)
  const tree = placeLearnerTreeUnits(viewed(catalogUnitLandscapeIds), { catalogUnitLandscapeIds, learnerSourceEntries: sources, language: 'de' })
  const treeGoals = tree.entries.flatMap(entry => entry.goals)
  const mathematicsUnits = treeGoals.filter(goal => goal.landscapeId === mathematics.landscapeId && isCatalogUnitByRule(goal))
  assert.equal(mathematicsUnits.length, 0, `F4a: no Mathematics unit for a subject that only supplies prerequisites (got ${mathematicsUnits.length})`)
  assert.equal(tree.catalogs.size, 0, 'F4a: no catalog is read by the rule')
  // As on bef9aaeebe: its tail of the learner's tree (the code of that commit; app/src changed since only in useAppCore,
  // catalogUnitsByRule, learnerTreeProjection's optional exemption, treeSiblingOrder and learnerUnitMapPreview).
  const base = placeTasksInLearnerTree(applyPersonalCurriculumProjection(normalizeLearnerProjectedEntries(viewed([])), sources, 'de'),
    { canonicalGoals: sources.flatMap(entry => entry.goals) })
  assert.deepEqual(tree.entries, base.entries, 'F4a: the learner\'s tree equals the tree of bef9aaeebe for this input')
  // The preparation branch of this input is the Physics view's own section "Notwendige Grundlagen", as on bef9aaeebe.
  const parents = treeGoals.filter(goal => goal.contains.includes(required))
  assert.deepEqual(parents.map(goal => goal.id), ['composition:de-by-gym-seki-physics:structure:physics-required-preparation-physics-by-year-10'],
    'F4a: the Mathematics prerequisite a6469c01 waits in the preparation branch of the Physics view, nowhere else')
  const preparation = parents[0]
  assert(!treeGoals.some(goal => goal.landscapeId === mathematics.landscapeId && goal.contains.length),
    'F4a: no Mathematics cluster in the learner\'s tree')
  f4a.preparation = preparation.contains.length
  f4a.mathematicsInPreparation = preparation.contains.filter(id => owner.get(id)?.landscapeId === mathematics.landscapeId).length
}

// 8. A focus on a catalog unit reads the children the learner's tree shows (review finding F6 of 3 December 2026).
// Englisch, delivered without a view: the task rule moves the task "Deepfakes" (2518d804) from "Übungen Q3" (acaefe7d) to
// "Q3", whose goals it examines; one task stays in "Übungen Q3". A stored focus on "Übungen Q3" marked "Deepfakes" as
// inside it, because the canonical children overwrote the projected ones (`buildCanonicalFocusScope`). The whole catalog
// is read, the superset of what the backend delivers for Hessen, Sek II.
const f6 = { focusScope: 0 }
{
  const english = (read('curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_ENGLISCH.de.json') as SkillLandscape)
  const sources = prepareLandscapeEntries([structuredClone(english)])
  const tree = placeLearnerTreeUnits(sources, { catalogUnitLandscapeIds: [english.landscapeId], learnerSourceEntries: sources, language: 'de' })
  const presented = new Map(tree.entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  const focus = 'acaefe7d-8deb-5528-9cf5-4285e1c0cbc2', deepfakes = '2518d804-c766-5c71-abe1-586eaaae756f'
  assert(isCatalogUnitByRule(presented.get(focus)), 'F6: "Übungen Q3" is a catalog unit')
  assert(english.goals.find(goal => goal.id === focus)?.contains?.includes(deepfakes), 'F6: the catalog keeps "Deepfakes" in "Übungen Q3"')
  const deepfakesParents = [...presented.values()].filter(goal => goal.contains.includes(deepfakes))
  assert.deepEqual(deepfakesParents.map(goal => goal.title), ['Q3'], 'F6: the tree shows "Deepfakes" in "Q3"')
  const staying = presented.get(focus)!.contains
  assert.equal(staying.length, 1, 'F6: one task stays in "Übungen Q3"')
  const scope = buildCanonicalFocusScope([focus], presented, sources)
  assert(!scope.has(deepfakes), 'F6: the focus on "Übungen Q3" does not mark the moved "Deepfakes" as inside it')
  assert(scope.has(staying[0]), 'F6: the task that stays is inside the focus')
  assert.deepEqual([...scope].sort(), [...buildGoalContainsClosure([focus], presented)].sort(), 'F6: the projected children decide')
  // The focus on "Q3" now holds "Deepfakes".
  const q3 = deepfakesParents[0].id
  assert(buildCanonicalFocusScope([q3], presented, sources).has(deepfakes), 'F6: the focus on "Q3" holds the moved "Deepfakes"')
  f6.focusScope = scope.size
}

// 9. A presentation folder gives no unit (review finding F7 of 3 December 2026). Chemie, Hessen, stage unset: the atom
// "Grignard-Synthesen deuten" (8edee6b6) has no incoming `contains` edge, so no root of the catalog reaches it. Delivered
// as a target of the Personal Curriculum, it waits in the projection's foundations "Notwendige Grundlagen" below the root.
// The unit projection followed that presentation folder and gave it to the root unit Chemie, while the map shows it among
// the foundations and the backend gives it no owner. Now a presentation folder gives no ownership: the atom has no unit,
// the units equal those of the tree without the folder, and the validator names it (level 2, CU-NO-ROOT). The whole
// catalog is read, the superset of what the backend delivers for Hessen.
const f7 = { noRoot: [] as string[] }
{
  const chemistry = read('curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json') as SkillLandscape
  const grignard = '8edee6b6-9ead-515e-93f5-feada64522b2'
  assert.deepEqual(catalogAtomsNoRootReaches(chemistry), [grignard], 'F7: no root of Chemie reaches "Grignard-Synthesen deuten"')
  const atoms = chemistry.goals.filter(goal => !goal.contains?.length).map(goal => goal.id)
  const delivered = { ...structuredClone(chemistry), personalCurriculumProjection: { revision: 'atomic-prerequisite-learning-v1' as const,
    rootLandscapeId: CANONICAL_GYMNASIUM_ROOT_ID, scopeRevision: 'review-f7', seedAtomicGoalIds: atoms, targetGoalIds: atoms, requiredByPaths: {} } }
  const treeOf = (landscape: SkillLandscape) => {
    const sources = prepareLandscapeEntries([structuredClone(landscape)])
    const tree = placeLearnerTreeUnits(sources, { catalogUnitLandscapeIds: [chemistry.landscapeId], learnerSourceEntries: sources, language: 'de' })
    return new Map(tree.entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
  }
  const presented = treeOf(delivered as SkillLandscape)
  const parents = [...presented.values()].filter(goal => goal.contains.includes(grignard))
  assert.deepEqual(parents.map(goal => [goal.title, goal.personalCurriculumProjection?.presentationOnly]), [['Notwendige Grundlagen', true]],
    'F7: the tree shows "Grignard-Synthesen deuten" among the foundations')
  const projection = projectCatalogUnits(presented, chemistry.landscapeId)
  assert.deepEqual(projection.units.filter(unit => unit.ownGoalIds.includes(grignard)).map(unit => unit.label), [],
    'F7: the presentation folder gives "Grignard-Synthesen deuten" no unit')
  assert(!projection.goalIdsOutsideUnits.includes(grignard) && projection.coverage === 'complete', 'F7: the foundations leave the coverage complete')
  assert.deepEqual(projection.units, projectCatalogUnits(treeOf(chemistry), chemistry.landscapeId).units,
    'F7: the units equal those of the tree without the folder')
  // The validator: one level 2 finding of its own code for the atom, in the configuration catalog:chemie.
  const check = checkViewLearningUnits([], new Map([[chemistry.landscapeId, chemistry]]), new UnitGraph([chemistry as never]), undefined,
    { catalogs: [{ subject: 'chemie', landscape: chemistry }] })
  assert.deepEqual(check.report.filter(finding => finding.rule === 'noCatalogRoot')
    .map(finding => [finding.level, finding.code, finding.configuration, finding.goalId]), [[2, 'CU-NO-ROOT', 'catalog:chemie', grignard]],
  'F7: the validator names the atom no root reaches')
  // Over the 20 catalogs.
  const canonicalDir = resolve(root, 'curricula/DE/Gymnasium/canonical')
  for (const file of readdirSync(canonicalDir).filter(name => name.endsWith('.json')).sort()) {
    const catalog = JSON.parse(readFileSync(resolve(canonicalDir, file), 'utf8')) as SkillLandscape
    if (!catalogUnitsApply(catalog)) continue
    f7.noRoot.push(...catalogAtomsNoRootReaches(catalog).map(id => `${(catalog as { subject?: string }).subject ?? catalog.title} ${id}`))
  }
  assert(f7.noRoot.includes(`Chemie ${grignard}`), 'F7: counted over the catalogs')
}

// 10. A learner of the upper stage without a stored course (decision of 4 December 2026, by Claude under the Product
// Owner's standing approval after the independent review). Hessen Mathematik and Bayern Physik, Sek II, no course stored:
// two of the 171 combinations in which the Cockpit showed a view and the backend delivered the catalog. The backend finds
// no view and delivers the catalog with its units by rule (LearnerScopeFixtureTest). The Cockpit plans its lookup from the
// stored Personal Curriculum alone (no course), finds no view either and builds the goal tree, the learner map and the
// focus picker from the catalog units. Before, its display filter 'all' named GK+LK, a view matched, and tree, map and
// focus picker showed that view's sections, which the backend's projection does not hold: a focus on one was refused
// (LearnerService.setPlannedGoals: 409, "Planned goals must be learner-facing targets in the current curriculum
// projection") and rolled back by the Cockpit (LearnerView.togglePlan: setPlannedGoals(previousPlannedGoals), notice
// plannedGoalSaveFailed). The whole catalog is read, the superset of what the backend delivers.
const course171: string[] = []
for (const [land, name] of [['DE-HE', 'Mathematik'], ['DE-BY', 'Physik']] as const) {
  const catalog = gymnasiumSubject(name)
  const label = `${land} ${name} Sek II without a course`
  const personalCurriculum = JSON.stringify({ [CANONICAL_GYMNASIUM_ROOT_ID]: { selected: true, filterId: land, stage: 'SekII' },
    [catalog.landscapeId]: { selected: true } })
  const sources = prepareLandscapeEntries([structuredClone(catalog)])
  const catalogGoalIds = new Set(catalog.goals.map(goal => goal.id))
  /** Tree, map and focus rows as the learner's Cockpit builds them (useAppCore, LearnerView, CompetenceTree). */
  const cockpit = (matched: Record<string, unknown>, catalogUnitLandscapeIds: readonly string[]) => {
    const tree = placeLearnerTreeUnits(viewedEntries(sources, matched, catalogUnitLandscapeIds), { catalogUnitLandscapeIds,
      learnerSourceEntries: sources, language: 'de' })
    const goals = new Map(tree.entries.flatMap(entry => entry.goals).map(goal => [goal.id, goal]))
    const { childrenByParent, navigationGoals } = buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
    const rootGoals = [...navigationGoals.values()].filter(goal => goal.tags?.includes('root'))
    const visibleGoalIds = new Set<string>()
    const visit = (id: string) => {
      if (visibleGoalIds.has(id)) return
      visibleGoalIds.add(id)
      for (const child of childrenByParent.get(id) ?? []) visit(child)
    }
    rootGoals.forEach(goal => visit(goal.id))
    const input = { rootGoals, goalIndexAll: navigationGoals, visibleGoalIds, visibleChildrenByParent: childrenByParent, language: 'de' as const,
      canonicalGoalIndexAll: new Map(sources.flatMap(entry => entry.goals).map(goal => [goal.id, goal])), materials: [] }
    const preview = deriveLearnerUnitMapPreview({ ...input, landscapeSources: sources })
    const map = buildLearnerUnitMapProjection({ ...input, units: preview.units, after: preview.after, memberUnits: preview.memberUnits })
    // The focus picker: the focus control of every shown row of the learner's tree but a presentation folder
    // (CompetenceTree, allowClusterPlanning for a learner); a row with shown children is a focus on a whole branch.
    const focusRows = [...visibleGoalIds].filter(id => navigationGoals.get(id)?.personalCurriculumProjection?.presentationOnly !== true)
    const branchFocusRows = focusRows.filter(id => (childrenByParent.get(id) ?? []).length > 0)
    return { tree, navigationGoals, visibleGoalIds, preview, map, focusRows, branchFocusRows }
  }
  // Before: the display filter 'all' named both courses, and a view of the subject matched.
  const baseScope = deriveRuntimeCompositionScope({ landscapeId: catalog.landscapeId, scopeEnabled: true, activeFilter: 'all',
    learnerPersonalCurriculum: personalCurriculum })
  assert.equal(baseScope?.courseProfile, 'GK+LK', `${label}: the display filter 'all' named both courses before`)
  const baseView = lookupView(catalog.landscapeId, baseScope as Record<string, string | undefined>)
  assert(baseView, `${label}: a view matched before`)
  const before = cockpit({ [catalog.landscapeId]: normalizeCompositionView(baseView) }, [])
  const refused = before.branchFocusRows.filter(id => !catalogGoalIds.has(id))
  assert(refused.length > 0 && refused.every(id => id.startsWith(`composition:${String(baseView.viewId)}:`)),
    `${label}: before, the focus picker offered the view's sections, which no catalog delivery holds`)
  // Now: the stored data name no course; no view matches; the subject takes its catalog units.
  const { matched, noViewIds, requested, catalogUnitLandscapeIds } = await learnerLookups(sources, personalCurriculum)
  assert.deepEqual([requested, noViewIds, Object.keys(matched), catalogUnitLandscapeIds],
    [[catalog.landscapeId], [catalog.landscapeId], [], [catalog.landscapeId]], `${label}: one lookup, 204, the catalog units`)
  const now = cockpit(matched, catalogUnitLandscapeIds)
  const viewId = catalogUnitsViewId(catalog.landscapeId)
  assert.equal(now.tree.catalogs.get(catalog.landscapeId)?.viewId, viewId, `${label}: the catalog is read by the rule`)
  // (a) The tree: catalog goals only, every shown branch a catalog unit by rule.
  assert.deepEqual([...now.visibleGoalIds].filter(id => !catalogGoalIds.has(id)), [], `${label}: the tree shows catalog goals only`)
  // (a) The map: its units are the catalog units, each keyed by the catalog-units view.
  const mapUnits = [...now.preview.units.values()]
  assert(mapUnits.length > 0, `${label}: the learner map has units`)
  assert.deepEqual(mapUnits.filter(unit => !unit.key.startsWith(`${catalog.landscapeId}:${viewId}:`)).map(unit => unit.key), [],
    `${label}: every map unit is a catalog unit`)
  assert.deepEqual([...now.preview.units.keys()].filter(id => !isCatalogUnitByRule(now.navigationGoals.get(id))), [],
    `${label}: every map unit is a cluster marked as a unit by rule`)
  // The map's findings on declared units of the catalog (Physik: the declared unit physics-constant-acceleration, whose
  // own goals lie under two catalog clusters of the whole catalog) are the catalog's and stay as on the base; none names a
  // catalog unit.
  assert.deepEqual(now.map.findings.filter(finding => (finding.unitKeys ?? []).some(key => key.startsWith(`${catalog.landscapeId}:${viewId}:`))), [],
    `${label}: no map finding on a catalog unit`)
  // (b) The focus picker: every focus on a branch is a catalog cluster that is a unit by rule, and every focus is a
  // catalog goal, which the backend's projection of the catalog can hold.
  assert(now.branchFocusRows.length > 0, `${label}: the focus picker offers branches`)
  assert.deepEqual(now.branchFocusRows.filter(id => !(catalogGoalIds.has(id) && now.navigationGoals.get(id)?.type === 'cluster'
    && isCatalogUnitByRule(now.navigationGoals.get(id)))), [], `${label}: every branch focus is a catalog cluster that is a unit by rule`)
  assert.deepEqual(now.focusRows.filter(id => !catalogGoalIds.has(id)), [], `${label}: every focus is a catalog goal`)
  assert.deepEqual([...now.preview.units.keys()].sort(), [...now.branchFocusRows].filter(id => now.preview.units.has(id)).sort(),
    `${label}: every map unit can be chosen as focus`)
  course171.push(`${land} ${name}: before ${refused.length} view sections offered as focus (${String(baseView.viewId)}), now `
    + `${now.branchFocusRows.length} catalog units${now.map.findings.length ? ` (${now.map.findings.map(finding => finding.kind).join(', ')} of a declared unit)` : ''}`)
}

console.log('catalog units by rule: fixture (rules 1 to 4, tree, sorted tree, map, validator, report, R8, R10, R13), view case, real catalogs ok'
  + ` (R5: ${reworkCounts.unitsWithMovedTasks} units take several moved tasks, ${reworkCounts.titleOrderDiffers} of them not in title order;`
  + ` R13: ${reworkCounts.notShown} clusters not shown, each read as a shown cluster above; F4a: Bavarian Physics Sek I keeps`
  + ` Mathematics out, ${f4a.mathematicsInPreparation} of ${f4a.preparation} foundations are Mathematics prerequisites; F6: the focus on "Übungen Q3" holds ${f6.focusScope} goals without the moved "Deepfakes";`
  + ` F7: ${f7.noRoot.length} atoms of the catalogs no root reaches: ${f7.noRoot.join(', ')};`
  + ` upper stage without a course: ${course171.join('; ')})`)
