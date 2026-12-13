// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { prepareLandscapeEntries, type LandscapeEntry } from '../src/hooks/useLandscapes'
import type { CompositionView, CompositionViewNode } from '../src/utils/authoring/compositionViewAuthoring'
import { viewUnitPreparationPlacements } from '../src/utils/authoring/compositionViewLearningUnits'
import { applyCompositionViewProjection, applyPersonalCurriculumProjection } from '../src/utils/compositionViewRuntime'
import { courseOfTaskRule, tasksOutsideCourse } from '../src/utils/courseTaskScope'
import { deriveLearnerUnitMapPreview } from '../src/utils/learnerNavigation/learnerUnitMapPreview'
import { buildLearnerUnitMapProjection } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildLearnerNavigationProjection, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { loadCanonicalCatalog } from './deriveKnowledgeContext'
import { concreteExamReadinessIssues } from './lib/concreteExamReadiness'
import { KnowledgeContextIndex } from './lib/knowledgeContext'
import type { UnitGraph } from './lib/learningUnitContracts'
import { checkViewLearningUnits, projectSourceViewUnits, repositoryUnitMaterials } from './lib/viewLearningUnits'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import { checkTwoLanguages } from './lib/twoLanguageCheck'

/** Apply the independent omission probes only to the exact reviewed exercises and marking rules. */
export function checkMotionAssessmentReview(root: string, physics: SkillLandscape, write = false) {
  const dir = resolve(root, 'curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-motion-v1/assessment')
  const read = (file: string) => readFileSync(resolve(dir, file), 'utf8')
  const reviewed = (file: string) => {
    const source = read(file)
    const review = read(dirname(file) + '/review.de.md')
    const digest = createHash('sha256').update(source).digest('hex')
    assert(review.includes('| ' + file.split('/').at(-1) + ' | ' + digest + ' |'), file)
    return JSON.parse(source)
  }
  const find = (prefix: string) => {
    const matches = physics.goals.filter(goal => goal.id.startsWith(prefix))
    assert.equal(matches.length, 1, prefix)
    return matches[0]
  }
  for (const { id, description, descriptionEn } of reviewed('ziele.json')) {
    const live = find(id)
    assert.equal(live.description, description)
    assert('descriptionEn' in live)
    assert.equal(live.descriptionEn, descriptionEn)
  }
  const cases = [
    ['measurement/messung', 'cd182a3c', 'ce431132', 3],
    ['measurement/gleichfoermig', '74cc92a7', '971beafa', 3],
    ['flaechen', '092df3f3', '1e459a1b', 3],
    ['momentan', '235a6d5f', 'bf8517a9', 2],
  ] as const
  for (const [file, prefix, origin, parts] of cases) {
    const draft: LearningGoal = reviewed(file + '.json')
    const live = find(prefix)
    const exam = live.examData!
    assert.equal(exam.reviewStatus, 'released')
    assert(exam.reviewNote?.trim())
    assert.deepEqual(live, { ...draft, examData: { ...draft.examData,
      reviewStatus: exam.reviewStatus, reviewNote: exam.reviewNote } }, file)
    assert.deepEqual(checkTwoLanguages({ goals: [live] }, () => null).findings, [])
    assert.deepEqual(live.requires, [find(origin).id])
    assert.deepEqual(exam.coveredGoalIds, [find(origin).id])
    const material = readFileSync(resolve(root, exam.sourceArtifactPath!), 'utf8')
    for (const s of [exam.taskContent, exam.solutionContent, exam.taskContentEn, exam.solutionContentEn,
      ...exam.scoring.steps.flatMap(step => [step.description, step.descriptionEn])]) {
      assert(s && material.includes(s), 'Published task or marking rule differs from ' + file)
    }
    const { steps, maxPoints, passingPoints } = exam.scoring
    assert.deepEqual(steps.map(s => s.points), Array(parts).fill(4))
    assert.equal(maxPoints, parts * 4)
    assert.equal(passingPoints, maxPoints - 2)
    for (const omitted of steps) {
      // The independent review verifies when the step earns zero and checks alternative solutions.
      const bestWithout = steps.filter(s => s !== omitted).reduce((sum, s) => sum + s.points, 0)
      assert(bestWithout < passingPoints, file + '/' + omitted.id)
    }
    assert(maxPoints - parts * 0.5 >= passingPoints, 'One small slip per part')
  }

  // Numerical controls for the two different interpretations of a graph.
  const velocities = [4 / 2, 0 / 3, -3 / 1]
  assert.deepEqual(velocities, [2, 0, -3])
  const turn = 4 + 4 / ((4 - (-2)) / (10 - 4))
  const areas = [(4 - 2) * 4, (turn - 4) * 4 / 2, -(10 - turn) * 2 / 2, -(12 - 10) * 2]
  const displacement = areas.reduce((sum, area) => sum + area, 0)
  const distance = areas.reduce((sum, area) => sum + Math.abs(area), 0)
  assert.deepEqual([turn, -5 + areas[0] + areas[1], displacement, -5 + displacement, distance], [8, 11, 10, 5, 22])
  const mean = (2 - 10) / (5 - 1)
  const slope = (-3 - 13) / (4 - 0)
  assert.deepEqual([mean, slope, Math.abs(slope)], [-2, -4, 4])

  // Both of these straight lines intersect all four measurement intervals.
  for (const [x0, speed] of [[78, -17], [77, -16.5]]) {
    for (const [t, x] of [[2, 78], [3, 60], [5, 28], [6, 10]]) {
      assert(Math.abs(x0 + speed * (t - 2) - x) <= 1)
    }
  }
  checkDisplacementOffers(root, physics, find('092df3f3'), find('1e459a1b'), write)
}

const gym = 'curricula/DE/Gymnasium'
const evidence = gym + '/quality/learning-units'
const motion = evidence + '/math-physics-learning-flow-20261213-motion-v1/assessment'
const sha = (text: string) => createHash('sha256').update(text).digest('hex')

/** A preparation-only section is absent from the regular units. Exercise the real map
 * with the prerequisite closure of these seeds as a fixture, without any learner state. */
function checkPreparationMap(catalog: SkillLandscape[], graph: UnitGraph, view: CompositionView,
  order: string[], ids: string[], rate: string, section: string) {
  const seeds = new Set(order)
  const paths = new Map<string, string[]>()
  const pending = order.map(id => ({ key: graph.resolve(id, view.landscapeId), path: [id] }))
  for (const { key, path } of pending) {
    if (paths.has(key)) continue
    paths.set(key, path)
    for (const next of graph.directAtomicRequires(key)) pending.push({ key: next, path: [...path, graph.goal(next).id] })
  }
  const keys = [...paths.keys()]
  const subjects = new Set(keys.map(key => graph.landscapeId(key)))
  const source = prepareLandscapeEntries(structuredClone(catalog.filter(c => subjects.has(c.landscapeId))))
  const personal: LandscapeEntry[] = source.map(entry => {
    const own = keys.filter(key => graph.landscapeId(key) === entry.meta.landscapeId)
    const targetGoalIds = own.map(key => graph.goal(key).id)
    const requiredByPaths = Object.fromEntries(own.filter(key => !seeds.has(graph.goal(key).id))
      .map(key => [graph.goal(key).id, paths.get(key)!]))
    return { ...entry, meta: { ...entry.meta, personalCurriculumProjection: {
      revision: 'atomic-prerequisite-learning-v1', rootLandscapeId: view.landscapeId, scopeRevision: 'motion-test',
      seedAtomicGoalIds: targetGoalIds.filter(id => seeds.has(id)), targetGoalIds, requiredByPaths,
    } } }
  })
  const authored = normalizeLearnerProjectedEntries(applyCompositionViewProjection(source, view))
  const placed = applyPersonalCurriculumProjection(authored, personal)
  const all = (entries: LandscapeEntry[]) => new Map(entries.flatMap(e => e.goals.map(g => [g.id, g] as const)))
  const goals = all(placed)
  const nav = buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
  const rootGoals = [...nav.navigationGoals.values()].filter(g => g.tags?.includes('root') && g.landscapeId === view.landscapeId)
  const visibleGoalIds = new Set(rootGoals.map(g => g.id))
  for (const id of visibleGoalIds) for (const child of nav.childrenByParent.get(id) ?? []) visibleGoalIds.add(child)
  const input = { rootGoals, goalIndexAll: nav.navigationGoals, canonicalGoalIndexAll: all(source), visibleGoalIds,
    visibleChildrenByParent: nav.childrenByParent, landscapeSources: placed, materials: repositoryUnitMaterials() }
  const { units, after, memberUnits } = deriveLearnerUnitMapPreview(input)
  const map = buildLearnerUnitMapProjection({ ...input, units, after, memberUnits })
  for (const id of [...ids, rate]) assert(visibleGoalIds.has(id) && map.entries[id], view.viewId + ':' + id)
  assert(!seeds.has(rate))
  assert(map.entryPaths?.[rate]?.includes(`composition:${view.viewId}:structure:${section}`), view.viewId)
}

function checkDisplacementOffers(root: string, physics: SkillLandscape, task: LearningGoal, area: LearningGoal, write: boolean) {
  const read = (file: string) => readFileSync(resolve(root, file), 'utf8')
  const base = `${evidence}/applications/${task.id}`
  const review = read(base + '.md')
  const source = task.examData!.sourceArtifactPath!
  const files = Object.fromEntries([source, motion + '/review.de.md', motion + '/flaechen.json', motion + '/ziele.json']
    .map(path => [path, sha(read(path))]))
  assert(review.includes(files[source]), 'The bilingual handout needs a matching review')
  assert.deepEqual(concreteExamReadinessIssues(task), [])

  const catalog = loadCanonicalCatalog(resolve(root, gym, 'canonical')) as unknown as SkillLandscape[]
  const { landscapeId } = physics
  const context = new KnowledgeContextIndex(catalog.map(c => ({
    landscapeId: c.landscapeId, subject: c.subject, goals: c.landscapeId === landscapeId ? physics.goals : c.goals,
  })))
  const { graph } = context
  const key = graph.resolve(task.id, landscapeId)
  const prerequisite = graph.resolve(area.id, landscapeId)
  const rate = '13b338eb-f761-5817-9058-11043b9cb253'
  assert.deepEqual(graph.directAtomicRequires(key), [prerequisite])
  assert.deepEqual(new Set(graph.directAtomicRequires(prerequisite).map(k => graph.goal(k).id)),
    new Set([rate, '971beafa-6ba5-4c82-ac8b-7ebf66eec3dd', 'd6c3fb37-ece6-5b56-9221-1eeb21845877']))
  const prior = context.securedKeys(key)
  assert.equal(prior.length, 43)
  const goals: Record<string, string> = {}
  const foreignGoals: Record<string, Record<string, string>> = {}
  for (const id of [key, ...graph.reach(key)].sort()) {
    const row = graph.goal(id)
    const owner = catalog.find(c => c.landscapeId === graph.landscapeId(id))!
    const bindings = owner.landscapeId === landscapeId ? goals : (foreignGoals[owner.subject!.toLowerCase()] ??= {})
    bindings[row.id] = sha(JSON.stringify(row))
  }

  const names = ['de-he-sekii-gk', 'de-he-sekii-lk', 'de-by-seki', 'de-be-sekii-gk', 'de-be-sekii-lk']
  const raw = names.map(name => read(`${gym}/composition-views/physik/${name}.view.json`))
  const views: CompositionView[] = raw.map(text => JSON.parse(text))
  const result = checkViewLearningUnits(views, new Map([[landscapeId, physics]]), graph)
  assert.deepEqual(result.report.filter(f => f.level === 1), [])
  const offers: Record<string, string> = {}
  for (const [i, view] of views.entries()) {
    const { jurisdiction, courseProfile, stage } = view.scope
    const name = names[i]
    assert.equal(jurisdiction, name.slice(0, 5).toUpperCase())
    assert.equal(stage, name.endsWith('-seki') ? 'SekI' : 'SekII')
    assert.equal(courseProfile, stage === 'SekI' ? undefined : name.slice(-2).toUpperCase())
    const matches = result.configurations.filter(c => c.viewIds.length === 1 && c.viewIds[0] === view.viewId)
    assert.equal(matches.length, 1, name)
    const { projection } = matches[0]
    const order = projection.targetOrder!
    for (const course of courseProfile ? [courseProfile] : [undefined, 'GK', 'LK']) {
      const excluded = tasksOutsideCourse(physics.goals, courseOfTaskRule(physics, course, jurisdiction))
      assert(!excluded.has(task.id), name)
      const current = course === courseProfile ? projection : projectSourceViewUnits(physics, view, { graph, courseProfile: course })
      const targets = current.targetOrder!
      assert(targets.indexOf(area.id) >= 0 && targets.indexOf(area.id) < targets.indexOf(task.id), name)
      for (const id of [area.id, task.id]) {
        assert.equal(current.units.filter(u => u.ownGoalIds.includes(id) && !u.preparationGoalIds.includes(id)).length, 1, name)
      }
    }

    // Only explicit acquisition placements count. A mention as prerequisiteOnly at
    // the end of the source tree is not a teaching place before the first consumer.
    const placements = viewUnitPreparationPlacements(view)
    const positions = new Map<string, number>()
    let index = 0
    function visit(nodes: CompositionViewNode[]) {
      for (const n of nodes) {
        if (n.kind === 'structure') visit(n.children)
        else if (n.kind !== 'landscapeEntry') {
          index++
          if (n.projectionRole === 'prerequisiteOnly') {
            if (n.acquisitionPlacement) positions.set(n.goalId, index)
          } else for (const atom of graph.atoms(graph.resolve(n.goalId, landscapeId))) {
            const id = graph.goal(atom).id
            if (order.includes(id) && !positions.has(id)) positions.set(id, index)
          }
        }
      }
    }
    visit(view.rootNodes)
    for (const id of prior) {
      const required = graph.goal(id).id
      const regular = order.includes(required)
      if (!regular) assert.equal([...placements.values()].filter(list => list.includes(required)).length, 1, name + ':' + required)
      for (const consumer of [key, ...prior]) {
        const target = graph.goal(consumer).id
        if (!order.includes(target) || !graph.reach(consumer).has(id)) continue
        assert(regular ? order.indexOf(required) < order.indexOf(target) : positions.get(required)! < positions.get(target)!,
          name + ': ' + required + ' before ' + target)
      }
    }
    const section = [...placements].find(([, list]) => list.includes(rate))?.[0]
    assert(section, name)
    checkPreparationMap(catalog, graph, view, order, [area.id, task.id], rate, section)
    offers[name] = sha(raw[i])
  }
  const receipt = JSON.stringify({ review: sha(review), goals, foreignGoals, files, offers }, null, 2) + '\n'
  if (write) writeFileSync(resolve(root, base + '.actual.json'), receipt)
  else assert.equal(read(base + '.actual.json'), receipt, 'Stale displacement application evidence')
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(import.meta.dirname, '../..')
  const physics = JSON.parse(readFileSync(resolve(root, gym, 'canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json'), 'utf8'))
  checkMotionAssessmentReview(root, physics, process.argv[2] === '--write')
}
