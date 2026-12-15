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
import { isUnitMaterialSource } from '../src/utils/unitLearningMaterial'
import { selectPracticeCards } from '../src/utils/flashcardPractice'
import { getSrsFilterTagsForGoal } from '../src/utils/srsTags'
import { getLearningScopeRelations } from '../src/components/learningUnitMap/scopeRelations'
import { placeLearnerTreeUnits } from '../src/utils/catalogUnitsByRule'
import { buildLearnerUnitMapProjection, filterLearnerUnitMapToSubjects } from '../src/utils/learnerNavigation/learnerUnitMapProjection'
import { buildLearnerNavigationProjection, normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../src/utils/treeProjectionRuntime'
import { loadCanonicalCatalog } from './deriveKnowledgeContext'
import { concreteExamReadinessIssues } from './lib/concreteExamReadiness'
import { KnowledgeContextIndex } from './lib/knowledgeContext'
import type { UnitGraph } from './lib/learningUnitContracts'
import { checkViewLearningUnits, projectSourceViewUnits, repositoryUnitMaterials } from './lib/viewLearningUnits'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import { readGoalExercises } from './lib/unitLearningMaterialCatalog'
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
    bindings[row.id] = sha(JSON.stringify(row))
  }

  const read = (file: string) => readFileSync(resolve(root, file), 'utf8')
  const review = read(base + '.md')
  const receipt = JSON.stringify({ review: sha(review), goals, foreignGoals, files, offers, goalExercises }, null, 2) + '\n'
  if (write) writeFileSync(resolve(root, base + '.actual.json'), receipt)
  else assert.equal(read(base + '.actual.json'), receipt, 'Stale evidence for ' + base)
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

function checkEarlyMotion(root: string, catalog: SkillLandscape[], graph: UnitGraph, physics: SkillLandscape,
  find: (prefix: string) => LearningGoal, write: boolean) {
  const math = catalog.find(c => c.subject === 'Mathematik')!
  const [diagram, opening, measure, task, cards, cart, uniform, area, tangent, accel, tangentExam] =
    ['ae67bcf1', '156708d0', 'ce431132', 'cd182a3c', '9f2f5ab8', 'd848a3f7', '971beafa', '1e459a1b',
      'bf8517a9', 'e4b38061', '235a6d5f'].map(find)
  const areaExam = find('092df3f3')
  const axes = '80c232f1-8f72-5829-9dbe-5a610ccab3be'
  const functionValues = 'c65ecabf-d00b-4e2d-99ae-b64692325ffb'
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
        assert(ex?.prompt.trim() && ex.solution.trim() && ex.hint.trim() && ex.evidenceCriteria?.length, viewId + ':' + id)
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
  const exercises = readGoalExercises(resolve(root, 'curricula'))
    .filter(ex => ex.landscapeId === physics.landscapeId && ex.goalId === tangent.id)
  assert.equal(exercises.length, 1)
  for (const lang of ['de', 'en'] as const) {
    const exercise = exercises[0][lang]
    assert(exercise.prompt.includes('H (2') && exercise.solution.includes('3 m/s') && exercise.solution.includes('2 m/s'))
    assert(exercise.hint.trim() && (exercise.evidenceCriteria?.length ?? 0) >= 2)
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
    const under = (id: string, unit: string) => assert(trail.get(id)?.some(p => p.endsWith(':' + unit)), viewId + ':' + id)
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
    const closure = new Set(later ? [task.id, uniformExam.id, areaExam.id, accel.id] : [task.id])
    for (const id of closure) {
      assert(positions.has(id) && visibleGoalIds.has(id), viewId + ': missing ' + id)
      for (const key of graph.directAtomicRequires(graph.resolve(id, physics.landscapeId))) {
        const need = graph.goal(key).id
        assert(positions.get(need)! < positions.get(id)!, viewId + ': ' + need + ' before ' + id)
        closure.add(need)
      }
    }
    if (later) {
      if (st && stage === 'SekI') {
        assert(!seeds.has(accel.id) && visibleGoalIds.has(accel.id), viewId)
        const laws = find('262f807a')
        regular(laws.id)
        assert(positions.get(accel.id)! < positions.get(laws.id)!, viewId)
      } else regular(accel.id)
      assert.equal(map.entries[areaExam.id].kind, 'assessment', viewId)
      assert(!seeds.has(functionValues) && visibleGoalIds.has(functionValues) && positions.get(functionValues)! < positions.get(accel.id)!, viewId)
      assert(order.indexOf(uniform.id) < order.indexOf(tangent.id) && order.indexOf(tangent.id) < order.indexOf(accel.id), viewId)
      if (stage === 'SekI') assert(!seeds.has(tangent.id) && !seeds.has(tangentExam.id), viewId)
      else {
        regular(tangent.id)
        regular(tangentExam.id)
        assert(order.indexOf(tangentExam.id) > order.indexOf(tangent.id), viewId)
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
      assert.equal(match.length, 1, context)
      const { id, edge, f } = match[0]
      assert(!f.inherited && !f.unresolved && !edge.backward, context)
      assert.equal(id, board, context)
      assert(edge.source.endsWith(':' + source) && edge.target.endsWith(':' + target), context)
    }
    return { regular, check, seeds }
  }
  const partners = single.filter(v => v.scope.jurisdiction === 'DE-SL' && v.scope.courseProfile)
  assert.equal(partners.length * paired.length, 4)
  for (const m of paired) for (const p of partners) {
    const { regular, check } = bridges(m, p)
    regular(functionValues)
    regular(accel.id)
    check(functionValues, accel.id, '__unit__:sek2', 'math-layout-sekii-e', 'physics-sl-unit-e')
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
      const { regular, check, seeds } = bridges(m, p)
      regular(axes)
      regular(axesExam.id)
      regular(measure.id)
      for (const target of [diagram.id, find('13b338eb').id]) {
        check(axes, target, '__unit__:sek1', 'math-layout-seki-j5-6', 'physics-st-unit-j6')
      }
      if (lower) {
        assert(!seeds.has(functionValues) && !seeds.has(accel.id))
        check('71cec9fb-3751-4d61-8b34-c5adbbf6e5f2', '09f47964-2cd0-410e-93ee-9632b582fc91',
          '__unit__:sek1', 'math-layout-seki-j7-8', 'physics-st-unit-j9')
        check(functionValues, accel.id, 'composition:' + p.viewId + ':structure:physics-st-unit-j9',
          'physics-required-preparation-physics-st-unit-j9', 'physics-st-j9-topic-c3f9e8323c3a')
      } else {
        regular(functionValues)
        regular(accel.id)
        check(functionValues, accel.id, '__unit__:sek1', 'math-layout-seki-j7-8', 'physics-st-unit-j9')
      }
    }
  }
  checkReceipt(root, catalog, graph, math.landscapeId, evidence + '/applications/axes_st',
    [axesExam.id, functionValues], axesFiles, mathOffers, write)

  // Keep the experiment, the two predictions and the feedback together on the learner's map.
  // The comparison of average and instantaneous velocity follows in a distinct section.
  for (const land of ['bb', 'st', 'hb', 'ni', 'nw']) {
    const preparation = land !== 'st'
    const upperOffers: Record<string, string> = {}
    const upperFiles: Record<string, string> = { ...cartFiles, [tangentPractice]: stFiles[tangentPractice],
      [uniformSource]: stFiles[uniformSource] }
    if (!preparation) {
      const file = tangentExam.examData!.sourceArtifactPath!
      upperFiles[file] = sha(readFileSync(resolve(root, file), 'utf8'))
    }
    const views = ['gk', 'lk'].map(level => {
      const key = 'de-' + land + '-sekii-' + level
      const text = readFileSync(resolve(root, gym + '/composition-views/physik/' + key + '.view.json'), 'utf8')
      upperOffers[key] = sha(text)
      const view: CompositionView = JSON.parse(text)
      assert.equal(view.viewId, 'de-' + land + '-gym-sekii-physics-' + level)
      assert.equal(view.scope.stage, 'SekII')
      assert.equal(view.scope.courseProfile, level.toUpperCase())
      assert.equal(view.scope.jurisdiction, 'DE-' + land.toUpperCase())
      return view
    })
    const upper = checkViewLearningUnits(views, new Map([[physics.landscapeId, physics]]), graph)
    assert.deepEqual(upper.report.filter(f => f.level === 1), [])
    assert.equal(upper.configurations.length, 3)
    for (const { viewIds, projection } of upper.configurations) {
      const label = viewIds.join('+')
      const core = [cart, measure, task, uniform, uniformExam, area, areaExam].map(g => g.id)
      const speed = [tangent.id, preparation ? accel.id : tangentExam.id]
      const unit = projection.units.find(u => u.id === 'physics-motion-cart')!
      assert.deepEqual(unit.ownGoalIds.toSorted(), core.toSorted(), label)
      assert.deepEqual(unit.preparationGoalIds, [])
      const follow = projection.units.find(u => u.id === 'physics-motion-speed')!
      assert.deepEqual(follow.after, [unit.id], label)
      assert.deepEqual(follow.preparationGoalIds, preparation ? [tangent.id] : [])
      assert.deepEqual(follow.ownGoalIds.toSorted(), preparation ? [accel.id] : speed.toSorted())
      const regularIds = new Set(projection.units.flatMap(u => u.ownGoalIds.filter(id => !u.preparationGoalIds.includes(id))))
      assert.equal(regularIds.has(tangent.id), !preparation)
      assert.equal(regularIds.has(tangentExam.id), !preparation)
      // GK and LK share this entire section. Render it with the merged target set
      // and the merged identity that the backend sends for a joint course selection.
      const first = views.find(v => v.viewId === viewIds[0])!
      const view = viewIds.length === 1 ? first : { ...first, viewId: 'merged:' + label }
      if (viewIds.length > 1) {
        const sections = (nodes: CompositionViewNode[]): CompositionViewNode[] => nodes.flatMap(node =>
          node.kind !== 'structure' ? [] : node.id === 'physics-motion-and-acceleration' ? [node] : sections(node.children))
        const coreSection = sections(first.rootNodes)
        assert.equal(coreSection.length, 1)
        for (const profile of views) assert.deepEqual(sections(profile.rootNodes), coreSection)
      }
      // A task relocation clears targetOrder. The learner projection still lists every regular seed.
      const targets = projection.targetOrder ?? [...regularIds, ...projection.goalIdsOutsideUnits]
      const reading = earlyMap(catalog, graph, [view], targets)
      const { regular, trail, visibleGoalIds } = reading
      const order = [...trail.keys()]
      for (const exam of [task, uniformExam, areaExam, ...(preparation ? [] : [tangentExam])]) {
        assert.equal(reading.map.entries[exam.id].kind, 'assessment', label + ': ' + exam.id)
      }
      const positions = acquisitionPositions(view, graph, reading.seeds)
      const route = [...core, ...speed]
      for (const [i, id] of route.entries()) {
        if (id !== tangent.id || !preparation) regular(id)
        const section = i < core.length ? unit : follow
        assert(trail.get(id)?.some(p => p.endsWith(':' + section.id)), label + ': ' + id)
        if (i) assert(positions.get(route[i - 1])! < positions.get(id)!, label + ': order ' + id)
        if (i < core.length && i) assert(order.indexOf(core[i - 1]) < order.indexOf(id), label + ': cart ' + id)
      }
      // The tree stores a preparation after the regular entries. Check the directed
      // edges of the rendered board, including its first actual consumer.
      const edges = order.flatMap(id => getLearningScopeRelations(reading.map, id))
      for (const [from, to] of [[uniform.id, tangent.id], [tangent.id, speed[1]]]) {
        const links = edges.filter(edge => edge.provenance.some(f => f.requiredGoalId === from
          && f.dependentGoalId === to && !f.inherited && !f.unresolved))
        assert.equal(links.length, 1, label + ': ' + from + ' → ' + to)
        assert(!links[0].backward)
        if (from === tangent.id) assert.deepEqual([links[0].source, links[0].target], speed)
      }
      assert.equal(visibleGoalIds.has(tangentExam.id), !preparation)
      checkResources(view.viewId, reading, cart.id, unit.id, [measure.id, uniform.id, area.id])
    }
    const partners = ['gk', 'lk'].map(level => {
      const file = gym + '/composition-views/mathematik/de-' + land + '-sekii-' + level + '.view.json'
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
      const { regular, trail, map } = earlyMap(catalog, graph, [m, p], [...targets(m), ...targets(p)])
      for (const id of [axes, introduction, concept, functionValues, measure.id, accel.id]) regular(id)
      const edges = [...trail.keys()].flatMap(id => getLearningScopeRelations(map, id))
      const context = m.viewId + '/' + p.viewId
      for (const [from, to] of [[axes, diagram.id], [axes, find('13b338eb').id],
        [mapping, concept], [introduction, concept], [concept, functionValues], [functionValues, accel.id]]) {
        const links = edges.filter(edge => edge.provenance.some(f => f.requiredGoalId === from
          && f.dependentGoalId === to && !f.inherited && !f.unresolved))
        if (from === introduction && (land === 'ni' || land === 'nw')) {
          // The E board reduces this direct prerequisite to two drawn arrows via
          // the polynomial section. Both the requirement and its visible order must survive.
          assert(map.entries[to].requires.includes(from), context)
          const board = trail.get(from)!.at(-1)!
          const first = trail.get(to)![trail.get(to)!.indexOf(board) + 1]
          const order = getLearningScopeRelations(map, board)
          const bridge = order.find(e => e.source === from && e.target.includes('7a28dc26') && !e.backward)
          assert(bridge && order.some(e => e.source === bridge.target && e.target === first && !e.backward), context)
          assert.equal(links.length, 0, context)
          continue
        }
        assert.equal(links.length, 1, context + ': ' + from + ' → ' + to)
        assert(!links[0].backward, context)
      }
      const year = 'math-acquisition-seki-' + (land === 'st' ? 'j5-6' : land === 'nw' ? 'j7-8' : 'j7')
      const model = preparation ? 'math-layout-sekii-e' : 'math-acquisition-seki-j7-8'
      assert(trail.get(axes)?.some(section => section.endsWith(':' + year)), context + ': ' + trail.get(axes))
      assert(trail.get(functionValues)?.some(section => section.endsWith(':' + model)), context + ': ' + trail.get(functionValues))
    }
    // The cart alone does not demonstrate a judgement about uncertainty.
    // Only the two courses with a complete review have an application receipt here.
    if (land !== 'st' && land !== 'bb') continue
    const upperFolder = evidence + '/math-physics-learning-flow-20261214-upper-motion-v1'
    for (const file of ['assessment.md', 'sources.md', 'chat-' + land + '.json', 'review-' + land + '.json']) {
      const path = upperFolder + '/' + file
      upperFiles[path] = sha(readFileSync(resolve(root, path), 'utf8'))
    }
    checkReceipt(root, catalog, graph, physics.landscapeId, evidence + '/applications/upper_' + land,
      [cart.id, task.id, uniformExam.id, areaExam.id, cards.id, accel.id, ...(preparation ? [] : [tangentExam.id])],
      upperFiles, upperOffers, write, [tangentPractice.slice('curricula/'.length)])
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
