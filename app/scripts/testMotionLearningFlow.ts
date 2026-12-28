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
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../src/utils/curriculumDisplay'
import { buildUnitFlashcardActions, cardDeckIdsByScope, findUnitMaterialScopes, mapDeckGoalIds,
  placeUnitLearningResources, unitResourcePlacements } from '../src/components/learningUnitMap/unitLearningMaterialActions'
import { convertLearningGoal, type UiGoal } from '../src/goalTypes'
import { findUnitPracticeExercise, isUnitMaterialSource } from '../src/utils/unitLearningMaterial'
import { selectPracticeCards } from '../src/utils/flashcardPractice'
import { getSrsFilterTagsForGoal } from '../src/utils/srsTags'
import { getLearningScopeRelations } from '../src/components/learningUnitMap/scopeRelations'
import { placeLearnerTreeUnits } from '../src/utils/catalogUnitsByRule'
import { buildLearnerUnitMapProjection, filterLearnerUnitMapToSubjects } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildLearnerNavigationProjection, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { loadCanonicalCatalog } from './deriveKnowledgeContext'
import { concreteExamReadinessIssues } from './lib/concreteExamReadiness'
import { acceptedExerciseSha256 } from './lib/correctedExercise'
import { goalBeforeEnglishImage } from './lib/goalsBeforeEnglishImages'
import { KnowledgeContextIndex } from './lib/knowledgeContext'
import type { UnitGraph } from './lib/learningUnitContracts'
import { checkViewLearningUnits, inProfileMergeOrder, projectSourceViewUnits, repositoryUnitMaterials } from './lib/viewLearningUnits'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import { readGoalExercises } from './lib/unitLearningMaterialCatalog'
import { checkTwoLanguages } from './lib/twoLanguageCheck'
import { checkPathAAssessments } from './lib/pathAAssessmentReview'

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
    if (prefix === 'cd182a3c') assert.deepEqual(draft.examData!.coveredStrands, [])
    assert.deepEqual(live, { ...draft, examData: { ...draft.examData,
      ...(prefix === 'cd182a3c' ? { coveredStrands: ['LI_BEWEGUNG'] } : {}),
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
  const catalog = loadCanonicalCatalog(resolve(root, gym, 'canonical')) as unknown as SkillLandscape[]
  const context = new KnowledgeContextIndex(catalog.map(c => ({
    landscapeId: c.landscapeId, subject: c.subject, goals: c.landscapeId === physics.landscapeId ? physics.goals : c.goals,
  })))
  checkDisplacementOffers(root, catalog, context, physics, find('092df3f3'), find('1e459a1b'), write)
  checkEarlyMotion(root, catalog, context.graph, physics, find, write)
}

const gym = 'curricula/DE/Gymnasium'
const evidence = gym + '/quality/learning-units'
const motion = evidence + '/math-physics-learning-flow-20261213-motion-v1/assessment'
const sha = (text: string) => createHash('sha256').update(text).digest('hex')

function motionScope(catalog: SkillLandscape[], graph: UnitGraph, landscapeId: string, order: string[]) {
  const seeds = new Set(order)
  const paths = new Map<string, string[]>()
  const pending = order.map(id => ({ key: graph.resolve(id, landscapeId), path: [id] }))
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
      revision: 'atomic-prerequisite-learning-v1', rootLandscapeId: landscapeId, scopeRevision: 'motion-test',
      seedAtomicGoalIds: targetGoalIds.filter(id => seeds.has(id)), targetGoalIds, requiredByPaths,
    } } }
  })
  return { source, personal, seeds, paths }
}

function motionMap(source: LandscapeEntry[], tree: LandscapeEntry[], landscapeSources: LandscapeEntry[], subject?: string) {
  const all = (entries: LandscapeEntry[]) => new Map(entries.flatMap(e => e.goals.map(g => [g.id, g] as const)))
  const goals = all(tree)
  const nav = buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
  const rootGoals = [...nav.navigationGoals.values()].filter(g => g.tags?.includes('root') && (!subject || g.landscapeId === subject))
  const visibleGoalIds = new Set(rootGoals.map(g => g.id))
  for (const id of visibleGoalIds) for (const child of nav.childrenByParent.get(id) ?? []) visibleGoalIds.add(child)
  const input = { rootGoals, goalIndexAll: nav.navigationGoals, canonicalGoalIndexAll: all(source), visibleGoalIds,
    visibleChildrenByParent: nav.childrenByParent, landscapeSources, materials: repositoryUnitMaterials() }
  const { units, after, memberUnits } = deriveLearnerUnitMapPreview(input)
  const map = buildLearnerUnitMapProjection({ ...input, units, after, memberUnits })
  return { map, visibleGoalIds, navigationGoals: nav.navigationGoals }
}

/** A preparation-only section is absent from the regular units. Exercise the real map
 * with the prerequisite closure of these seeds as a fixture, without any learner state. */
function checkPreparationMap(catalog: SkillLandscape[], graph: UnitGraph, view: CompositionView,
  order: string[], ids: string[], rate: string, section: string) {
  const { source, personal, seeds } = motionScope(catalog, graph, view.landscapeId, order)
  const authored = normalizeLearnerProjectedEntries(applyCompositionViewProjection(source, view))
  const placed = applyPersonalCurriculumProjection(authored, personal)
  const { map, visibleGoalIds } = motionMap(source, placed, placed, view.landscapeId)
  for (const id of [...ids, rate]) assert(visibleGoalIds.has(id) && map.entries[id], view.viewId + ':' + id)
  assert(!seeds.has(rate))
  assert(map.entryPaths?.[rate]?.includes(`composition:${view.viewId}:structure:${section}`), view.viewId)
}

function acquisitionPositions(view: CompositionView, graph: UnitGraph, seeds: Set<string>) {
  // Only explicit acquisition placements count. A mention as prerequisiteOnly at
  // the end of the source tree is not a teaching place before the first consumer.
  const positions = new Map<string, number>()
  let index = 0
  function visit(nodes: CompositionViewNode[]) {
    for (const n of nodes) {
      if (n.kind === 'structure') visit(n.children)
      else if (n.kind !== 'landscapeEntry') {
        index++
        if (n.projectionRole === 'prerequisiteOnly') {
          if (n.acquisitionPlacement) positions.set(n.goalId, index)
        } else for (const atom of graph.atoms(graph.resolve(n.goalId, view.landscapeId))) {
          const id = graph.goal(atom).id
          if (seeds.has(id) && !positions.has(id)) positions.set(id, index)
        }
      }
    }
  }
  visit(view.rootNodes)
  return positions
}

function checkDisplacementOffers(root: string, catalog: SkillLandscape[], context: KnowledgeContextIndex,
  physics: SkillLandscape, task: LearningGoal, area: LearningGoal, write: boolean) {
  const read = (file: string) => readFileSync(resolve(root, file), 'utf8')
  const base = `${evidence}/applications/${task.id}`
  const review = read(base + '.md')
  const source = task.examData!.sourceArtifactPath!
  const files = Object.fromEntries([source, motion + '/review.de.md', motion + '/flaechen.json', motion + '/ziele.json']
    .map(path => [path, sha(read(path))]))
  assert(review.includes(files[source]), 'The bilingual handout needs a matching review')
  assert.deepEqual(concreteExamReadinessIssues(task), [])

  const { landscapeId } = physics
  const { graph } = context
  const key = graph.resolve(task.id, landscapeId)
  const prerequisite = graph.resolve(area.id, landscapeId)
  const rate = '13b338eb-f761-5817-9058-11043b9cb253'
  assert.deepEqual(graph.directAtomicRequires(key), [prerequisite])
  assert.deepEqual(new Set(graph.directAtomicRequires(prerequisite).map(k => graph.goal(k).id)),
    new Set([rate, '971beafa-6ba5-4c82-ac8b-7ebf66eec3dd', 'd6c3fb37-ece6-5b56-9221-1eeb21845877']))
  const prior = context.securedKeys(key)
  assert.equal(prior.length, 43)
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

    const placements = viewUnitPreparationPlacements(view)
    const positions = acquisitionPositions(view, graph, new Set(order))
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
  checkReceipt(root, catalog, graph, landscapeId, base, [task.id], files, offers, write)
}

function checkReceipt(root: string, catalog: SkillLandscape[], graph: UnitGraph, landscapeId: string,
  base: string, ids: string[], files: Record<string, string>, offers: Record<string, string>, write: boolean,
  goalExercises?: string[]) {
  const keys = new Set(ids.flatMap(id => {
    const key = graph.resolve(id, landscapeId)
    return [key, ...graph.reach(key)]
  }))
  const goals: Record<string, string> = {}
  const foreignGoals: Record<string, Record<string, string>> = {}
  for (const id of [...keys].sort()) {
    const row = graph.goal(id)
    const owner = catalog.find(c => c.landscapeId === graph.landscapeId(id))!
    const bindings = owner.landscapeId === landscapeId ? goals : (foreignGoals[owner.subject!.toLowerCase()] ??= {})
    bindings[row.id] = sha(JSON.stringify(goalBeforeEnglishImage(row)))
  }

  const read = (file: string) => readFileSync(resolve(root, file), 'utf8')
  const review = read(base + '.md')
  const receipt = JSON.stringify({ review: sha(review), goals, foreignGoals, files, offers, goalExercises }, null, 2) + '\n'
  if (write) writeFileSync(resolve(root, base + '.actual.json'), receipt)
  else assert.equal(read(base + '.actual.json'), receipt, 'Stale evidence for ' + base)
}

/**
 * Every board draws its Hasse diagram (Graph Definition §11.5; a stage and the map's root as well since the Product
 * Owner's decision of 19 December 2026): an arrow that a longer path implies is not drawn, a backward one always is.
 * A requirement without an arrow of its own holds when the drawn forward arrows of the lowest board holding both
 * goals lead from the node of the one to the node of the other. Returns that board and its two nodes.
 */
/** Whether a node of the map is the folder of this view section. Two subjects share one folder per period
 * (Product Owner, 19 December 2026); each section then leads to it as an alias. */
function inFolder(map: ReturnType<typeof earlyMap>['map'], id: string, section: string) {
  return id === section || id.endsWith(':' + section) || Object.entries(map.entryPaths ?? {})
    .some(([alias, path]) => alias.endsWith(':' + section) && !map.entries[alias] && path.at(-2) === id)
}

function impliedForward(map: ReturnType<typeof earlyMap>['map'], trail: Map<string, string[]>, need: string, goal: string) {
  if (!trail.has(need) || !trail.has(goal)) return undefined
  const up = [...trail.get(need)!, need]
  const down = [...trail.get(goal)!, goal]
  let depth = 0
  while (depth < up.length && depth < down.length && up[depth] === down[depth]) depth++
  const [board, from, to] = [up[depth - 1], up[depth], down[depth]]
  if (board === undefined || from === undefined || to === undefined) return undefined
  // Folders shared by both subjects can show a demand against the calendar of a Land. Such a board
  // has no reduced order, but its declared steps still lead from the earlier to the later year.
  const relations = getLearningScopeRelations(map, board)
  if (!map.entries[board]?.boardOrder && !relations.some(edge => edge.backward)) return undefined
  const forward = relations.filter(edge => !edge.backward)
  const reached = new Set([from])
  for (let grown = true; grown;) {
    grown = false
    for (const edge of forward) if (reached.has(edge.source) && !reached.has(edge.target)) {
      reached.add(edge.target)
      grown = true
    }
  }
  return reached.has(to) ? { board, source: from, target: to, backward: false } : undefined
}

/** The same target sets feed the learner tree and map, including the combined subject board.
 * Retain the full index for edge resolution, but offer only targets and their prerequisites. */
function earlyMap(catalog: SkillLandscape[], graph: UnitGraph, selected: CompositionView[], order: string[]) {
  const subjects = new Set(selected.map(view => view.landscapeId))
  const { source, personal, paths, seeds } = motionScope(catalog, graph, CANONICAL_GYMNASIUM_ROOT_ID, order)
  const visible = new Set([...paths.keys()].map(k => graph.goal(k).id))
  for (const entry of source) if (subjects.has(entry.meta.landscapeId)) {
    for (const g of entry.goals) if (g.type === 'cluster' || g.contains.length) visible.add(g.id)
  }
  const keep = (ref: string) => visible.has(ref.split(':').at(-1)!)
  const clipped = personal.map(entry => ({ ...entry, goals: entry.goals.filter(g => visible.has(g.id))
    .map(g => ({ ...g, requires: g.requires.filter(keep), contains: g.contains.filter(keep) })) }))
  const composed = selected.reduce<LandscapeEntry[]>((entries, view) => applyCompositionViewProjection(entries, view), clipped)
  const materials = repositoryUnitMaterials()
  const tree = placeLearnerTreeUnits(composed, { catalogUnitLandscapeIds: [], learnerSourceEntries: clipped, language: 'de', materials })
  const { map: full, visibleGoalIds, navigationGoals } = motionMap(source, tree.entries, clipped)
  const map = filterLearnerUnitMapToSubjects(full, subjects)
  const trail = new Map<string, string[]>()
  function visit(id: string, parents: string[]) {
    if (trail.has(id)) return
    trail.set(id, parents)
    for (const child of map.entries[id].children ?? []) visit(child, [...parents, id])
  }
  visit(map.rootId, [])
  const regular = (id: string) => assert(seeds.has(id) && visibleGoalIds.has(id) && trail.has(id),
    selected.map(v => v.viewId).join('|') + ': missing regular goal ' + id)
  return { map, regular, trail, seeds, visibleGoalIds, navigationGoals }
}

/** A quantity in TeX as it was written before: "$-16\\,\\mathrm{m/s}$" becomes "$-16 m/s$". */
const plainUnits = (text: string) => text.replaceAll('{,}', ',').replaceAll('\\,\\%', ' %')
  .replace(/\\,\\mathrm\s*(?:\{([^}]+)\}|(\w))/gu, (_, group, letter) => ' ' + (group ?? letter).replace('^2', '²'))

/** Check the quantities in the actual DE/EN exercises selected by the learner map. */
function checkAccelerationPractice(find: (prefix: string) => LearningGoal, goal: (g: LearningGoal) => UiGoal,
  practice: ReturnType<typeof readGoalExercises>, localMaterials: ReturnType<typeof repositoryUnitMaterials>) {
  const [mean, acceleration, laws, experiment, stopping] =
    ['19872eeb', 'e4b38061', '262f807a', '677a192d', '4a2bf015'].map(find)
  const fallUnit = localMaterials.find(m => m.unit.compositionNodeId === 'physics-e1-accelerated-and-free-fall')!
  const local = fallUnit.exercises.filter(e => e.goalId === acceleration.id)
  assert.equal(local.length, 1)
  assert(!local[0].requiredForRegularLearning)
  assert.deepEqual(experiment.requires, [find('13b338eb').id])
  const exams = [[find('3c5bfda6'), mean], [find('627f0953'), laws], [find('7c2a3450'), experiment],
    [find('f13ca187'), acceleration]]
  for (const [test, skill] of exams) {
    assert.deepEqual(test.examData?.coveredGoalIds, [skill.id])
    assert(!practice.some(ex => ex.goalId === test.id))
  }
  for (const lang of ['de', 'en'] as const) {
    const shared = (g: LearningGoal) => {
      const matches = practice.filter(ex => ex.goalId === g.id)
      assert.equal(matches.length, 1, g.id)
      const exercise = findUnitPracticeExercise(goal(g), [], () => undefined, lang, practice)
      assert(exercise)
      assert.deepEqual(exercise, matches[0][lang])
      return exercise
    }
    const [lift, ramp, video, windows, stop] = [mean, acceleration, laws, experiment, stopping].map(shared)
    const pass = shared(find('fbecbd60'))
    const inUnit = (g: LearningGoal) => findUnitPracticeExercise(goal(g),
      [fallUnit.unit.compositionNodeId], () => fallUnit, lang, practice)
    const fall = inUnit(acceleration)
    assert(fall)
    assert.deepEqual(fall, local[0][lang])
    assert.notEqual(fall.prompt, ramp.prompt)
    assert.deepEqual(inUnit(laws), video)
    for (const [test] of exams) assert.equal(inUnit(test), undefined)
    for (const exercise of [lift, ramp, video, windows, stop, fall, pass]) {
      assert(exercise.title.trim() && exercise.prompt.trim() && exercise.hint.trim() && exercise.solution.trim())
      assert((exercise.evidenceCriteria?.length ?? 0) >= 3, exercise.title)
    }

    // Keep signed values and units together. A velocity must never pass as a position or acceleration.
    const values = (text: string, unit: string) =>
      [...plainUnits(text)
        .matchAll(/([+−-]?\d+(?:[.,]\d+)?) (m\/s²|m\/s|cm|ms|m|s)(?![\p{L}²/])/gu)]
        .filter(m => m[2] === unit).map(m => {
          assert(!m[1].includes(lang === 'de' ? '.' : ','), m[0])
          return Number(m[1].replace('−', '-').replace(',', '.'))
        })
    const shows = (exercise: typeof lift, unit: string, ...expected: number[]) => {
      const actual = values(exercise.solution, unit)
      for (const n of expected) assert(actual.includes(Number(n.toFixed(2))), exercise.title + ' / ' + n + ' ' + unit)
    }

    // The highest point is only halfway to the catch at the release height.
    // The second pass is higher but lands closer, even at the same launch speed.
    const [sketch, ...extension] = pass.evidenceCriteria!
    assert(sketch.includes(lang === 'de' ? 'genügt die begründete Skizze' : 'is sufficient for this learning goal'))
    assert(extension.every(part => part.startsWith(lang === 'de'
      ? 'Angeleitete Weiterarbeit zur Flugweite' : 'Guided practice on range')))
    const [gravity] = values(pass.prompt, 'm/s²')
    const [horizontal, vertical] = values(pass.prompt, 'm/s')
    assert.deepEqual([gravity, horizontal, vertical], [10, 8, 6])
    const flight = 2 * vertical / gravity
    const launchSpeed = Math.hypot(horizontal, vertical)
    const secondRange = launchSpeed * 0.5 * (2 * launchSpeed * 0.866 / gravity)
    assert(secondRange < horizontal * flight)
    shows(pass, 's', flight / 2, flight)
    shows(pass, 'm', horizontal * flight, secondRange, horizontal * flight - secondRange)

    // A positive mean acceleration can go with a decrease in speed.
    const [start, end, between, later] = values(lift.prompt, 's')
    const [initial, final, secondFinal] = values(lift.prompt, 'm/s')
    const [secondMean] = values(lift.prompt, 'm/s²')
    const rate = (final - initial) / (end - start)
    assert(initial < final && final < 0 && rate > 0 && secondMean < 0)
    shows(lift, 'm/s²', rate)
    shows(lift, 's', start - initial / rate)
    shows(lift, 'm/s', initial + rate * (between - start), initial + rate * (later - start),
      secondFinal - secondMean * (end - start))

    // On the ramp the two triangles have opposite signs for displacement.
    const [up, down, speed] = values(ramp.prompt, 'm/s')
    const [from, to] = values(ramp.prompt, 's')
    assert.match(ramp.prompt, lang === 'de' ? /vier Sekunden/ : /four seconds/)
    const slope = (down - up) / 4
    const turn = -up / slope
    assert.equal(up + slope * to, -speed)
    const outward = up * turn / 2, back = speed * (to - turn) / 2
    shows(ramp, 'm/s²', slope)
    shows(ramp, 's', turn)
    shows(ramp, 'm', outward - back, outward + back)
    shows(ramp, 'm/s', -speed, (outward - back) / to, slope * (to - from))

    // Hessian unit practice uses the same skill with downwards positive.
    const times = values(fall.prompt, 'ms')
    const drops = values(fall.prompt, 'cm')
    assert.equal(drops.length, 2)
    shows(fall, 'm/s', ...drops.map((cm, i) => cm * 10 / times[i]))
    const [before, after] = values(fall.prompt, 'm/s')
    const [duration] = values(fall.prompt, 's')
    assert(before < 0 && before === -after)
    shows(fall, 'm/s²', (after - before) / duration)
    shows(fall, 's', duration / 2)
    shows(fall, 'm', before * duration / 4, after * duration / 4, after * duration / 2)

    // The video clock is already running when the stopwatch starts.
    const [clock, first, last, frame] = values(video.prompt, 's')
    const [v0, v1] = values(video.prompt, 'm/s')
    const [x0] = values(video.prompt, 'm')
    assert.equal(clock, first)
    const dt = frame - clock, a = (v1 - v0) / (last - first)
    const v = v0 + a * dt, dx = (v0 + v) * dt / 2
    assert(v < 0 && dx > 0)
    shows(video, 'm/s²', a)
    shows(video, 'm/s', v, dx / dt)
    shows(video, 'm', dx, x0 + dx, x0 + v * dt)

    // Three positions yield two interval averages. Their time labels are
    // the midpoints because the velocity graph is straight in this film.
    const [left, middle, right] = values(video.prompt, 's').slice(-4)
    assert.deepEqual([left, middle, right], [first, (first + last) / 2, last])
    const position = (t: number) => x0 + v0 * (t - first) + a * (t - first) ** 2 / 2
    const u1 = (position(middle) - position(left)) / (middle - left)
    const u2 = (position(right) - position(middle)) / (right - middle)
    const centre1 = (left + middle) / 2, centre2 = (middle + right) / 2
    assert.equal((u2 - u1) / (centre2 - centre1), a)
    const estimate = video.solution.split('\n\n').at(-1)!
    assert.deepEqual(values(estimate, 'm').slice(0, 3), [left, middle, right].map(position))
    assert.deepEqual(values(estimate, 'm/s').slice(0, 2), [u1, u2])
    assert.deepEqual(values(estimate, 's'), [middle - left, centre1, centre2, centre2 - centre1, centre2 - centre1])
    assert.deepEqual(values(estimate, 'm/s²'), [a])

    // The surface changes only the braking distance.
    const [reaction] = values(stop.prompt, 's')
    const [slow, fast] = values(stop.prompt, 'm/s')
    const [short, long, line, margin] = values(stop.prompt, 'm')
    assert.match(plainUnits(stop.prompt), /25\s*%/)
    assert.equal(long / short, (fast / slow) ** 2)
    const braking = long * 1.25, total = fast * reaction + braking
    assert(total > line && line > braking)
    shows(stop, 'm', slow * reaction + short, fast * reaction + long, braking, total, total - line, total + margin)
    shows(stop, 's', (line - braking) / fast)

    // Window averages are separated by the time between centres, not the width of one window.
    const readings = windows.prompt.split('\n').filter(line => line.startsWith('- ')).map(line =>
      [...values(line, 's'), ...values(line, 'm')])
    assert.deepEqual(readings.map(row => row.length), [3, 3, 3, 3])
    const [[t0, a0, b0], [t1, a1, b1], [t2, a2, b2], [t3, a3, b3]] = readings
    const width = t1 - t0, elapsed = (t2 + t3 - t0 - t1) / 2
    assert(width > 0 && elapsed > width && Math.abs(t3 - t2 - width) < 1e-10)
    const va = (a1 - a0) / width, vb = (b1 - b0) / width
    const wa = (a3 - a2) / width, wb = (b3 - b2) / width
    const estimateA = (wa - va) / elapsed, estimateB = (wb - vb) / elapsed
    assert(estimateB > estimateA && estimateA > 0 && va < 0 && vb < 0)
    const compatible = b2 + width * (vb + elapsed * estimateA)
    assert(Math.abs(compatible - b3) <= 0.01 + 1e-10)
    assert.equal(values(windows.prompt, 'm').at(-1), 0.01)
    shows(windows, 'm/s', va, wa, vb, wb)
    shows(windows, 'm/s²', estimateA, estimateB)
    shows(windows, 'm', compatible)
    shows(windows, 's', width, elapsed)
    assert((windows.evidenceCriteria?.length ?? 0) >= 4)
  }
}

function checkEarlyMotion(root: string, catalog: SkillLandscape[], graph: UnitGraph, physics: SkillLandscape,
  find: (prefix: string) => LearningGoal, write: boolean) {
  const math = catalog.find(c => c.subject === 'Mathematik')!
  const [diagram, opening, measure, task, cards, cart, uniform, area, tangent, accel, tangentExam, closing] =
    ['ae67bcf1', '156708d0', 'ce431132', 'cd182a3c', '9f2f5ab8', 'd848a3f7', '971beafa', '1e459a1b',
      'bf8517a9', 'e4b38061', '235a6d5f', 'eb19a416'].map(find)
  const areaExam = find('092df3f3')
  const axes = '80c232f1-8f72-5829-9dbe-5a610ccab3be'
  const functionValues = 'c65ecabf-d00b-4e2d-99ae-b64692325ffb'
  const figureArea = '87c55be5-06a9-41e2-a0d4-c60f7c8b8078'
  const termValue = 'a6469c01-6ca3-5eb2-a82c-94f3d0560b32'
  const [mean, laws, handover] = ['19872eeb', '262f807a', '627f0953'].map(find)
  const requirements = (goal: LearningGoal) => graph.directAtomicRequires(graph.resolve(goal.id, physics.landscapeId))
    .map(key => graph.goal(key).id)
  assert.deepEqual(requirements(accel).sort(), [tangent.id, area.id, figureArea, mean.id].sort())
  assert.deepEqual(requirements(laws).sort(), [accel.id, 'f08d06dc-139d-5fd2-892c-8cc919b1e4fc', termValue].sort())
  assert.deepEqual(requirements(handover), [laws.id])
  const early = [opening.id, measure.id, task.id]
  assert.deepEqual(find('8343c3eb').contains, early)
  assert.deepEqual(concreteExamReadinessIssues(task), [])
  const prior = graph.reach(graph.resolve(task.id, physics.landscapeId))
  assert(prior.has(graph.resolve(axes, physics.landscapeId)))
  assert(!prior.has(graph.resolve(area.id, physics.landscapeId)))
  const files: Record<string, string> = {}
  const offers: Record<string, string> = {}
  const bind = (file: string) => {
    const text = readFileSync(resolve(root, file), 'utf8')
    files[file] = sha(text)
    return text
  }
  for (const exam of [task, areaExam]) bind(exam.examData!.sourceArtifactPath!)
  for (const file of ['measurement/messung.json', 'measurement/review.de.md', 'flaechen.json', 'review.de.md', 'ziele.json']) {
    bind(motion + '/' + file)
  }
  for (const name of ['measurement', 'cart']) bind(gym + '/materials/physics/motion-' + name + '.json')
  type Card = { id: string; originGoalIds: string[]; front: string; back: string }
  const decks = (['de', 'en'] as const).map(lang => {
    const deck: { deckId: string; cards: Card[] } = JSON.parse(bind(gym + '/memory-decks/de_gymnasium_physics_flashcards_mechanics_ephase.' + lang + '.json'))
    assert(cards.tags?.includes('srs-deck:' + deck.deckId))
    for (const [id, origin] of [['physics_e1_ts_diagram_reading', measure.id], ['physics_e_cov_008', uniform.id],
      ['physics_motion_signed_area', area.id], ['physics_motion_velocity_triangle', area.id]]) {
      const match = deck.cards.filter(card => card.id === id)
      assert.equal(match.length, 1, id)
      assert.deepEqual(match[0].originGoalIds, [origin], id)
      assert(match[0].front.trim() && match[0].back.trim(), id)
    }
    return { lang, deck }
  })

  // Snapshot the shared cart inputs before adding the earlier courses and their views.
  const cartFiles = Object.fromEntries(Object.entries(files).filter(([path]) => !path.endsWith('/motion-measurement.json')))

  // The actual learner map attaches both the opening and the local practice action to the board.
  function checkResources(viewId: string, reading: ReturnType<typeof earlyMap>, start: string, section: string, required: string[]) {
    const { map, trail, navigationGoals, visibleGoalIds } = reading
    const board = trail.get(start)!.at(-1)!
    assert(mapDeckGoalIds(map, visibleGoalIds, navigationGoals).includes(cards.id), viewId)
    const matches = repositoryUnitMaterials().filter(m => isUnitMaterialSource(m, {
      landscapeId: physics.landscapeId, extendedData: { compositionViewId: viewId, compositionNodeId: section },
    }))
    assert.equal(matches.length, 1, viewId)
    const material = matches[0]
    assert.equal(material.unit.orientationGoalId, start)
    const scopes = findUnitMaterialScopes(material, map, navigationGoals, visibleGoalIds)
    assert.deepEqual(scopes, new Set([board]), viewId)
    for (const { lang, deck } of decks) {
      const actions = buildUnitFlashcardActions(cards.id, map, navigationGoals, visibleGoalIds, deck.cards, lang)
      const cardDeckIds = cardDeckIdsByScope(new Map([[cards.id, actions]]))
      const shown = placeUnitLearningResources(map, unitResourcePlacements({ material, scopes, cardDeckIds, assessments: new Map() }))
      assert.equal(shown.entries[board].orientationGoalId, start, viewId)
      assert(shown.entries[board].children?.includes(cards.id), viewId)
      const filter = getSrsFilterTagsForGoal(navigationGoals.get(cards.id)!)
      const offered = selectPracticeCards(deck.cards, filter, actions.get(board)!.goalIds).map(c => c.id)
      if (start === opening.id) assert.deepEqual(offered, ['physics_e1_ts_diagram_reading'], viewId)
      else for (const id of ['physics_e_cov_008', 'physics_motion_signed_area', 'physics_motion_velocity_triangle']) {
        assert(offered.includes(id), viewId + ': missing ' + id)
      }
      const intro = material.intro[lang]
      assert(intro.scene?.trim() && intro.question.trim() && intro.promise.trim() && intro.topics?.length)
      for (const id of required) {
        const ex = material.exercises.find(exercise => exercise.goalId === id)?.[lang]
        assert(ex && ex.prompt.trim() && ex.solution.trim() && ex.hint.trim() && ex.evidenceCriteria?.length, viewId + ':' + id)
        if (id === uniform.id) {
          assert(ex.prompt.includes('s(t) = s₀ + v · (t − t₀)') && ex.prompt.includes('−4 cm/s'), viewId + ':' + lang)
          assert(ex.solution.includes('30 cm − 12 cm = 18 cm'), viewId + ':' + lang)
        }
      }
    }
  }

  // A new course receipt must not make the earlier SN/SL review depend on its views.
  const tangentPractice = gym + '/materials/physics/motion-tangent.json'
  const stFiles: Record<string, string> = { ...files, [tangentPractice]: sha(readFileSync(resolve(root, tangentPractice), 'utf8')) }
  const pathExercises = readGoalExercises(resolve(root, 'curricula'))
  checkPathAAssessments(root, graph, math, physics, pathExercises)
  const practice = pathExercises.filter(ex => ex.landscapeId === physics.landscapeId)
  const localMaterials = repositoryUnitMaterials()
  const common = localMaterials.find(m => m.unit.compositionNodeId === 'physics-motion-cart')!
  const earlyPractice = localMaterials.find(m => m.unit.compositionNodeId === 'physics-motion-measurement')!
  // The text comes from the shared goal. Only the existing unit can require a practical.
  for (const id of [measure.id, uniform.id, area.id, tangent.id]) {
    const source = practice.filter(ex => ex.goalId === id)
    assert.equal(source.length, 1, id)
    const slots = localMaterials.filter(m => m.unit.landscapeId === physics.landscapeId)
      .flatMap(m => m.exercises.filter(ex => ex.goalId === id).map(ex => {
        for (const lang of ['de', 'en'] as const) assert.deepEqual(ex[lang], source[0][lang], id)
        return [m.unit.compositionNodeId, ex.requiredForRegularLearning === true] as const
      }))
    const cartSlot = ['physics-motion-cart', false]
    assert.deepEqual(slots, id === measure.id ? [cartSlot, ['physics-motion-measurement', false]]
      : id === uniform.id ? [['physics-e1-motion', true], ['physics-e1-uniform-motion', true], cartSlot]
      : id === area.id ? [cartSlot] : [], id)
  }
  const goal = (g: LearningGoal) => convertLearningGoal(g, { landscapeId: physics.landscapeId })
  for (const lang of ['de', 'en'] as const) {
    for (const material of [earlyPractice, common]) {
      const exercise = material.exercises.find(ex => ex.goalId === measure.id)![lang]
      // The cart returns toward zero. Distance per time is a speed, even when velocity is negative.
      const speed = lang === 'de' ? 'Durchschnittstempo' : 'average speed'
      assert(exercise.prompt.includes(speed) && exercise.evidenceCriteria!.some(c => c.includes(speed)))
      assert(exercise.solution.includes('60 cm ÷ 3 s = 20 cm/s'))
    }
    for (const g of [measure, uniform, area]) {
      const exercise = common.exercises.find(ex => ex.goalId === g.id)!
      assert.deepEqual(findUnitPracticeExercise(goal(g), [], () => undefined, lang, practice), exercise[lang])
    }
    const selected = findUnitPracticeExercise(goal(measure), [earlyPractice.unit.compositionNodeId], () => earlyPractice, lang, practice)
    assert.deepEqual(selected, earlyPractice.exercises.find(ex => ex.goalId === measure.id)![lang])
    assert.deepEqual(selected, common.exercises.find(ex => ex.goalId === measure.id)![lang])
    // Even when the texts match, an earlier local slot must win over the fallback.
    const distinct = structuredClone(earlyPractice)
    const local = distinct.exercises.find(ex => ex.goalId === measure.id)![lang]
    local.title += ' (local)'
    assert.deepEqual(findUnitPracticeExercise(goal(measure), [distinct.unit.compositionNodeId],
      () => distinct, lang, practice), local)
    assert.notDeepEqual(local, selected)
    assert.equal(findUnitPracticeExercise({ ...goal(measure), landscapeId: math.landscapeId },
      [], () => undefined, lang, practice), undefined)
  }
  checkAccelerationPractice(find, goal, practice, localMaterials)
  const exercises = practice.filter(ex => ex.goalId === tangent.id)
  assert.equal(exercises.length, 1)
  for (const lang of ['de', 'en'] as const) {
    const exercise = exercises[0][lang]
    assert(exercise.prompt.includes('H (2') && exercise.solution.includes('3 m/s') && exercise.solution.includes('2 m/s'))
    assert(exercise.hint.trim() && (exercise.evidenceCriteria?.length ?? 0) >= 3)
    const decimal = (n: number) => lang === 'de' ? String(n).replace('.', ',') : String(n)
    for (const n of [0.9, 0.81, 1.1, 1.21]) assert(exercise.prompt.includes(decimal(n)))
    for (const n of [1.9, 2.1]) assert(exercise.solution.includes(decimal(n) + ' m/s'))
    for (const segment of ['AP', 'PB', 'AB', 'PH']) {
      assert(exercise.prompt.includes(segment) && exercise.solution.includes(segment))
    }
    assert(exercise.solution.includes('4 m/s') && exercise.solution.includes('−2 m/s'))
    const distinction = exercise.evidenceCriteria![0]
    assert(distinction.includes(lang === 'de' ? 'Zeitspanne' : 'interval'))
    assert(distinction.includes(lang === 'de' ? 'Beweis' : 'proof'))
  }
  const stOffers: Record<string, string> = {}
  const mathOffers: Record<string, string> = {}
  const uniformExam = find('74cc92a7')
  const uniformSource = uniformExam.examData!.sourceArtifactPath!
  stFiles[uniformSource] = sha(readFileSync(resolve(root, uniformSource), 'utf8'))
  const readView = (subject: 'physik' | 'mathematik', name: string): CompositionView => {
    const path = gym + '/composition-views/' + subject + '/' + name + '.view.json'
    const seki = name.endsWith('-seki')
    const text = readFileSync(resolve(root, path), 'utf8')
    if (name.startsWith('de-st-') && subject === 'mathematik') {
      mathOffers[name] = sha(text)
      stFiles[path] = sha(text)
    } else if (name.startsWith('de-st-')) stOffers[name] = sha(text)
    else if (seki) offers[name] = sha(text)
    else files[path] = sha(text)
    const view: CompositionView = JSON.parse(text)
    assert.equal(view.scope.jurisdiction, name.slice(0, 5).toUpperCase())
    assert.equal(view.scope.stage, seki ? 'SekI' : 'CrossStage')
    assert.equal(view.scope.courseProfile, seki ? undefined : name.slice(-2).toUpperCase())
    assert.equal(view.landscapeId, subject === 'physik' ? physics.landscapeId : math.landscapeId)
    return view
  }
  const single = ['sn', 'sl', 'st'].flatMap(land => ['seki', 'gk', 'lk'].map(course => readView('physik', 'de-' + land + '-' + course)))
  const paired = ['gk', 'lk'].map(course => readView('mathematik', 'de-sl-' + course))
  const stMath = ['seki', 'gk', 'lk'].map(course => readView('mathematik', 'de-st-' + course))
  const result = checkViewLearningUnits([...single, ...paired, ...stMath],
    new Map([physics, math].map(c => [c.landscapeId, c])), graph)
  assert.deepEqual(result.report.filter(f => f.level === 1), [])
  function project(...selected: CompositionView[]) {
    const seeds = selected.flatMap(view => {
      const matches = result.configurations.filter(c => c.viewIds.length === 1 && c.viewIds[0] === view.viewId)
      assert.equal(matches.length, 1, view.viewId)
      return matches[0].projection.targetOrder!
    })
    return earlyMap(catalog, graph, selected, seeds)
  }

  for (const view of single) {
    const reading = project(view)
    const { map, regular, trail, seeds, visibleGoalIds } = reading
    const { viewId, scope: { jurisdiction, stage } } = view
    const sl = jurisdiction === 'DE-SL'
    const st = jurisdiction === 'DE-ST'
    const later = !sl || stage !== 'SekI'
    const prefix = st ? 'physics-st-unit-' : 'physics-sn-unit-'
    const first = sl ? 'physics-sl-unit-j7' : prefix + 'j6'
    const second = sl ? 'physics-sl-unit-e' : prefix + 'j9'
    if (st) {
      // The raw subtree includes two Bavarian experiments. A learner in Sachsen-Anhalt
      // must not be offered either one or their assessments.
      for (const id of ['677a192d', 'd61ea362', 'fbaeed34', '7c2a3450']) {
        assert(!seeds.has(find(id).id) && !visibleGoalIds.has(find(id).id), viewId + ': ' + id)
      }
    }
    const order = [...trail.keys()]
    const under = (id: string, unit: string) => assert(trail.get(id)?.some(p => inFolder(map, p, unit)), viewId + ':' + id)
    const route = [diagram.id, ...early, ...(later ? [cart.id, uniform.id, uniformExam.id, area.id, areaExam.id] : [])]
    for (const [i, id] of route.entries()) {
      regular(id)
      under(id, i < 4 ? first : second)
      if (i) assert(order.indexOf(route[i - 1]) < order.indexOf(id), viewId + ': order ' + id)
    }
    if (stage === 'SekI') {
      regular(cards.id)
      // A whole-year focus must not demand cards only unlocked three years later.
      under(cards.id, sl ? first : second)
      assert.equal(map.entries[cards.id].kind, 'memory')
    }
    const unit = trail.get(opening.id)!.at(-1)!
    assert(unit.endsWith(':physics-motion-measurement'), viewId)
    assert.deepEqual(map.entries[unit].children, early, viewId)
    assert.equal(map.entries[opening.id].kind, 'motivation', viewId)
    assert.equal(map.entries[task.id].kind, 'assessment', viewId)
    checkResources(viewId, reading, opening.id, 'physics-motion-measurement', [measure.id])
    if (later) checkResources(viewId, reading, cart.id, 'physics-motion-cart', [uniform.id, area.id])

    const positions = acquisitionPositions(view, graph, seeds)
    const closure = new Set(later ? [task.id, uniformExam.id, areaExam.id, accel.id, laws.id, handover.id] : [task.id])
    for (const id of closure) {
      assert(positions.has(id) && visibleGoalIds.has(id), viewId + ': missing ' + id)
      for (const key of graph.directAtomicRequires(graph.resolve(id, physics.landscapeId))) {
        const need = graph.goal(key).id
        assert(positions.get(need)! < positions.get(id)!, viewId + ': ' + need + ' before ' + id)
        closure.add(need)
      }
    }
    if (later) {
      // The mean is enough for the first experiment. The model comes before
      // substituting values in the laws, including the regular ST grade 9 model.
      for (const id of [accel.id, laws.id, handover.id]) regular(id)
      for (const [from, to] of [[mean.id, accel.id], [figureArea, accel.id], [termValue, laws.id]]) {
        assert(!seeds.has(from) && visibleGoalIds.has(from) && positions.get(from)! < positions.get(to)!, viewId)
      }
      assert(positions.get(accel.id)! < positions.get(laws.id)! && positions.get(laws.id)! < positions.get(handover.id)!, viewId)
      assert.equal(map.entries[areaExam.id].kind, 'assessment', viewId)
      assert(order.indexOf(uniform.id) < order.indexOf(tangent.id) && order.indexOf(tangent.id) < order.indexOf(accel.id), viewId)
      if (stage === 'SekI') assert(!seeds.has(tangent.id) && !seeds.has(tangentExam.id) && !seeds.has(closing.id), viewId)
      else {
        regular(tangent.id)
        regular(tangentExam.id)
        regular(closing.id)
        assert(order.indexOf(tangentExam.id) > order.indexOf(tangent.id), viewId)
        assert(order.indexOf(tangentExam.id) < order.indexOf(closing.id), viewId)
        assert(order.indexOf(closing.id) < order.indexOf(accel.id), viewId)
        const speed = trail.get(tangent.id)!.at(-1)!
        assert(speed.endsWith(':physics-motion-speed'), viewId)
        assert.deepEqual(map.entries[speed].children, [tangent.id, tangentExam.id], viewId)
        const parent = trail.get(tangent.id)!.at(-2)!
        assert(parent.endsWith(':physics-motion-and-acceleration') && map.entries[parent].boardOrder, viewId)
        assert.deepEqual(map.entries[parent].children, [trail.get(areaExam.id)!.at(-1), speed, closing.id], viewId)
        assert.equal(trail.get(closing.id)!.at(-1), parent, viewId)
      }
    } else for (const id of [area.id, areaExam.id]) assert(!seeds.has(id), viewId + ': premature ' + id)
  }

  // Verify the exact original edge, even if a different edge on the same board points forward.
  function bridges(m: CompositionView, p: CompositionView) {
    const { regular, map, trail, seeds } = project(m, p)
    const edges = [...trail.keys()].flatMap(id => getLearningScopeRelations(map, id).flatMap(edge =>
      edge.provenance.map(f => ({ id, edge, f }))))
    const check = (need: string, goal: string, board: string, source: string, target: string) => {
      const match = edges.filter(({ f }) => f.requiredGoalId === need && f.dependentGoalId === goal)
      const context = [m.viewId, p.viewId, need, goal].join('|')
      if (!match.length) {
        const implied = impliedForward(map, trail, need, goal)
        const named = (id: string, name: string) => inFolder(map, id, name)
        assert(implied && implied.board === board && named(implied.source, source) && named(implied.target, target), context)
        return
      }
      assert.equal(match.length, 1, context)
      const { id, edge, f } = match[0]
      assert(!f.inherited && !f.unresolved && !edge.backward, context)
      assert.equal(id, board, context)
      assert(source === need ? edge.source === need : inFolder(map, edge.source, source), context)
      assert(inFolder(map, edge.target, target), context)
    }
    return { regular, check, seeds, trail, map }
  }
  const partners = single.filter(v => v.scope.jurisdiction === 'DE-SL' && v.scope.courseProfile)
  assert.equal(partners.length * paired.length, 4)
  for (const m of paired) for (const p of partners) {
    const { regular, check, trail, map } = bridges(m, p)
    regular(functionValues)
    regular(accel.id)
    regular(laws.id)
    for (const [from, to, year] of [[figureArea, accel.id, 'j5-6'], [termValue, laws.id, 'j7']]) {
      regular(from)
      assert(trail.get(from)?.some(id => inFolder(map, id, 'math-layout-seki-' + year)), m.viewId)
      assert(trail.get(to)?.some(id => inFolder(map, id, 'physics-sl-unit-e')), p.viewId)
      check(from, to, '__learner_goal_map_root__', 'sek1', 'sek2')
    }
  }

  // A move from year 5/6 to 7/8 is late even if both endpoints are on the Sek I board.
  const axesExam = math.goals.find(g => g.id === 'f4fda40d-dca5-510b-bd6d-f7874b3d7b9b')!
  const axesSource = axesExam.examData!.sourceArtifactPath!
  const axesFiles = { [axesSource]: sha(readFileSync(resolve(root, axesSource), 'utf8')) }
  const points = axesExam.examData!.scoring!
  assert.deepEqual(axesExam.requires, [axes])
  assert(!prior.has(graph.resolve(axesExam.id, math.landscapeId)))
  assert.deepEqual(points.steps.map(step => step.points), [2, 2, 2, 2, 2])
  assert.equal(points.maxPoints, 10)
  assert.equal(points.passingPoints, 10)
  for (const m of stMath) {
    const partners = single.filter(v => v.scope.jurisdiction === 'DE-ST' && v.scope.stage === m.scope.stage)
    const lower = m.scope.stage === 'SekI'
    assert.equal(partners.length, lower ? 1 : 2)
    for (const p of partners) {
      const { regular, check, seeds, trail, map } = bridges(m, p)
      regular(axes)
      regular(axesExam.id)
      // The authored exam remains in 7/8. The learner map places this single-skill
      // assessment with its goal in 5/6. It is not a prerequisite of the cart.
      const axesPath = trail.get(axes)!
      assert(axesPath.some(id => inFolder(map, id, 'math-layout-seki-j5-6')), m.viewId)
      assert.deepEqual(trail.get(axesExam.id), axesPath, m.viewId)
      regular(measure.id)
      for (const target of [diagram.id, find('13b338eb').id]) {
        check(axes, target, '__unit__:sek1', 'math-layout-seki-j5-6', 'physics-st-unit-j6')
      }
      for (const id of [figureArea, termValue, accel.id, laws.id]) regular(id)
      check(figureArea, accel.id, '__unit__:sek1', 'math-layout-seki-j5-6', 'physics-st-unit-j9')
      check(termValue, laws.id, '__unit__:sek1', 'math-layout-seki-j7-8', 'physics-st-unit-j9')
      if (lower) {
        assert(!seeds.has(functionValues) && !trail.has(functionValues))
        check(mean.id, accel.id, trail.get(accel.id)!.find(id => inFolder(map, id, 'physics-st-unit-j9'))!,
          mean.id, 'physics-st-j9-topic-c3f9e8323c3a')
      } else regular(functionValues)
    }
  }
  checkReceipt(root, catalog, graph, math.landscapeId, evidence + '/applications/axes_st',
    [axesExam.id, functionValues, figureArea, termValue], axesFiles, mathOffers, write)

  // The regular math goal takes precedence over physics preparation. A forward
  // cross-subject arrow can still start a year too late, so check both endpoints.
  const firstDiagram = { sn: ['j5', 'j6'], ni: ['j5', 'j5-6'], nw: ['j5-6', 'erprobung'] } as const
  function firstDiagramView(subject: string, land: string, level: string): CompositionView {
    const file = gym + '/composition-views/' + subject + '/de-' + land + '-' + level + '.view.json'
    const text = readFileSync(resolve(root, file), 'utf8')
    files[file] = sha(text)
    return JSON.parse(text)
  }
  for (const [land, [mathYear, physicsYear]] of Object.entries(firstDiagram)) {
    const levels = ['seki', 'gk', 'lk']
    const physicsViews = levels.map(level => firstDiagramView('physik', land, level))
    for (const level of levels) {
      const m = firstDiagramView('mathematik', land, level)
      for (const p of physicsViews.filter(v => v.scope.stage === m.scope.stage)) {
        const targets = [m, p].flatMap(v => projectSourceViewUnits(v === p ? physics : math, v, { graph }).targetOrder!)
        const { regular, map, trail } = earlyMap(catalog, graph, [m, p], targets)
        for (const id of [axes, axesExam.id, diagram.id]) regular(id)
        if (land === 'sn' || level !== 'seki') regular(measure.id)
        assert.deepEqual(trail.get(axesExam.id), trail.get(axes), m.viewId)
        if (land === 'nw') {
          // Both subjects teach this in the one folder for years 5/6, so the arrow runs inside it.
          for (const [id, section] of [[axes, 'math-layout-seki-' + mathYear], [diagram.id, 'physics-nw-unit-' + physicsYear]]) {
            assert(trail.get(id)?.some(part => inFolder(map, part, section)), m.viewId)
          }
          assert(!getLearningScopeRelations(map, trail.get(axes)![2]).some(e => e.backward && e.provenance.some(r =>
            r.requiredGoalId === axes && r.dependentGoalId === diagram.id)), p.viewId)
          continue
        }
        const arrows = getLearningScopeRelations(map, '__unit__:sek1').filter(e =>
          e.provenance.some(r => r.requiredGoalId === axes && r.dependentGoalId === diagram.id))
        const implied = arrows.length ? undefined : impliedForward(map, trail, axes, diagram.id)
        const arrow = arrows.length === 1 ? arrows[0] : implied
        assert(arrow && (implied === undefined || implied.board === '__unit__:sek1'), m.viewId)
        assert(inFolder(map, arrow.source, 'math-layout-seki-' + mathYear), m.viewId)
        assert(inFolder(map, arrow.target, 'physics-' + land + '-unit-' + physicsYear), p.viewId)
        assert(!arrow.backward, p.viewId)
        if (land === 'sn' && level !== 'seki') {
          regular(functionValues)
          assert(trail.get(functionValues)?.some(id => inFolder(map, id, 'math-layout-seki-j8')), m.viewId)
          for (const [from, to, year] of [[figureArea, accel.id, 'j5'], [termValue, laws.id, 'j7']]) {
            regular(from)
            regular(to)
            const demand = getLearningScopeRelations(map, '__unit__:sek1').filter(e =>
              e.provenance.some(r => r.requiredGoalId === from && r.dependentGoalId === to && !r.inherited && !r.unresolved))
            const implied = demand.length ? undefined : impliedForward(map, trail, from, to)
            const link = demand.length === 1 ? demand[0] : implied
            assert(link && (implied === undefined || implied.board === '__unit__:sek1'), p.viewId)
            assert(inFolder(map, link.source, 'math-layout-seki-' + year), m.viewId)
            assert(inFolder(map, link.target, 'physics-sn-unit-j9'), p.viewId)
            assert(!link.backward, p.viewId)
          }
        }
      }
    }
  }

  const [uncertainty, rounding, methodsExam] = ['f6b1d812', 'b615830a', '0521c3ce'].map(find)
  const rational = '0a6dab2e-1bbb-5587-adb0-456d3991c327'
  const extensions = [
    ['prediction', 'ec183d9d', 'c1812ded', '13f07a51', 'physics_motion_prediction_check'],
    ['limits', 'fb45c7a0', '3bf7cf08', '7837d03e', 'physics_motion_limits_fit_all'],
  ].map(([name, skill, memory, test, card]) => {
    const [goal, deck, exam] = [skill, memory, test].map(find)
    const ids = [...(name === 'prediction' ? [rounding.id] : []), goal.id, deck.id, exam.id]
    const matches = practice.filter(ex => ex.goalId === goal.id)
    assert.equal(matches.length, 1, name)
    assert.deepEqual(exam.examData?.coveredGoalIds, [goal.id])
    return { name, section: 'physics-motion-' + name, goal, deck, exam, card, ids, practice: matches[0] }
  })

  function checkExtensionCards(ext: typeof extensions[number], reading: ReturnType<typeof earlyMap>, board: string) {
    const { map, navigationGoals, visibleGoalIds } = reading
    assert(mapDeckGoalIds(map, visibleGoalIds, navigationGoals).includes(ext.deck.id), board)
    for (const lang of ['de', 'en'] as const) {
      const exercise = ext.practice[lang]
      assert(exercise.prompt.trim() && exercise.solution.trim() && exercise.hint.trim() && (exercise.evidenceCriteria?.length ?? 0) >= 2)
      // Chat delivers the prompt and criteria only. A check value in the solution would be inaccessible.
      if (ext.name === 'prediction') {
        assert.match(exercise.prompt, lang === 'de' ? /eine Zeit von \$3\{,\}2\\,\\mathrm\{s\}\$ seit dem Start/u
          : /an elapsed time of \$3\.2\\,\\mathrm\{s\}\$ from the start/u)
        assert.match(exercise.prompt, lang === 'de' ? /ungünstigsten Fall etwa \$0\{,\}2\\,\\mathrm\{s\}\$/u
          : /worst-case uncertainty is about \$0\.2\\,\\mathrm\{s\}\$/u)
      } else {
        assert.match(plainUnits(exercise.prompt), lang === 'de' ? /1,75 cm\/s.*jede Geschwindigkeit/u : /1\.75 cm\/s.*every (?:speed|velocity)/u)
        assert.match(exercise.evidenceCriteria!.join(' '), lang === 'de' ? /alle Werte zwischen den Grenzen/u : /(?:every|all) (?:the )?(?:value|speed)s? between the limits/u)
      }
      const path = gym + '/memory-decks/de_gymnasium_physics_flashcards_motion_' + ext.name + '.' + lang + '.json'
      const deck: { deckId: string; cards: Card[] } = JSON.parse(readFileSync(resolve(root, path), 'utf8'))
      assert(ext.deck.tags?.includes('srs-deck:' + deck.deckId))
      assert.deepEqual(deck.cards.map(c => [c.id, c.originGoalIds]), [[ext.card, [ext.goal.id]]], board)
      assert(deck.cards[0].front.trim() && deck.cards[0].back.trim())
      const actions = buildUnitFlashcardActions(ext.deck.id, map, navigationGoals, visibleGoalIds, deck.cards, lang)
      // A deck in the same section has only the full deck action. The national
      // deck lives at stage level and must also serve each unit containing its origin.
      const home = reading.trail.get(ext.deck.id)!.at(-1)!
      const originTrail = reading.trail.get(ext.goal.id)!
      assert.equal(originTrail.at(-1), board)
      assert(originTrail.includes(home), ext.name)
      assert.deepEqual([...actions.keys()], originTrail.slice(originTrail.indexOf(home)), ext.name)
      const filter = getSrsFilterTagsForGoal(navigationGoals.get(ext.deck.id)!)
      assert.deepEqual(selectPracticeCards(deck.cards, filter, actions.get(board)!.goalIds).map(c => c.id), [ext.card])
    }
  }

  // Keep the experiment, the two predictions and the feedback together on the learner's map.
  // The comparison of average and instantaneous velocity follows in a distinct section.
  function checkCourse(land: string, stage: 'seki-' | 'sekii-' | '', activeExtensions: typeof extensions,
    upperFiles: Record<string, string>, upperOffers: Record<string, string>) {
    const preparation = !['st', 'de', 'sl', 'sn', 'mv', 'sh'].includes(land)
    const fullCourse = stage === ''
    const lower = stage === 'seki-'
    const levels = lower ? ['seki'] : ['gk', 'lk']
    const suffix = (level: string) => lower ? level : stage + level
    const views = levels.map(level => {
      const key = land === 'de' ? 'de-de-gym-' + stage + 'physics-' + level : 'de-' + land + '-' + suffix(level)
      const text = readFileSync(resolve(root, gym + '/composition-views/physik/' + key + '.view.json'), 'utf8')
      upperOffers[key] = sha(text)
      const view: CompositionView = JSON.parse(text)
      assert.equal(view.viewId, 'de-' + land + '-gym-' + stage + 'physics' + (lower ? '' : '-' + level))
      assert.equal(view.scope.stage, lower ? 'SekI' : fullCourse ? 'CrossStage' : 'SekII')
      assert.equal(view.scope.courseProfile, lower ? undefined : level.toUpperCase())
      assert.equal(view.scope.jurisdiction, land === 'de' ? undefined : 'DE-' + land.toUpperCase())
      return view
    })
    const upper = checkViewLearningUnits(views, new Map([[physics.landscapeId, physics]]), graph)
    assert.deepEqual(upper.report.filter(f => f.level === 1), [])
    assert.equal(upper.configurations.length, lower ? 1 : 3)
    for (const { viewIds, projection } of upper.configurations) {
      const label = viewIds.join('+')
      const core = [cart, measure, task, uniform, uniformExam, area, areaExam].map(g => g.id)
      const speed = preparation ? [tangent.id, accel.id] : [tangent.id, tangentExam.id]
      const unit = projection.units.find(u => u.id === 'physics-motion-cart')!
      const regularIds = new Set(projection.units.flatMap(u => u.ownGoalIds.filter(id => !u.preparationGoalIds.includes(id))))
      assert.equal(regularIds.has(tangent.id), !preparation)
      assert.equal(regularIds.has(tangentExam.id), !preparation && land !== 'de')
      assert.equal(regularIds.has(closing.id), !preparation, label)
      // Preview the shared section on the leading profile with the union of targets.
      // The backend merges LK first, independent of the order in the report label.
      const ordered = inProfileMergeOrder(views.filter(v => viewIds.includes(v.viewId)))
      const first = ordered[0]
      const view = ordered.length === 1 ? first : { ...first, viewId: 'merged:' + ordered.map(v => v.viewId).join('+') }
      // A task relocation clears targetOrder. The learner projection still lists every regular seed.
      const targets = projection.targetOrder ?? [...regularIds, ...projection.goalIdsOutsideUnits]
      const reading = earlyMap(catalog, graph, [view], targets)
      const { regular, trail, visibleGoalIds, map } = reading
      const order = [...trail.keys()]
      const positions = acquisitionPositions(view, graph, reading.seeds)
      if (land === 'de') {
        // Both profiles start E1 with the same three blocks and joint task.
        const blocks = ['71774e62-0942-5c6c-b518-121a0e797c4a', '8eafd1ce-aec4-5942-bf1f-f0a8a89a31be',
          'f8e48cda-0bc0-51a9-877f-1602136eb95c']
        assert.deepEqual(unit.ownGoalIds.toSorted(), [cart.id, closing.id].sort(), label)
        assert.deepEqual(unit.childUnitIds, blocks, label)
        assert(unit.ancestry.includes('physics-e1'), label)
        const home = (id: string) => trail.get(id)!.at(-1)!
        const folder = home(cart.id)
        assert(folder.endsWith(':' + unit.id), label)
        const boards = [measure, tangent, area].map(goal => home(goal.id))
        assert.deepEqual(map.entries[folder].children, [cart.id, ...boards, closing.id], label)
        // Each block ends with a closing task of its own. The individual checks belong to the Länder.
        const contents = [[measure, uniform, find('4780423d')], [tangent, find('d9b27c8f')], [area, find('d36f1db5')]]
        for (const single of [task, uniformExam, areaExam, tangentExam]) {
          assert(!reading.seeds.has(single.id) && !visibleGoalIds.has(single.id) && !trail.has(single.id), label)
        }
        for (const [i, id] of blocks.entries()) {
          const block = projection.units.find(u => u.id === id)!
          assert.deepEqual(block.after, i ? [blocks[i - 1]] : [], label)
          assert.deepEqual(block.ownGoalIds.filter(g => !block.preparationGoalIds.includes(g)).sort(),
            contents[i].map(g => g.id).sort(), label)
          assert(boards[i].endsWith(':' + id) && contents[i].every(g => home(g.id) === boards[i]), label)
        }
        const route = [cart, ...contents.flat(), closing]
        for (const [i, goal] of route.entries()) {
          regular(goal.id)
          if (goal.examData) assert.equal(map.entries[goal.id].kind, 'assessment', label)
          if (i) {
            assert(positions.get(route[i - 1].id)! < positions.get(goal.id)!, label + ': order ' + goal.id)
            assert(order.indexOf(route[i - 1].id) < order.indexOf(goal.id), label + ': cart ' + goal.id)
          }
        }
        const edges = order.flatMap(id => getLearningScopeRelations(map, id))
        assert.deepEqual(edges.filter(e => e.backward), [], label)
        assert.deepEqual(map.entries[tangent.id].requires, [uniform.id])
        assert.deepEqual(map.entries[closing.id].requires.toSorted(), [area.id, tangent.id].sort())
        for (const i of [1, 2]) {
          assert(edges.some(e => e.unitOrder === 'declared' && e.source === boards[i - 1] && e.target === boards[i]), label)
        }
        for (const [target, source] of [[find('d9b27c8f').id, tangent.id], [closing.id, home(tangent.id)]]) {
          assert(edges.some(e => e.source === source && e.target === target && e.provenance.some(f =>
            f.requiredGoalId === tangent.id && f.dependentGoalId === target && !f.inherited && !f.unresolved)), label)
        }
        if (fullCourse) {
          const stage = home(find('5c44b9ba').id)
          assert(stage.endsWith(':physics-seki'), label)
          assert.equal(map.entries[stage].children?.[0], find('5c44b9ba').id, label)
          for (const [goal, year] of [[diagram.id, '7'], [find('13b338eb').id, '7'],
            [find('da26294f').id, '8'], [find('d3c153b9').id, '8']]) {
            regular(goal)
            assert(trail.get(goal)?.some(k => inFolder(map, k, 'physics-j' + year)), label)
            assert(positions.get(goal)! < positions.get(cart.id)!, label)
          }
          for (const year of [7, 8]) {
            assert(edges.some(e => e.unitOrder === 'declared' && inFolder(map, e.source, 'physics-j' + (year - 1))
              && inFolder(map, e.target, 'physics-j' + year)), label)
          }
        }
        checkResources(view.viewId, reading, cart.id, unit.id, [measure.id, uniform.id, area.id])
        // Prediction follows the cart in E1. Limits belong to the separate LK extension.
        for (const ext of extensions) {
          const prediction = ext.name === 'prediction'
          // The block on predictions closes with its own task. The individual check belongs to three Länder.
          const exam = prediction ? find('c4b23663') : ext.exam
          if (prediction) assert(!visibleGoalIds.has(ext.exam.id) && !trail.has(ext.exam.id), label)
          const ids = [ext.goal.id, ext.deck.id, exam.id]
          if (!prediction && first.scope.courseProfile !== 'LK') {
            for (const id of ids) assert(!reading.seeds.has(id) && !visibleGoalIds.has(id) && !trail.has(id) && !map.entries[id], label)
            continue
          }
          for (const id of ids) regular(id)
          const board = home(ext.goal.id)
          assert(trail.get(ext.goal.id)!.some(s => s.endsWith(prediction ? ':physics-e1' : ':physics-extensions')), label)
          assert.equal(home(exam.id), board, label)
          assert.equal(map.entries[ext.goal.id].kind, 'goal')
          assert.equal(map.entries[ext.deck.id].kind, 'memory')
          assert.equal(map.entries[exam.id].kind, 'assessment')
          assert.deepEqual(map.entries[ext.goal.id].requires, [uniform.id, prediction ? rounding.id : uncertainty.id])
          assert.deepEqual(map.entries[ext.deck.id].requires, [ext.goal.id])
          assert(map.entries[exam.id].requires.includes(ext.goal.id), label)
          assert(positions.get(closing.id)! < positions.get(ext.goal.id)! && positions.get(ext.goal.id)! < positions.get(exam.id)!, label)
          checkExtensionCards(ext, reading, board)
        }
        continue
      }
      assert.deepEqual(unit.ownGoalIds.toSorted(), core.toSorted(), label)
      assert.deepEqual(unit.preparationGoalIds, [])
      const follow = projection.units.find(u => u.id === 'physics-motion-speed')!
      let previous = unit.id
      for (const ext of activeExtensions) {
        const part = projection.units.find(u => u.id === ext.section)!
        assert.deepEqual(part.after, [previous], label)
        assert.deepEqual(part.ownGoalIds.toSorted(), ext.ids.toSorted(), label)
        assert.deepEqual(part.preparationGoalIds, [], label)
        previous = ext.section
      }
      const split = land === 'by' || land === 'bw'
      const bavaria = land === 'by'
      const firstYear = bavaria ? 'physics-by-year-8' : 'physics-bw-unit-j7-8'
      const secondYear = bavaria ? 'physics-by-year-10' : 'physics-bw-unit-j9-10'
      const local = bavaria ? 'physics-motion-mean-acceleration' : 'physics-motion-stopping'
      if (split) {
        const part = projection.units.find(u => u.id === local)!
        assert.deepEqual(part.ancestry, unit.ancestry, label)
        assert.deepEqual(part.after, [previous], label)
        const lesson = bavaria ? ['19872eeb', '327d1635', '3c5bfda6', '677a192d', '7c2a3450'] : ['4a2bf015']
        assert.deepEqual(part.ownGoalIds.toSorted(), lesson.map(code => find(code).id).sort(), label)
        assert.deepEqual(part.preparationGoalIds, [], label)
        assert(unit.ancestry.includes(firstYear) && follow.ancestry.includes(secondYear), label)
        assert.deepEqual(follow.after, [], label)
      } else assert.deepEqual(follow.after, [previous], label)
      const nested = land === 'by' && lower
      if (nested) {
        const node = views[0].rootNodes
        const groups = (nodes: CompositionViewNode[]): CompositionViewNode[] => nodes.flatMap(n =>
          n.kind !== 'structure' ? [] : n.id === follow.id ? [n] : groups(n.children))
        const [speedUnit] = groups(node)
        assert(speedUnit.kind === 'structure')
        const firstStep = speedUnit.children[0]
        assert(firstStep.kind === 'structure' && firstStep.id === 'physics-required-preparation-physics-by-ph8-3')
        assert.deepEqual(firstStep.children.map(child => child.kind === 'goalEntry'
          && [child.goalId, child.projectionRole]), [[tangent.id, 'prerequisiteOnly']])
      }
      assert.deepEqual(follow.preparationGoalIds, preparation && !nested ? [tangent.id] : [])
      assert.deepEqual(follow.ownGoalIds.toSorted(), preparation ? [accel.id] : speed.toSorted())
      if (!preparation) {
        const parent = projection.units.find(u => u.id === 'physics-motion-and-acceleration')!
        assert.deepEqual(parent.childUnitIds, [unit.id, follow.id], label)
        assert.deepEqual(parent.ownGoalIds, [closing.id], label)
      }
      if (viewIds.length > 1) {
        const sections = (nodes: CompositionViewNode[]): CompositionViewNode[] => nodes.flatMap(node =>
          node.kind !== 'structure' ? [] : node.id === 'physics-motion-and-acceleration' ? [node] : sections(node.children))
        const coreSection = sections(first.rootNodes)
        assert.equal(coreSection.length, 1)
        for (const profile of views) assert.deepEqual(sections(profile.rootNodes), coreSection)
      }
      for (const exam of [task, uniformExam, areaExam, ...(preparation ? [] : [tangentExam, closing])]) {
        assert.equal(reading.map.entries[exam.id].kind, 'assessment', label + ': ' + exam.id)
      }
      const route = [...core, ...activeExtensions.flatMap(ext => ext.ids), ...speed]
      for (const [i, id] of route.entries()) {
        if (id !== tangent.id || !preparation) regular(id)
        const section = i < core.length ? unit : speed.includes(id) ? follow
          : { id: activeExtensions.find(ext => ext.ids.includes(id))!.section }
        assert(trail.get(id)?.some(p => p.endsWith(':' + section.id)), label + ': ' + id)
        if (i) assert(positions.get(route[i - 1])! < positions.get(id)!, label + ': order ' + id)
        if (i < core.length && i) assert(order.indexOf(core[i - 1]) < order.indexOf(id), label + ': cart ' + id)
      }
      // The tree stores a preparation after the regular entries. Check the directed
      // edges of the rendered board, including its first actual consumer.
      const edges = order.flatMap(id => getLearningScopeRelations(reading.map, id))
      const links = (from: string, to: string) => edges.filter(edge => edge.provenance.some(f =>
        f.requiredGoalId === from && f.dependentGoalId === to && !f.inherited && !f.unresolved))
      const arrow = (from: string, to: string, source = from, target = to) => {
        const drawn = links(from, to)
        assert.equal(drawn.length, 1, label + ': ' + from + ' → ' + to)
        assert(!drawn[0].backward)
        assert.deepEqual([drawn[0].source, drawn[0].target], [source, target], label)
      }
      const home = (id: string) => trail.get(id)!.at(-1)!
      arrow(tangent.id, speed[1])
      assert.equal(visibleGoalIds.has(closing.id), !preparation, label)
      if (!preparation) {
        assert.deepEqual(map.entries[closing.id].requires.toSorted(), [area.id, tangent.id].toSorted(), label)
        regular(closing.id)
        assert(positions.get(tangentExam.id)! < positions.get(closing.id)!, label)
        const parent = home(home(tangent.id))
        assert(parent.endsWith(':physics-motion-and-acceleration') && map.entries[parent].boardOrder, label)
        assert.equal(home(closing.id), parent, label)
        assert.deepEqual(map.entries[parent].children, [home(cart.id), home(tangent.id), closing.id], label)
        assert.deepEqual(map.entries[home(tangent.id)].children, speed, label)
        arrow(tangent.id, closing.id, home(tangent.id))
      }
      for (const ext of extensions.filter(e => !activeExtensions.includes(e))) {
        assert(!projection.units.some(u => u.id === ext.section), label)
        for (const id of [ext.goal.id, ext.deck.id, ext.exam.id]) {
          assert(!reading.seeds.has(id) && !visibleGoalIds.has(id) && !trail.has(id) && !map.entries[id], label + ': ' + id)
        }
      }
      if (split) {
        // The cart leads to an age-appropriate application. Check the actual board,
        // including the single stopping goal that stands for its unit in BW.
        const group = home(home(cart.id))
        const next = bavaria ? home(mean.id) : find('4a2bf015').id
        assert.deepEqual(getLearningScopeRelations(map, group).map(e => [e.source, e.target, e.unitOrder, !!e.backward]),
          [[home(cart.id), next, 'declared', false]], label)
        const section = (id: string, suffix: string) => trail.get(id)!.find(key => key.endsWith(':' + suffix))!
        const earlyYear = section(cart.id, firstYear)
        const laterYear = section(tangent.id, secondYear)
        assert(earlyYear && laterYear && home(earlyYear) === home(laterYear), label)
        const years = bavaria ? [earlyYear, earlyYear.replace(/-8$/u, '-9'), laterYear] : [earlyYear, laterYear]
        const timeline = getLearningScopeRelations(map, home(earlyYear))
        for (const [i, to] of years.slice(1).entries()) {
          assert(timeline.some(edge => edge.source === years[i] && edge.target === to
            && edge.unitOrder === 'declared' && !edge.backward), label)
        }
        assert.deepEqual(map.entries[tangent.id].requires, [uniform.id])
        assert(map.entries[accel.id].requires.includes(mean.id), label)
        assert(positions.get(mean.id)! < positions.get(accel.id)! && positions.get(accel.id)! < positions.get(laws.id)!, label)
        if (bavaria) {
          // The year 9 board reduces the two direct year 8 → year 10 arrows.
          assert.deepEqual(links(uniform.id, tangent.id), [], label)
          assert.deepEqual(links(mean.id, accel.id), [], label)
          for (const id of [mean.id, find('3c5bfda6').id, find('677a192d').id]) {
            regular(id)
            assert(positions.get(areaExam.id)! < positions.get(id)! && positions.get(id)! < positions.get(tangent.id)!, label)
          }
          assert(section(cards.id, lower ? secondYear : 'physics-by-year-13'), label)
        } else {
          arrow(uniform.id, tangent.id, earlyYear, laterYear)
          arrow(mean.id, accel.id, earlyYear, laterYear)
          regular(next)
          assert(positions.get(areaExam.id)! < positions.get(next)! && positions.get(next)! < positions.get(tangent.id)!, label)
        }
      } else if (!activeExtensions.length) arrow(uniform.id, tangent.id, home(uniform.id), home(tangent.id))
      else {
        const group = home(home(cart.id))
        const boards = [home(cart.id), ...activeExtensions.map(ext => home(ext.goal.id)), home(tangent.id)]
        assert(group.endsWith(':physics-motion-and-acceleration') && map.entries[group].boardOrder, label)
        assert.deepEqual(map.entries[group].children, boards, label)
        assert.deepEqual(map.entries[boards[0]].children, core, label)
        // The Hasse diagram reduces the cart-to-speed arrow, and in Bremen also
        // cart-to-limits. The original atomic demands must survive that reduction.
        assert.deepEqual(getLearningScopeRelations(map, group).map(e => [e.source, e.target, e.unitOrder, !!e.backward]),
          boards.slice(1).map((next, i) => [boards[i], next, 'declared', false]), label)
        assert.deepEqual(map.entries[tangent.id].requires, [uniform.id])
        assert.deepEqual(links(uniform.id, tangent.id), [], label)
        regular(uncertainty.id)
        regular(methodsExam.id)
        assert(!reading.seeds.has(rational) && visibleGoalIds.has(rational), label)
        assert.deepEqual(map.entries[rounding.id].requires, [uncertainty.id, rational])
        assert(map.entries[methodsExam.id].requires.includes(rounding.id))
        arrow(uncertainty.id, rounding.id, uncertainty.id, group)
        const closure = new Set([methodsExam.id, ...activeExtensions.flatMap(ext => ext.ids)])
        for (const id of closure) {
          for (const key of graph.directAtomicRequires(graph.resolve(id, physics.landscapeId))) {
            const need = graph.goal(key).id
            assert(visibleGoalIds.has(need) && positions.get(need)! < positions.get(id)!, label + ': ' + need + ' before ' + id)
            closure.add(need)
          }
        }
        for (const ext of activeExtensions) {
          const board = home(ext.goal.id)
          assert.deepEqual(map.entries[board].children, ext.ids)
          assert.equal(map.entries[ext.goal.id].kind, 'goal')
          assert.equal(map.entries[ext.deck.id].kind, 'memory')
          assert.equal(map.entries[ext.exam.id].kind, 'assessment')
          const prediction = ext.name === 'prediction'
          assert.deepEqual(map.entries[ext.goal.id].requires, [uniform.id, prediction ? rounding.id : uncertainty.id])
          if (prediction) {
            arrow(uniform.id, ext.goal.id, boards[0], board)
            arrow(rounding.id, ext.goal.id)
          } else {
            assert.deepEqual(links(uniform.id, ext.goal.id), [], label)
            arrow(uncertainty.id, ext.goal.id, uncertainty.id, group)
          }
          for (const id of [ext.deck.id, ext.exam.id]) {
            assert.deepEqual(map.entries[id].requires, [ext.goal.id])
            arrow(ext.goal.id, id)
          }
          checkExtensionCards(ext, reading, board)
        }
        for (const { lang, deck } of decks) {
          const actions = buildUnitFlashcardActions(cards.id, map, reading.navigationGoals, visibleGoalIds, deck.cards, lang)
          const filter = getSrsFilterTagsForGoal(reading.navigationGoals.get(cards.id)!)
          const ids = (board: string) => selectPracticeCards(deck.cards, filter, actions.get(board)!.goalIds).map(c => c.id).sort()
          assert.deepEqual(ids(boards[0]), ['physics_e1_ts_diagram_reading', 'physics_e_cov_008',
            'physics_motion_signed_area', 'physics_motion_velocity_triangle'])
          assert.deepEqual(ids(home(tangent.id)), ['physics_e1_secant_tangent', 'physics_e_cov_007'])
          for (const board of boards.slice(1, -1)) assert(!actions.has(board), label)
        }
      }
      assert.equal(visibleGoalIds.has(tangentExam.id), !preparation)
      checkResources(view.viewId, reading, cart.id, unit.id, [measure.id, uniform.id, area.id])
    }
    const partners = levels.map(level => {
      const file = gym + '/composition-views/mathematik/de-' + land + '-' + suffix(level) + '.view.json'
      const text = readFileSync(resolve(root, file), 'utf8')
      upperFiles[file] = sha(text)
      return JSON.parse(text) as CompositionView
    })
    const both = checkViewLearningUnits([...partners, ...views], new Map([physics, math].map(c => [c.landscapeId, c])), graph)
    assert.deepEqual(both.report.filter(f => f.level === 1), [])
    const targets = (view: CompositionView) => both.configurations.find(c =>
      c.viewIds.length === 1 && c.viewIds[0] === view.viewId)!.projection.targetOrder!
    const mapping = '2bb4bb91-7929-483a-b735-44275f6b5cdc'
    const introduction = '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2'
    const concept = '09f47964-2cd0-410e-93ee-9632b582fc91'
    for (const m of partners) for (const p of views) {
      const { regular, trail, map, seeds } = earlyMap(catalog, graph, [m, p], [...targets(m), ...targets(p)])
      // A function needs the idea of a mapping. The upper-stage orientation is
      // still a preparation in BW Sek I, but is no longer needed in BY Sek I.
      if (lower && land === 'by') assert(!seeds.has(introduction) && !trail.has(introduction), m.viewId)
      else if (lower) assert(!seeds.has(introduction) && trail.has(introduction), m.viewId)
      else regular(introduction)
      const preparationOnly = lower && land === 'bw' ? [axes, functionValues]
        : land === 'de' && !fullCourse ? [axes, concept, functionValues] : []
      for (const id of [axes, concept, functionValues, measure.id, accel.id, laws.id]) {
        if (preparationOnly.includes(id)) assert(!seeds.has(id) && trail.has(id), m.viewId + ': ' + id)
        else regular(id)
      }
      const edges = [...trail.keys()].flatMap(id => getLearningScopeRelations(map, id))
      const context = m.viewId + '/' + p.viewId
      // A function assigns each input exactly one value, so its first tables need the value of a term.
      assert.deepEqual(map.entries[concept].requires, [mapping, termValue], context)
      if (land === 'de') {
        assert.deepEqual(edges.filter(e => e.backward), [], context)
        for (const [id, year] of [[mapping, 'j6'], [figureArea, 'j6'], [termValue, 'j7'], [concept, 'j8']]) {
          if (fullCourse) regular(id)
          else assert(!seeds.has(id), context)
          assert(trail.get(id)?.some(part => inFolder(map, part, (fullCourse ? year : 'math-e1'))), context + ': ' + id)
        }
      }
      if (activeExtensions.length) {
        regular(rounding.id)
        const year = land === 'nw' ? 'j5-6' : 'j6'
        if (fullCourse) regular(rational)
        else assert(!seeds.has(rational), context)
        const family = fullCourse ? 'math-layout-seki-' : 'math-acquisition-seki-'
        assert(trail.get(rational)?.some(s => inFolder(map, s, family + year)), context)
        const edge = edges.filter(e => e.provenance.some(f => f.requiredGoalId === rational
          && f.dependentGoalId === rounding.id && !f.inherited && !f.unresolved))
        assert.equal(edge.length, 1, context)
        assert(!edge[0].backward && edge[0].source.endsWith('sek1') && edge[0].target === '__unit__:sek2', context)
      }
      for (const [from, to] of [[axes, diagram.id], [axes, find('13b338eb').id],
        [mapping, concept], [concept, functionValues], [figureArea, accel.id], [termValue, laws.id]]) {
        const links = edges.filter(edge => edge.provenance.some(f => f.requiredGoalId === from
          && f.dependentGoalId === to && !f.inherited && !f.unresolved))
        if (land === 'de' && fullCourse && from === mapping) {
          // The year 7 board reduces the direct year 6 → year 8 requirement.
          const years = getLearningScopeRelations(map, '__unit__:sek1')
          for (const [before, after] of [['j6', 'j7'], ['j7', 'j8']]) {
            assert(years.some(e => inFolder(map, e.source, before) && inFolder(map, e.target, after)
              && e.unitOrder === 'declared' && !e.backward), context)
          }
          assert.equal(links.length, 0, context)
          continue
        }
        const link = links.length === 1 ? links[0] : links.length ? undefined : impliedForward(map, trail, from, to)
        assert(link, context + ': ' + from + ' → ' + to)
        assert(!link.backward, context)
        if (from === figureArea || from === termValue) {
          const earlier = fullCourse || lower
          const split = land === 'by' || land === 'bw'
          const start = earlier ? 'math-layout-seki-' : 'math-acquisition-seki-'
          if (land !== 'de') assert(trail.get(from)?.some(id => id.includes(':' + start)), context)
          if (land === 'de' && !fullCourse) {
            // One folder E1 for both subjects: the arrow runs inside it.
            assert(trail.get(from)?.some(part => inFolder(map, part, 'math-e1'))
              && trail.get(to)?.some(part => inFolder(map, part, 'physics-e1')), context)
          } else if (split) {
            const year = from === figureArea ? (land === 'by' ? 'j5' : 'j5-6') : (land === 'by' ? 'j7' : 'j7-8')
            const modelYear = land === 'by' ? 'physics-by-year-10' : 'physics-bw-unit-j9-10'
            assert(inFolder(map, link.source, start + year), context)
            assert(inFolder(map, link.target, modelYear), context)
          } else {
            assert(link.source.endsWith(':sek1') && link.target === '__unit__:sek2', context)
          }
        }
      }
      const prefix = fullCourse || lower ? 'math-layout-seki-' : 'math-acquisition-seki-'
      const periods: Record<string, string> = {
        st: 'j5-6', nw: 'j5-6', ni: 'j5', sn: 'j5', bb: 'j7', hb: 'j7', sl: 'j7', mv: 'j7',
        th: 'j7-8', hh: 'j7-8', rp: 'j7-8', sh: 'j7-8-9', be: 'j7', by: 'j7', bw: 'j7-8',
      }
      // A shared preparation is taught once, in the first selected subject that needs it.
      const year = land === 'de'
        ? fullCourse ? 'j6' : 'math-e1'
        : prefix + periods[land]
      if (fullCourse) {
        // Without a Land the closing task of the block „Werte und Veränderungen aus Diagrammen lesen“ examines the axes.
        const exam = land === 'de' ? '9a800510-ae22-59ef-b594-0aad4e18cf4a' : axesExam.id
        regular(exam)
        assert.deepEqual(trail.get(exam), trail.get(axes), context)
      }
      const models: Record<string, string> = {
        st: 'math-acquisition-seki-j7-8', sn: 'math-layout-sekii-j11-12', hh: 'math-layout-sekii-q1-q2',
        de: fullCourse ? 'j8' : 'math-e1', by: 'math-layout-seki-j8', bw: 'math-layout-seki-j7-8',
      }
      const model = models[land] ?? 'math-layout-sekii-e'
      assert(trail.get(axes)?.some(section => inFolder(map, section, year)), context + ': ' + trail.get(axes))
      assert(trail.get(functionValues)?.some(section => inFolder(map, section, model)), context + ': ' + trail.get(functionValues))
    }
    return upper.configurations.map(c => c.label)
  }

  // The course without a Land needs no receipt here. The M9 evidence of its blocks replaces the individual checks.
  for (const stage of ['sekii-', ''] as const) checkCourse('de', stage, [], {}, {})

  // One receipt per identical lesson and assessment, with the original learner choices as inputs.
  const groups = { tacho: ['mv', 'sh', 'sl', 'sn'], acceleration: ['hh', 'rp', 'th', 'be', 'by', 'bw'] }
  for (const land of ['bb', 'st', 'hb', 'ni', 'nw', 'tacho', 'acceleration']) {
    const preparation = land !== 'st' && land !== 'tacho'
    const activeExtensions = extensions.filter(ext => land === 'hb' || (ext.name === 'prediction' && ['ni', 'nw'].includes(land)))
    const upperOffers: Record<string, string> = {}
    const upperFiles: Record<string, string> = { ...cartFiles, [tangentPractice]: stFiles[tangentPractice],
      [uniformSource]: stFiles[uniformSource] }
    if (!preparation) {
      const file = tangentExam.examData!.sourceArtifactPath!
      upperFiles[file] = sha(readFileSync(resolve(root, file), 'utf8'))
    }
    const members = land === 'tacho' || land === 'acceleration' ? groups[land] : [land]
    const labels = members.flatMap(code => {
      const entry = code === 'bw' || code === 'by' ? 'seki-' : 'sekii-'
      const keys = checkCourse(code, entry, activeExtensions, upperFiles, upperOffers)
      if (!['st', 'sl', 'sn'].includes(code)) keys.push(...checkCourse(code, '', activeExtensions, upperFiles, upperOffers))
      return keys
    })
    // Keep the cart and the shared tangent exercise bound in every course.
    // The local measurement tasks add only their own goals, handouts, decks and practice.
    const upperFolder = evidence + (activeExtensions.length
      ? '/math-physics-learning-flow-20261215-measurement-uncertainty-v1'
      : '/math-physics-learning-flow-20261214-upper-motion-v1')
    const bindUpper = (path: string) => {
      const text = readFileSync(resolve(root, path), 'utf8')
      upperFiles[path] = sha(text)
      return text
    }
    const traceKey = land === 'tacho' ? 'st' : land === 'acceleration' ? 'bb'
      : land === 'ni' || land === 'nw' ? 'ni-nw' : land
    const tracePath = upperFolder + '/chat-' + traceKey + '.json'
    for (const file of ['assessment.md', 'sources.md']) bindUpper(upperFolder + '/' + file)
    const trace = bindUpper(tracePath)
    const review = bindUpper(upperFolder + '/review-' + land + '.json')
    const goalExercises = [tangentPractice]
    if (activeExtensions.length || members.length > 1) {
      // Validate which evidence belongs to this course before making a receipt.
      // The central S1.06 check recomputes the four review revisions for each profile.
      type Run = { autoPilot: boolean; automated: boolean; chatOnly: boolean; trace: string }
      const report: { id: string; landscapeId: string; profiles: { key: string }[]
        findings: { criterion: string; outcome: string; blockers: string[]; chatRuns?: Run[] }[] } = JSON.parse(review)
      assert.equal(report.landscapeId, physics.landscapeId)
      assert.equal(report.id, 'S1.06')
      // The signed review also read the course without a Land in its earlier form.
      assert.deepEqual(report.profiles.map(p => p.key).filter(key => !key.startsWith('de-de-')).sort(), labels.toSorted(), land)
      assert.deepEqual(report.findings.map(f => f.criterion).sort(), ['assessment', 'chat', 'path', 'promise'])
      assert(report.findings.every(f => f.outcome === 'passed' && f.blockers.length === 0), land)
      const runs = report.findings.find(f => f.criterion === 'chat')!.chatRuns!
      assert.deepEqual(runs.map(r => r.autoPilot).sort(), [false, true], land)
      assert(runs.every(r => r.automated === true && r.chatOnly === true && r.trace === tracePath), land)
      const steps: { step: string; goal?: string; acceptedPoints?: number; deck?: string; checked?: string[] }[] = JSON.parse(trace)
      const tests = [task, uniformExam, areaExam, ...activeExtensions.map(ext => ext.exam),
        ...(preparation ? [] : [tangentExam])]
      assert.deepEqual(steps.filter(s => s.step === 'assessment').map(s => [s.goal, s.acceptedPoints]),
        tests.map(exam => [exam.id, exam.examData!.scoring.passingPoints]), land)
      assert.deepEqual(steps.filter(s => s.step === 'cards').map(s => [s.deck ?? cards.id, s.checked]), [
        [cards.id, ['physics_e1_ts_diagram_reading', 'physics_e_cov_008', 'physics_motion_signed_area', 'physics_motion_velocity_triangle']],
        ...activeExtensions.map(ext => [ext.deck.id, [ext.card]]),
        ...(preparation ? [] : [[cards.id, ['physics_e1_secant_tangent']]]),
      ], land)
    }
    if (activeExtensions.length) {
      bindUpper(motion + '/measurement/gleichfoermig.json')
      type Binding = { path: string; sha256: string }
      const grading: { reviewAuthority: string; additions: { goalId: string; releasedGoalSha256: string
        sourceArtifact: Binding; exercise: Binding }[] } = JSON.parse(bindUpper(
          evidence + '/math-physics-learning-flow-20261215-measurement-uncertainty-v1/assessment/graded-additions.actual.json'))
      assert.equal(grading.reviewAuthority, 'independent-ai-review')
      for (const ext of activeExtensions) {
        const matches = grading.additions.filter(entry => entry.goalId === ext.exam.id)
        assert.equal(matches.length, 1, ext.name)
        const [row] = matches
        assert.equal(sha(JSON.stringify(ext.exam)), row.releasedGoalSha256)
        assert.equal(row.sourceArtifact.path, ext.exam.examData!.sourceArtifactPath)
        assert.equal(row.exercise.path, gym + '/materials/physics/motion-' + ext.name + '.json')
        assert.equal(sha(bindUpper(row.sourceArtifact.path)), row.sourceArtifact.sha256, row.sourceArtifact.path)
        assert.equal(sha(bindUpper(row.exercise.path)), acceptedExerciseSha256(row.exercise, bindUpper), row.exercise.path)
        goalExercises.push(row.exercise.path)
        for (const lang of ['de', 'en']) bindUpper(gym + '/memory-decks/de_gymnasium_physics_flashcards_motion_' + ext.name + '.' + lang + '.json')
      }
    }
    checkReceipt(root, catalog, graph, physics.landscapeId, evidence + '/applications/upper_' + land,
      [cart.id, task.id, uniformExam.id, areaExam.id, cards.id, accel.id, ...(preparation ? [] : [tangentExam.id]),
        ...activeExtensions.flatMap(ext => [ext.exam.id, ext.deck.id])],
      upperFiles, upperOffers, write, goalExercises.map(path => path.slice('curricula/'.length)))
  }

  const shared = [find('8343c3eb').id, ...early, cards.id, cart.id, areaExam.id, accel.id, tangentExam.id]
  checkReceipt(root, catalog, graph, physics.landscapeId, evidence + '/applications/early_motion',
    shared, files, offers, write)
  checkReceipt(root, catalog, graph, physics.landscapeId, evidence + '/applications/motion_st',
    [...shared, uniformExam.id, find('262f807a').id], stFiles, stOffers, write, [tangentPractice.slice('curricula/'.length)])
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(import.meta.dirname, '../..')
  const physics = JSON.parse(readFileSync(resolve(root, gym, 'canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json'), 'utf8'))
  checkMotionAssessmentReview(root, physics, process.argv[2] === '--write')
}
