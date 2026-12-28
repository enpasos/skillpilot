// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import type { SkillLandscape } from '../../src/landscapeTypes'
import type { CompositionView } from '../../src/utils/authoring/compositionViewAuthoring'
import type { KnowledgeContextIndex } from './knowledgeContext'
import type { readGoalExercises } from './unitLearningMaterialCatalog'
import type { ViewUnitConfiguration } from './viewLearningUnits'
import { concreteExamReadinessIssues } from './concreteExamReadiness'
import { goalBeforeEnglishImage } from './goalsBeforeEnglishImages'
import { checkTwoLanguages } from './twoLanguageCheck'

const gym = 'curricula/DE/Gymnasium'
const proof = gym + '/quality/learning-units/math-physics-learning-flow-20261214-complex-v1'
const core = '95445a98-d6c5-53e5-b4d9-b11e8a0ea962'
const extension = '29a3514b-f2fa-577f-8888-f0bd6f408194'
const previous = 'a8525adc-fad3-53f5-953f-213bd37b09e8'
const deck = '1eb0b286-2dac-5164-8d39-cd36c5704bc4'
const matrix = 'eda8580e-1f10-5dbd-9aaf-92367f40a6bd'
const basis = '8dc2c87a-cfc6-5f15-89e5-634107f5c9c7'
const product = '9a0987cd-1e6e-5c09-a602-9fda43b8f655'
const sha = (text: string) => createHash('sha256').update(text).digest('hex')

interface CourseInputs {
  views: CompositionView[]
  configurations: ViewUnitConfiguration[]
  shared: ReturnType<typeof readGoalExercises>
  sources: Record<string, string>
}

/** Split a single mixed result into two independent, non-interchangeable performances.
 * Reuse the full course projections from the stock test, including the combined courses. */
export function checkComplexNumberCourses(math: SkillLandscape, context: KnowledgeContextIndex,
  { views, configurations, shared, sources }: CourseInputs, read: (path: string) => string,
  visible: (view: CompositionView, order: string[], expected: string[], exam: string) => {
    visibleGoalIds: ReadonlySet<string>
    entries: Record<string, unknown>
  }) {
  const { graph } = context
  const files: Record<string, string> = {}
  const input = (path: string) => {
    const raw = read(path)
    files[path] = sha(raw)
    return raw
  }
  input(proof + '/review.de.md')
  const key = (id: string) => graph.resolve(id, math.landscapeId)
  const goal = (id: string) => math.goals.find(g => g.id === id)!
  const prior = (id: string) => context.securedKeys(key(id)).map(k => graph.goal(k).id)
  const goals: Record<string, string> = {}
  for (const id of [core, extension, previous, deck]) {
    for (const k of [key(id), ...graph.reach(key(id))].sort()) {
      assert.equal(graph.landscapeId(k), math.landscapeId)
      const g = graph.goal(k)
      goals[g.id] = sha(JSON.stringify(goalBeforeEnglishImage(g)))
    }
  }
  for (const [id, name, total, threshold, digest] of [
    [core, 'core', 16, 13, 'b03d7e87c4c0c85443cda31d6e1c5ada40a5aa79a9461c04d7f467f41b92c1ca'],
    [extension, 'matrix', 4, 3, '3e3de1b7c8c81a9fb418bc748270ff922a056e2521f1a7d3813c5ee54c1edcb5'],
  ] as const) {
    const task = goal(id)
    const { reviewNote, ...exam } = task.examData!
    const path = gym + '/assessments/mathematik/complex-' + name + '-20261214-v1/author-assessment.json'
    const raw = input(path)
    assert.equal(files[path], digest)
    assert(reviewNote && exam.reviewStatus === 'released')
    assert.deepEqual({ ...task, examData: { ...exam, reviewStatus: 'needs_review' } }, JSON.parse(raw))
    assert.deepEqual(concreteExamReadinessIssues(task), [])
    assert.deepEqual(checkTwoLanguages({ goals: [task] }, () => null).findings, [])
    const { maxPoints, passingPoints, steps } = exam.scoring!
    assert.deepEqual([maxPoints, passingPoints], [total, threshold])
    assert.equal(steps.reduce((sum, step) => sum + step.points, 0), total)
    for (const step of steps) assert(total - step.points < threshold, step.id)
    const known = prior(id)
    for (const covered of exam.coveredGoalIds!) assert(known.includes(covered))
    for (const test of [previous, core, extension]) assert(!known.includes(test))
  }
  assert.deepEqual(goal(matrix).requires, [product, basis])
  assert.deepEqual(goal(extension).requires, [matrix])
  assert.deepEqual(goal(extension).examData!.coveredGoalIds, [matrix])
  assert(!prior(core).includes(matrix) && !prior(core).includes(basis))
  assert(!prior(extension).includes('4f64f771-20ba-581a-86ba-bcdb1759e4d2'))
  const covered = goal(core).examData!.coveredGoalIds!
  assert.deepEqual(new Set([...covered, matrix]), new Set(goal(previous).examData!.coveredGoalIds))
  // A canonicalSubtree entry can lose a task or lesson without a change to the view
  // or its prerequisites. Include the sections that place this unit in the catalog.
  const placements = new Set([core, extension, previous, deck, matrix, ...covered])
  for (const section of math.goals) {
    if (section.contains?.some(id => placements.has(id))) goals[section.id] = sha(JSON.stringify(goalBeforeEnglishImage(section)))
  }
  const practice = gym + '/materials/mathematik/complex-multiplication.json'
  input(practice)
  const exercises = shared.filter(item => item.landscapeId === math.landscapeId && item.goalId === matrix)
  assert.equal(exercises.length, 1)
  for (const [lang, digest] of [
    ['de', 'a38c6e282ae16203388eeccb9773abc6f98f766878b5406a8f28409af434ec67'],
    ['en', '669a88db2ef34cd8ba337c87d38aaf6552265dca5e9adf5bfb4e7e100051e7ea'],
  ] as const) {
    const { prompt, solution } = exercises[0][lang]
    // The learner sees only the second column 3-2i, the image of i, and has to find the factor.
    assert(prompt.includes('\\begin{pmatrix}3\\\\-2\\end{pmatrix}') && !prompt.includes('-2-3i') && solution.includes('-2-3i'))
    const cards: { id: string, originGoalIds: string[], tags: string[] }[] = JSON.parse(input(
      gym + '/memory-decks/de_gymnasium_math_flashcards_complex_parameter.' + lang + '.json')).cards
    const additions = cards.filter(card => card.originGoalIds.includes(matrix))
    assert.equal(additions.length, 1)
    assert.equal(sha(JSON.stringify(additions[0], null, 2) + '\n'), digest)
    assert.deepEqual(additions[0].originGoalIds, [matrix])
    assert(!additions[0].tags.includes('GK'))
  }
  const offers: Record<string, string> = {}
  const counts = { GK: 0, LK: 0, joint: 0 }
  const formerNationalGk = new Set(['de-de-gym-math-gk', 'de-de-gym-sekii-math-gk'])
  const paths = Object.keys(sources).filter(path => path.endsWith('.view.json'))
  assert.equal(paths.length, views.length)
  for (const { viewIds, projection } of configurations) {
    const owners = (id: string) => projection.units.filter(u =>
      u.ownGoalIds.includes(id) && !u.preparationGoalIds.includes(id))
    // A joint course can have two valid sequences. Its units specify membership,
    // while each source view supplies a verifiable order before the assessment.
    const order = projection.targetOrder
    const targets = order ?? projection.units.flatMap(u => u.ownGoalIds.filter(id => !u.preparationGoalIds.includes(id)))
    const name = viewIds.join(' + ')
    assert(!targets.includes(previous) && !owners(previous).length, name)
    const common = owners(deck).length > 0
    const advanced = owners(matrix).length > 0
    // Both national GK profiles finish without the complex-number extension.
    // Its goals and its cards stay available in the LK and the joint course.
    if (viewIds.some(id => id.startsWith('de-de-gym-'))) {
      const offered = viewIds.some(id => id.endsWith('-lk'))
      assert.equal(common, offered, name)
      assert.equal(advanced, offered, name)
      if (viewIds.length === 1 && formerNationalGk.has(viewIds[0])) {
        assert(!targets.some(id => covered.includes(id) || id === product), name)
        formerNationalGk.delete(viewIds[0])
      }
      // Since 27 December 2026 every extension block of the national course ends with its own closing task.
      // The two older tasks stay in the courses of the states.
      assert(!targets.includes(core) && !targets.includes(extension), name)
      continue
    }
    assert.equal(owners(core).length, Number(common), name)
    assert.equal(owners(extension).length, Number(common && advanced), name)
    if (!common) continue
    for (const id of advanced ? [core, extension] : [core]) {
      assert.equal(targets.filter(g => g === id).length, 1, name)
      for (const step of goal(id).examData!.coveredGoalIds!) {
        assert(targets.includes(step), name + ' · ' + step)
        if (viewIds.length === 1) assert(order && order.indexOf(step) < order.indexOf(id), name + ' · ' + step)
      }
    }
    if (!advanced) assert(!targets.includes(extension) && !targets.includes(matrix))
    if (viewIds.length > 1) {
      assert(advanced)
      counts.joint++
      continue
    }
    const i = views.findIndex(v => v.viewId === viewIds[0])
    const level = advanced ? 'LK' : 'GK'
    assert.equal(views[i].scope.courseProfile, level, name)
    assert(order)
    const expected = advanced ? [...covered, matrix, extension, basis] : covered
    const { visibleGoalIds, entries } = visible(views[i], order, expected, core)
    for (const id of advanced ? [previous] : [previous, matrix, extension]) {
      assert(!visibleGoalIds.has(id) && !entries[id], name + ' · unexpected ' + id)
    }
    counts[level]++
    const path = paths[i]
    offers[path.split('/').at(-1)!.replace('.view.json', '')] = sources[path]
  }
  assert.equal(formerNationalGk.size, 0)
  assert.deepEqual(counts, { GK: 12, LK: 12, joint: 12 })
  return { files, offers, goals, goalExercises: [practice.slice('curricula/'.length)] }
}
