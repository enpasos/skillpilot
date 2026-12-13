// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { prepareLandscapeEntries, type LandscapeEntry } from '../src/hooks/useLandscapes'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import type { CompositionView, CompositionViewNode } from '../src/utils/authoring/compositionViewAuthoring'
import { viewUnitPreparationPlacements } from '../src/utils/authoring/compositionViewLearningUnits'
import { deriveBoardOrder } from '../src/utils/boardOrder'
import { applyCompositionViewProjection, applyPersonalCurriculumProjection } from '../src/utils/compositionViewRuntime'
import type { ViewUnitProjection } from '../src/utils/compositionViewUnits'
import { courseOfTaskRule, tasksOutsideCourse } from '../src/utils/courseTaskScope'
import { deriveLearnerUnitMapPreview } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildLearnerUnitMapProjection } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildLearnerNavigationProjection, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { concreteExamReadinessIssues } from './lib/concreteExamReadiness'
import { KnowledgeContextIndex } from './lib/knowledgeContext'
import type { UnitGraph } from './lib/learningUnitContracts'
import { checkTwoLanguages } from './lib/twoLanguageCheck'
import { checkViewLearningUnits, repositoryUnitMaterials } from './lib/viewLearningUnits'

const gym = 'curricula/DE/Gymnasium'
const proof = gym + '/quality/learning-units'
const dir = proof + '/math-physics-learning-flow-20261213-cistern-v1'
const taskId = '9cad015d-6dad-5658-bf0e-84529d49dab4'
const stocks = ['ece68088-71a8-466b-874c-09e6baac19fc', '23c8b5f9-ab35-4071-a3d4-b76a669a0995']
const required = [...stocks, '0b23413e-a334-5dd3-98e5-de067208819e']
const sha = (text: string) => createHash('sha256').update(text).digest('hex')

/** The receipt can be renewed only for a released task matching the independently
 * reviewed DE/EN source. The intersection is required but earns no separate credit. */
function checkMaterial(task: LearningGoal, read: (path: string) => string) {
  const exam = task.examData!
  const source = gym + '/assessments/mathematik/cistern-20261213-v1/author-assessment.json'
  const cases = read(dir + '/cases.json')
  const review = read(dir + '/review.de.md')
  const raw = read(source)
  const checked = JSON.parse(raw) as LearningGoal
  const examples = JSON.parse(cases)
  assert.equal(checked.id, task.id)
  assert.equal(exam.sourceArtifactPath, source)
  assert.equal(examples.goalId, task.id)
  assert.equal(examples.sourceSha256, sha(raw))
  assert(review.includes(sha(raw)))
  assert.equal(exam.reviewStatus, 'released')
  assert.deepEqual(concreteExamReadinessIssues(task), [])
  // Keep the report for the reviewed, localized point notation and the repeated
  // variable in the German explanation. No new discrepancy may appear on release.
  const bilingual = (goal: LearningGoal) => checkTwoLanguages({ goals: [goal] }, () => null).findings
  assert.deepEqual(bilingual(task), bilingual(checked))
  assert.deepEqual(task.requires, required)
  assert.deepEqual(exam.coveredGoalIds, stocks)
  assert.deepEqual(exam.coveredStrands, ['L2', 'L4'])
  assert.deepEqual(exam.demandLevels, ['AB1', 'AB2'])
  for (const field of ['taskContent', 'taskContentEn', 'solutionContent', 'solutionContentEn', 'scoring'] as const) {
    assert(exam[field])
    assert.deepEqual(exam[field], checked.examData![field], field)
  }
  const { maxPoints, passingPoints, steps } = exam.scoring
  assert.deepEqual([maxPoints, passingPoints], [20, 17])
  assert.equal(steps.length, 5)
  for (const omitted of steps) {
    const rest = steps.filter(s => s !== omitted).reduce((sum, s) => sum + s.points, 0)
    assert.equal(rest, 16, omitted.id)
    assert(rest < passingPoints)
  }
  return { [source]: sha(raw), [dir + '/review.de.md']: sha(review), [dir + '/cases.json']: sha(cases) }
}

/** Target order is the flattened source tree. In Berlin the order within a
 * section follows its dependency graph. Check the actual board demand as well. */
function checkPriorKnowledge(view: CompositionView, p: ViewUnitProjection, graph: UnitGraph, prior: string[]) {
  const order = p.targetOrder!
  const key = (id: string) => graph.resolve(id, view.landscapeId)
  const regular = new Set(order)
  const placements = viewUnitPreparationPlacements(view)
  const positions = new Map<string, number>()
  let index = 0
  function visit(nodes: CompositionViewNode[]) {
    for (const node of nodes) {
      if (node.kind === 'structure') visit(node.children)
      else if (node.kind !== 'landscapeEntry') {
        index++
        if (node.projectionRole === 'prerequisiteOnly') {
          if (node.acquisitionPlacement) positions.set(node.goalId, index)
        } else for (const atom of graph.atoms(key(node.goalId))) {
          const id = graph.goal(atom).id
          if (regular.has(id) && !positions.has(id)) positions.set(id, index)
        }
      }
    }
  }
  visit(view.rootNodes)
  for (const id of required) {
    assert(regular.has(id) && order.indexOf(id) < order.indexOf(taskId), view.viewId + ':' + id)
  }
  for (const before of prior.filter(id => !regular.has(id))) {
    assert.equal([...placements.values()].filter(list => list.includes(before)).length, 1, before)
    for (const id of [taskId, ...prior]) {
      if (regular.has(id) && graph.reach(key(id)).has(key(before))) {
        assert(positions.get(before)! < positions.get(id)!, view.viewId + ': ' + before + ' before ' + id)
      }
    }
  }
  for (const unit of p.units) {
    const own = unit.ownGoalIds.filter(id => regular.has(id))
    if (!own.some(id => prior.includes(id))) continue
    const board = deriveBoardOrder({
      nodes: own.map(id => ({ id })), openingId: unit.openingGoalId,
      requiresOf: id => graph.directAtomicRequires(key(id)).map(k => graph.goal(k).id),
    })
    assert.deepEqual(board.cycles, [])
    for (const id of own.filter(id => prior.includes(id))) {
      for (const dependency of graph.directAtomicRequires(key(id))) {
        const before = graph.goal(dependency).id
        if (!regular.has(before)) continue
        assert(own.includes(before) ? board.precedes(before, id) : order.indexOf(before) < order.indexOf(id),
          view.viewId + ': ' + before + ' before ' + id)
      }
    }
  }
}

/** The map receives a computed fixture of the prerequisite closure, never a learner record. */
function checkMap(math: SkillLandscape, view: CompositionView, graph: UnitGraph, order: string[], prior: string[]) {
  const source = prepareLandscapeEntries([structuredClone(math)])
  const paths = new Map<string, string[]>()
  const pending = order.map(id => [id])
  for (const path of pending) {
    const id = path.at(-1)!
    if (paths.has(id)) continue
    paths.set(id, path)
    for (const k of graph.directAtomicRequires(graph.resolve(id, math.landscapeId))) pending.push([...path, graph.goal(k).id])
  }
  const personal: LandscapeEntry[] = source.map(entry => ({ ...entry, meta: { ...entry.meta, personalCurriculumProjection: {
    revision: 'atomic-prerequisite-learning-v1', rootLandscapeId: math.landscapeId, scopeRevision: 'cistern-test',
    seedAtomicGoalIds: order, targetGoalIds: [...paths.keys()],
    requiredByPaths: Object.fromEntries([...paths].filter(([, path]) => path.length > 1)),
  } } }))
  const authored = normalizeLearnerProjectedEntries(applyCompositionViewProjection(source, view))
  const placed = applyPersonalCurriculumProjection(authored, personal)
  const all = (entries: LandscapeEntry[]) => new Map(entries.flatMap(e => e.goals.map(g => [g.id, g] as const)))
  const goals = all(placed)
  const nav = buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
  const rootGoals = [...nav.navigationGoals.values()].filter(g => g.tags?.includes('root'))
  const visibleGoalIds = new Set(rootGoals.map(g => g.id))
  for (const id of visibleGoalIds) for (const child of nav.childrenByParent.get(id) ?? []) visibleGoalIds.add(child)
  const input = { rootGoals, goalIndexAll: nav.navigationGoals, canonicalGoalIndexAll: all(source), visibleGoalIds,
    visibleChildrenByParent: nav.childrenByParent, landscapeSources: placed, materials: repositoryUnitMaterials() }
  const { units, after, memberUnits } = deriveLearnerUnitMapPreview(input)
  const map = buildLearnerUnitMapProjection({ ...input, units, after, memberUnits })
  for (const id of [taskId, ...prior]) assert(visibleGoalIds.has(id) && map.entries[id], view.viewId + ':' + id)
}

export function checkCisternCourses(root: string, write = false) {
  const read = (file: string) => readFileSync(resolve(root, file), 'utf8')
  const math = JSON.parse(read(gym + '/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json')) as SkillLandscape
  const { landscapeId } = math
  const task = math.goals.find(g => g.id === taskId)!
  const files = checkMaterial(task, read)
  const context = new KnowledgeContextIndex([{ landscapeId, subject: math.subject, goals: math.goals }])
  const { graph } = context
  const key = graph.resolve(taskId, landscapeId)
  assert.deepEqual(new Set(graph.directAtomicRequires(key).map(k => graph.goal(k).id)), new Set(required))
  const prior = context.securedKeys(key).map(k => graph.goal(k).id)
  assert.equal(prior.length, 76)
  const goals: Record<string, string> = {}
  for (const k of [key, ...graph.reach(key)].sort()) {
    assert.equal(graph.landscapeId(k), landscapeId)
    const goal = graph.goal(k)
    goals[goal.id] = sha(JSON.stringify(goal))
  }
  const names = ['he', 'by', 'be'].flatMap(land => ['gk', 'lk'].map(course => `de-${land}-sekii-${course}`))
  const raw = names.map(name => read(`${gym}/composition-views/mathematik/${name}.view.json`))
  const views: CompositionView[] = raw.map(text => JSON.parse(text))
  const result = checkViewLearningUnits(views, new Map([[landscapeId, math]]), graph)
  assert.deepEqual(result.report.filter(f => f.level === 1), [])
  const offers: Record<string, string> = {}
  for (const [i, view] of views.entries()) {
    const { jurisdiction, courseProfile, stage } = view.scope
    const name = names[i]
    assert.equal(jurisdiction, name.slice(0, 5).toUpperCase())
    assert.equal(stage, 'SekII')
    assert.equal(courseProfile, name.slice(-2).toUpperCase())
    const matches = result.configurations.filter(c => c.viewIds.length === 1 && c.viewIds[0] === view.viewId)
    assert.equal(matches.length, 1, name)
    const filter = courseOfTaskRule(math, courseProfile, jurisdiction)
    assert.equal(filter, jurisdiction === 'DE-BY' ? undefined : courseProfile)
    assert(!tasksOutsideCourse(math.goals, filter).has(taskId))
    const { projection } = matches[0]
    const order = projection.targetOrder!
    for (const id of [taskId, ...required]) {
      assert.equal(order.filter(goal => goal === id).length, 1, name)
      assert.equal(projection.units.filter(u => u.ownGoalIds.includes(id) && !u.preparationGoalIds.includes(id)).length, 1, name)
    }
    checkPriorKnowledge(view, projection, graph, prior)
    checkMap(math, view, graph, order, prior)
    offers[name] = sha(raw[i])
  }
  const base = `${proof}/applications/${taskId}`
  const receipt = JSON.stringify({ review: sha(read(base + '.md')), goals, foreignGoals: {}, files, offers }, null, 2) + '\n'
  if (write) writeFileSync(resolve(root, base + '.actual.json'), receipt)
  else assert.equal(read(base + '.actual.json'), receipt, 'Stale cistern application evidence')
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  checkCisternCourses(resolve(import.meta.dirname, '../..'), process.argv[2] === '--write')
}
