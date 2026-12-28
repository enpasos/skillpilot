// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { prepareLandscapeEntries, type LandscapeEntry } from '../src/hooks/useLandscapes'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import type { CompositionView, CompositionViewNode } from '../src/utils/authoring/compositionViewAuthoring'
import { viewUnitPreparationPlacements } from '../src/utils/authoring/compositionViewLearningUnits'
import { readGoalExercises } from './lib/unitLearningMaterialCatalog'
import { findUnitPracticeExercise, isUnitMaterialSource } from '../src/utils/unitLearningMaterial'
import { deriveBoardOrder } from '../src/utils/boardOrder'
import { applyCompositionViewProjection, applyPersonalCurriculumProjection } from '../src/utils/compositionViewRuntime'
import type { ViewUnitProjection } from '../src/utils/compositionViewUnits'
import { courseOfTaskRule, tasksOutsideCourse } from '../src/utils/courseTaskScope'
import { deriveLearnerUnitMapPreview } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildLearnerUnitMapProjection } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildLearnerNavigationProjection, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { concreteExamReadinessIssues } from './lib/concreteExamReadiness'
import { goalBeforeEnglishImage, goalsBeforeEnglishImages } from './lib/goalsBeforeEnglishImages'
import { checkComplexNumberCourses } from './lib/complexNumberCourses'
import { KnowledgeContextIndex } from './lib/knowledgeContext'
import type { UnitGraph } from './lib/learningUnitContracts'
import { checkTwoLanguages } from './lib/twoLanguageCheck'
import { checkViewLearningUnits, repositoryUnitMaterials } from './lib/viewLearningUnits'
import { projectOutLearningUnits } from './learningUnitLayerProjection'
import { replayMathCoursePrerequisites } from './mathDurationStagePlacementPolicy'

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
function checkPriorKnowledge(view: CompositionView, p: ViewUnitProjection, graph: UnitGraph, prior: string[],
  exam = taskId, steps = required) {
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
  for (const id of steps) {
    assert(regular.has(id) && order.indexOf(id) < order.indexOf(exam), view.viewId + ':' + id)
  }
  for (const before of prior.filter(id => !regular.has(id))) {
    assert.equal([...placements.values()].filter(list => list.includes(before)).length, 1, before)
    for (const id of [exam, ...prior]) {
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
function checkMap(math: SkillLandscape, view: CompositionView, graph: UnitGraph, order: string[], prior: string[],
  exam = taskId) {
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
  for (const id of [exam, ...prior]) assert(visibleGoalIds.has(id) && map.entries[id], view.viewId + ':' + id)
  // The lookup retains historical goals for stored results. Only the reachable tree
  // and its rendered map tell us which tasks a learner can actually see.
  return { goals, visibleGoalIds, entries: map.entries }
}

/** The teaching material is shared. Each course has its own exact section, including merged views. */
function checkBavarianPractice(read: (path: string) => string, math: SkillLandscape, graph: UnitGraph) {
  const materials = repositoryUnitMaterials()
  const views: CompositionView[] = ['gk', 'lk', 'sekii-gk', 'sekii-lk', 'seki']
    .map(name => JSON.parse(read(`${gym}/composition-views/mathematik/de-by-${name}.view.json`)))
  const files: Record<string, string> = {}
  for (const [goalId, source] of [[stocks[1], 'by-j12-balance'], [stocks[0], 'by-j13-stored-energy']]) {
    const path = `${gym}/materials/mathematik/${source}.json`
    const content = read(path)
    files[path] = sha(content)
    const matching = materials.filter(item => item.exercises.some(exercise => exercise.goalId === goalId))
    assert.equal(matching.length, 1)
    const [material] = matching
    assert.deepEqual(material.exercises, JSON.parse(content).exercises)
    assert.deepEqual(material.exercises.map(exercise => exercise.goalId), [goalId])
    for (const language of ['de', 'en'] as const) {
      const exercise = material.exercises[0][language]
      const intro = material.intro[language]
      assert([intro.question, intro.promise, exercise.prompt, exercise.hint, exercise.solution].every(s => s.trim()))
      assert(exercise.evidenceCriteria?.length)
    }
    const bindings = { [material.unit.viewIds[0]]: material.unit.compositionNodeId, ...material.unit.additionalPlacements }
    const find = (compositionViewId: string, compositionNodeId: string) => materials.filter(item =>
      isUnitMaterialSource(item, { landscapeId: math.landscapeId, extendedData: { compositionViewId, compositionNodeId } }))
    assert.equal(Object.keys(bindings).length, 6)
    for (const [gk, lk] of [views.slice(0, 2), views.slice(2, 4)]) {
      const parents = (nodes: CompositionViewNode[]): string[] => nodes.flatMap(node => {
        if (node.kind !== 'structure') return []
        const owns = node.children.some(child => child.kind === 'goalEntry'
          && child.goalId === goalId && child.projectionRole !== 'prerequisiteOnly')
        return [...(owns ? [node.id] : []), ...parents(node.children)]
      })
      for (const view of [gk, lk]) {
        const node = bindings[view.viewId]
        assert.deepEqual(parents(view.rootNodes), [node])
        assert.deepEqual(find(view.viewId, node), [material])
        assert.deepEqual(find(views[4].viewId, node), [])
      }
      const merged = 'merged:' + gk.viewId + '+' + lk.viewId
      const node = bindings[merged]
      assert.deepEqual(find(merged, node), [material])
      assert.deepEqual(find('merged:' + lk.viewId + '+' + gk.viewId, node), [material])
      assert.deepEqual(find(merged, bindings[gk.viewId]), [])
      assert.deepEqual(find(gk.viewId, node), [])
      assert.deepEqual(find(merged + '+foreign', node), [])
    }
  }
  const projections = (selected: typeof materials) => {
    const result = checkViewLearningUnits(views, new Map([[math.landscapeId, math]]), graph, undefined, { materials: selected })
    assert.deepEqual(result.report.filter(f => f.level === 1), [])
    assert.equal(result.configurations.length, 7)
    return result.configurations.map(({ viewIds, projection }) => ({
      viewIds, order: projection.targetOrder, units: projection.units.map(unit =>
        [unit.id, unit.ownGoalIds, unit.preparationGoalIds, unit.closingTaskIds]),
    }))
  }
  const prior = materials.filter(m => !m.exercises.some(exercise => stocks.includes(exercise.goalId)))
  assert.deepEqual(projections(materials), projections(prior), 'Practice must preserve the course and its assessment order')
  return files
}

/** A solid of revolution can be computed without using either stock skill.
 * Every offering of that task must retain a separate assessment of both. */
function checkStockCredit(root: string, read: (path: string) => string, math: SkillLandscape, context: KnowledgeContextIndex) {
  const { graph } = context
  const beaker = '6420e4be-fcb1-537a-8367-206431e5b14e'
  const key = graph.resolve(beaker, math.landscapeId)
  const task = math.goals.find(g => g.id === beaker)!
  const prior = new Set(context.securedKeys(key).map(k => graph.goal(k).id))
  const { coveredGoalIds, ...material } = task.examData!
  assert(Array.isArray(coveredGoalIds))
  assert.equal(sha(JSON.stringify(material)), '62d65eb3bd13d70ab2a90ad6685be6b30249f1768b040c5a3d0aba4d4813123e',
    'The retained beaker task, scoring and material must not change in a coverage correction')
  for (const id of stocks) {
    assert(!prior.has(id), 'A volume problem may not require a stock calculation')
    assert(!coveredGoalIds.includes(id), 'A volume problem may not certify a stock calculation')
  }
  const model = '281e0c6e-d06d-580f-8443-4369f0ea524b'
  const mean = 'c1c80b80-733f-599d-a2fc-f4dc50eabde2'
  const pool = '0f18f4e2-efd9-58b8-9b7e-f26aa2fbf43b'
  assert(prior.has(model) && !prior.has(mean), 'Average cross section needs a local model, not the general mean theorem')
  const shared = readGoalExercises(resolve(root, 'curricula'))
  const exercise = shared.find(item => item.landscapeId === math.landscapeId && item.goalId === model)!
  assert(exercise)
  const path = gym + '/materials/mathematik/solids-of-revolution.json'
  const sources: Record<string, string> = { [path]: sha(read(path)) }
  const poolBasis = context.securedKeys(graph.resolve(pool, math.landscapeId)).map(k => graph.goal(k).id)
  assert(poolBasis.includes(mean))
  const dir = gym + '/composition-views/mathematik'
  const views = readdirSync(resolve(root, dir)).filter(file => file.endsWith('.view.json')).sort().map(file => {
    const path = dir + '/' + file
    const raw = read(path)
    sources[path] = sha(raw)
    return JSON.parse(raw) as CompositionView
  })
  const { configurations, report } = checkViewLearningUnits(views, new Map([[math.landscapeId, math]]), graph)
  assert.deepEqual(report.filter(row => row.level === 1), [])
  const counts = [0, 0]
  const hamburg = [0, 0]
  for (const { viewIds, projection } of configurations) {
    const owners = (id: string) => projection.units.filter(u =>
      u.ownGoalIds.includes(id) && !u.preparationGoalIds.includes(id))
    const view = views.find(v => v.viewId === viewIds[0])!
    const order = projection.targetOrder!
    if (view.scope.jurisdiction === 'DE-HH') {
      const upper = view.scope.stage !== 'SekI'
      for (const id of [mean, pool]) assert.equal(owners(id).length, Number(upper), id)
      if (upper && viewIds.length === 1) {
        checkPriorKnowledge(view, projection, graph, poolBasis, pool, [...stocks, mean])
        checkMap(math, view, graph, order, poolBasis, pool)
      }
      if (upper) hamburg[viewIds.length - 1]++
    }
    // Swapping two course profiles would leave the totals unchanged. The Bavarian
    // courses include the cistern and omit this beaker task. In the national course each
    // extension block has its own closing task since 27 December 2026.
    const expectedBeaker = !['DE', 'DE-BY'].includes(view.scope.jurisdiction ?? 'DE') && viewIds.some(id =>
      views.find(candidate => candidate.viewId === id)!.scope.courseProfile === 'LK')
    assert.equal(owners(beaker).length > 0, expectedBeaker, viewIds.join(' + '))
    if (!expectedBeaker) continue
    for (const id of [taskId, ...stocks, model]) {
      // A joint projection keeps both source locations until the backend
      // chooses one of them for a shared goal. Count the course only once.
      const places = owners(id)
      assert(places.length > 0 && places.length <= viewIds.length, viewIds.join(' + ') + ' · ' + id)
    }
    if (viewIds.length === 1) {
      assert(order.indexOf(model) < order.indexOf(beaker))
      const { goals } = checkMap(math, view, graph, order, [model], beaker)
      for (const language of ['de', 'en'] as const) {
        const practice = findUnitPracticeExercise(goals.get(model), [], () => undefined, language, shared)
        assert.deepEqual(practice, exercise[language])
        assert(practice?.evidenceCriteria?.length && practice.prompt.includes(language === 'de' ? 'Ein Zylinder soll' : 'a cylinder should'))
        assert(!practice.prompt.includes('34'))
        assert(practice.solution.includes('$680\\pi/20=34\\pi$') && practice.solution.includes('$107\\,\\mathrm{cm}^2$'))
        assert.equal(findUnitPracticeExercise(goals.get(beaker), [], () => undefined, language, shared), undefined)
        assert.equal(findUnitPracticeExercise({ ...goals.get(model)!, landscapeId: 'other' },
          [], () => undefined, language, shared), undefined)
      }
    }
    counts[viewIds.length - 1]++
  }
  assert.deepEqual(hamburg, [4, 2])
  assert.deepEqual(counts, [36, 36], 'Individual and combined courses offering the beaker')
  const bindings = Object.fromEntries([beaker, model, mean, pool].map(id =>
    [id, sha(JSON.stringify(goalBeforeEnglishImage(math.goals.find(g => g.id === id)!)))]))
  return { sources, bindings, configurations, views, shared, goalExercises: [path.slice('curricula/'.length)] }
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
  // The prerequisites read for grades 5 to 10 replace four steps of path A by five others.
  // Verify the exact change against the complete published path A catalog.
  const published = replayMathCoursePrerequisites(goalsBeforeEnglishImages(projectOutLearningUnits(math)),
    JSON.parse(read('app/scripts/config/math-course-prerequisite-replay-20261217.json')))
  const earlier = new KnowledgeContextIndex([{ landscapeId, subject: published.subject, goals: published.goals }])
  const pathA = earlier.securedKeys(earlier.graph.resolve(taskId, landscapeId)).map(k => earlier.graph.goal(k).id)
  const retired = ['02013455-72a0-5213-9509-ed77f7ede62b', '1a25ef44-f310-4c23-9ba8-44baec60d3b0',
    '2ae76eae-799c-463e-9ec9-82327f8209a8', 'b5de0574-93ed-409c-80ee-312211420cd6']
  const introduced = ['0bd7dc9b-c7f9-52e6-b374-a019edfd821c', '74dc4b0d-a167-564c-bdc1-5cf510aee280',
    '96c55cb6-d2c7-5145-8567-b5f570f55a8a', 'a6469c01-6ca3-5eb2-a82c-94f3d0560b32',
    'f39c49c7-003b-471a-a33e-6cfea1d7b7b1']
  assert.equal(prior.length, 89)
  assert.deepEqual([...prior, ...retired].sort(), [...pathA, ...introduced].sort())
  // The cistern needs the area model and the bridge from average to instantaneous change.
  // Check the previous 76 prerequisites as well, so replacing an unrelated skill cannot pass.
  const added = new Set([
    '2143e9e8-b176-545b-b2fa-91bbb6c8cf5c',
    '2231c29b-eb4e-51ae-9cb1-eb033bf16099',
    '2331caf2-ccb2-5492-9fc6-48763b848bae',
    '25593605-5e13-55cc-9a05-8f3d737e15e9',
    '2ae76eae-799c-463e-9ec9-82327f8209a8',
    '54148506-c23f-41b8-959b-068dd194cf15',
    '87c55be5-06a9-41e2-a0d4-c60f7c8b8078',
    'b5de0574-93ed-409c-80ee-312211420cd6',
    'c420e0be-1e74-4050-834c-d8da7f41095a',
    'ca623958-c204-5d1b-bdd0-3f76765674cb',
    'd6c3fb37-ece6-5b56-9221-1eeb21845877',
    'd98849c7-bd0b-50d4-90aa-6293a3adb211',
    'f2e42af5-67a6-477e-82ea-e65b09cc6cb3',
  ])
  const removed = '858113c5-e53b-57bb-b01f-ba95c3ddcb6f'
  assert.equal(pathA.length, 88)
  for (const id of added) assert(pathA.includes(id) && (retired.includes(id) || prior.includes(id)), id)
  assert(!prior.includes(removed))
  const previous = [...pathA.filter(id => !added.has(id)), removed].sort()
  assert.equal(previous.length, 76)
  assert.equal(sha(JSON.stringify(previous)), '6864af0ea8421b812cfbf1273134d286cd7d290c9368a75cd8da4533e56f4e68')
  const goals: Record<string, string> = {}
  for (const k of [key, ...graph.reach(key)].sort()) {
    assert.equal(graph.landscapeId(k), landscapeId)
    const goal = graph.goal(k)
    goals[goal.id] = sha(JSON.stringify(goalBeforeEnglishImage(goal)))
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
  function checkReceipt(key: string, sources: Record<string, string>, selected: Record<string, string>,
    bindings = goals, goalExercises?: string[]) {
    const base = `${proof}/applications/${key}`
    const receipt = JSON.stringify({ review: sha(read(base + '.md')), goals: bindings, foreignGoals: {}, files: sources, offers: selected, goalExercises }, null, 2) + '\n'
    if (write) writeFileSync(resolve(root, base + '.actual.json'), receipt)
    else assert.equal(read(base + '.actual.json'), receipt, 'Stale course evidence for ' + key)
  }
  checkReceipt(taskId, files, offers)
  checkReceipt('cistern_chat', { ...files, ...checkBavarianPractice(read, math, graph) },
    Object.fromEntries(Object.entries(offers).filter(([name]) => name.startsWith('de-by-'))))
  const stock = checkStockCredit(root, read, math, context)
  const { sources, bindings, goalExercises } = stock
  checkReceipt('balance_credit', { ...files, ...sources }, offers,
    { ...goals, ...bindings }, goalExercises)
  const complex = checkComplexNumberCourses(math, context, stock, read,
    (view, order, expected, exam) => checkMap(math, view, graph, order, expected, exam))
  checkReceipt('complex_credit', complex.files, complex.offers, complex.goals, complex.goalExercises)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  checkCisternCourses(resolve(import.meta.dirname, '../..'), process.argv[2] === '--write')
}
