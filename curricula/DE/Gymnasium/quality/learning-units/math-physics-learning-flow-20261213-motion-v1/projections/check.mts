// SPDX-License-Identifier: Apache-2.0
/** S1.06. Inspect the live catalog and actual learner projections. No snapshot or course data is written. */
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadCanonicalCatalog } from '../../../../../../../app/scripts/deriveKnowledgeContext.ts'
import { evaluateGraphIntegrity } from '../../../../../../../app/scripts/curriculumGraphIntegrity.ts'
import { KnowledgeContextIndex } from '../../../../../../../app/scripts/lib/knowledgeContext.ts'
import { checkViewLearningUnits, projectCatalogUnitsWithoutView } from '../../../../../../../app/scripts/lib/viewLearningUnits.ts'
import { courseOfTaskRule, tasksOutsideCourse } from '../../../../../../../app/src/utils/courseTaskScope.ts'
import { selectPracticeCards } from '../../../../../../../app/src/utils/flashcardPractice.ts'
import type { SkillLandscape } from '../../../../../../../app/src/landscapeTypes.ts'

const gym = resolve(import.meta.dirname, '../../../..')
const read = (file: string) => JSON.parse(readFileSync(resolve(gym, file), 'utf8'))
const catalog = loadCanonicalCatalog(resolve(gym, 'canonical'))
const physics = catalog.find(s => s.subject === 'Physik') as SkillLandscape
const index = new KnowledgeContextIndex(catalog)
const graph = index.graph
const { landscapeId } = physics
const goal = (prefix: string) => {
  const found = physics.goals.filter(g => g.id.startsWith(prefix))
  assert.equal(found.length, 1, prefix)
  return found[0]
}
const [unit, opening, record, speed, area, tangent, measurement, steadyTask, areaTask, tangentTask] = [
  '7b025a5d', 'd848a3f7', 'ce431132', '971beafa', '1e459a1b', 'bf8517a9', 'cd182a3c', '74cc92a7', '092df3f3', '235a6d5f',
].map(goal)
const core = [record.id, speed.id, area.id]
const extension = [tangent.id, tangentTask.id]
const coreTasks = [measurement, steadyTask, areaTask]
const tasks = [...coreTasks, tangentTask]
const coverage = (task: typeof areaTask) => task.examData?.coveredGoalIds ?? []
assert.deepEqual(coverage(measurement), [record.id])
assert.deepEqual(coverage(steadyTask), [speed.id])
assert.deepEqual(coverage(areaTask), [area.id])
assert.deepEqual(coverage(tangentTask), [tangent.id])
for (const task of tasks) assert.deepEqual(task.requires, coverage(task))
assert.deepEqual(unit.contains, [opening.id, record.id, measurement.id, speed.id, steadyTask.id, area.id, areaTask.id, ...extension])
assert(goal('1e9ec823').contains.includes(measurement.id))

// The tangent can remain a preparation outside this unit. Remove only its local use,
// task and cards. Rebuild the graph and the fallback tree with all other IDs intact.
const reduced = structuredClone(physics)
const reducedUnit = reduced.goals.find(g => g.id === unit.id)!
reducedUnit.contains = reducedUnit.contains.filter(id => !extension.includes(id))
reduced.goals = reduced.goals.filter(g => g.id !== tangentTask.id)
const reducedCatalog = catalog.map(s => s.landscapeId === landscapeId ? { ...s, goals: reduced.goals } : s)
const reducedGraph = new KnowledgeContextIndex(reducedCatalog).graph
assert.equal(evaluateGraphIntegrity(reducedCatalog, landscapeId).status, 'pass')
const fallback = (subject: SkillLandscape, tree: typeof graph) =>
  projectCatalogUnitsWithoutView(subject, { graph: tree })!.learner.units.find(u => u.id === unit.id)!
const full = fallback(physics, graph)
const remaining = fallback(reduced, reducedGraph)
assert.equal(full.openingGoalId, opening.id)
assert.equal(remaining.openingGoalId, full.openingGoalId)
assert.deepEqual(remaining.ownGoalIds, full.ownGoalIds.filter(id => !extension.includes(id)))
assert.deepEqual(new Set(coreTasks.flatMap(coverage)), new Set(core))
assert(coreTasks.every(task => remaining.ownGoalIds.includes(task.id)))
for (const g of [record, speed, area, ...coreTasks]) {
  const needs = reducedGraph.reach(landscapeId + ':' + g.id)
  for (const id of extension) assert(!needs.has(landscapeId + ':' + id), g.id)
}
for (const language of ['de', 'en']) {
  const deck = read('memory-decks/de_gymnasium_physics_flashcards_mechanics_ephase.' + language + '.json')
  const coreCards = selectPracticeCards(deck.cards, [], core)
  const extraCards = selectPracticeCards(deck.cards, [], [tangent.id])
  assert.equal(coreCards.length, 4)
  assert.equal(extraCards.length, 1)
  for (const card of coreCards) assert(card.originGoalIds?.every(id => core.includes(id)))
  assert.deepEqual(extraCards[0].originGoalIds, [tangent.id])
}

// A synthetic course change exercises the real task filter without assigning the
// tangent to a particular course. In the actual catalog both profiles may learn it.
const control = structuredClone(physics.goals)
control.find(g => g.id === tangent.id)!.tags = ['LK']
for (const course of ['GK', 'LK', 'GK+LK', 'ALL', undefined]) {
  const filter = courseOfTaskRule(physics, course)
  const live = tasksOutsideCourse(physics.goals, filter)
  const excluded = tasksOutsideCourse(control, filter)
  assert(tasks.every(t => !live.has(t.id)))
  assert(coreTasks.every(t => !excluded.has(t.id)))
  assert.equal(excluded.has(tangentTask.id), course === 'GK')
}

const views = readdirSync(resolve(gym, 'composition-views/physik')).filter(f => f.endsWith('.view.json'))
  .sort().map(f => read('composition-views/physik/' + f))
const scopes = new Map(views.map(view => [view.viewId, view.scope.jurisdiction ?? 'DE']))
const result = checkViewLearningUnits(views, new Map([[landscapeId, physics]]), graph)
assert.deepEqual(result.report.filter(f => f.level === 1), [])
const counts = { regular: 0, preparationOnly: 0, absent: 0, measurement: 0, steady: 0, area: 0, tangent: 0, openings: 0 }
const jurisdictions = new Set()
for (const { label, viewIds, projection: p } of result.configurations) {
  jurisdictions.add(scopes.get(viewIds[0]))
  // Merged GK/LK views can lack a single target order. Regular scope wins over
  // a preparation in the partner view, exactly as in the composition merger.
  const targets = new Set([...p.units.flatMap(u => u.ownGoalIds.filter(id => !u.preparationGoalIds.includes(id))),
    ...p.goalIdsOutsideUnits])
  if (p.targetOrder) assert.deepEqual(new Set(p.targetOrder), targets, label)
  const preparations = new Set(p.units.flatMap(u => u.preparationGoalIds).filter(id => !targets.has(id)))
  const owner = (id: string) => p.units.filter(u => u.ownGoalIds.includes(id)).map(u => u.id)
  for (const task of tasks) {
    assert.equal(targets.has(task.id), coverage(task).every(id => targets.has(id)), label + ' ' + task.id)
    assert(!preparations.has(task.id), label)
  }
  for (const task of [steadyTask, areaTask, tangentTask]) {
    if (!targets.has(task.id)) continue
    assert.equal(owner(task.id).length, 1, label)
    // Early use of a prerequisite in a different topic must not move its independent
    // assessment there. Check the learner's section after the runtime placement rule.
    const state = scopes.get(viewIds[0])
    const upper = views.find(v => v.viewId === viewIds[0]).scope.stage === 'SekII'
    let section: string | undefined
    if (state === 'DE-HE') section = 'physics-e-phase'
    if (state === 'DE') section = 'physics-e1-motion'
    if (state === 'DE-SL') section = 'physics-sl-e-topic-a23348c3fbeb'
    if (state === 'DE-RP') section = 'physics-rp-e-topic-561eabe2b4a1'
    if (state === 'DE-SN') section = upper || task === tangentTask
      ? 'physics-sn-unit-q11' : 'physics-sn-j9-topic-52c60cfb944b'
    if (state === 'DE-ST') section = upper
      ? 'physics-acquisition-262f807a-30d0-503e-986f-856cbd048e8e' : 'physics-st-j9-topic-c3f9e8323c3a'
    const assessed = coverage(task)[0]
    assert.deepEqual(owner(task.id), section ? [section] : owner(assessed), label)
    if (section && p.targetOrder) {
      assert(p.targetOrder.indexOf(assessed) < p.targetOrder.indexOf(task.id), label + ' ' + task.title)
    }
  }
  if (['DE-BY', 'DE-BE'].includes(scopes.get(viewIds[0]) ?? '')) {
    const local = p.units.filter(u => u.id === 'physics-motion-cart')
    assert.equal(local.length, Number(targets.has(area.id)), label)
    assert.equal(targets.has(opening.id), local.length === 1, label)
    if (local.length) {
      const expected = [opening.id, record.id, measurement.id, speed.id, steadyTask.id, area.id, areaTask.id]
      assert(targets.has(goal('9f2f5ab8').id), label)
      assert.equal(local[0].openingGoalId, opening.id, label)
      assert.deepEqual(new Set(local[0].ownGoalIds), new Set(expected), label)
      if (p.targetOrder) assert.deepEqual(p.targetOrder.filter(id => expected.includes(id)), expected, label)
      assert(!local[0].preparationGoalIds.includes(tangent.id), label)
      assert(preparations.has(tangent.id) && !targets.has(tangentTask.id), label)
      for (const id of expected) assert.deepEqual(owner(id), [local[0].id], label)
    }
  }
  const learning = [...core, tangent.id]
  if (learning.some(id => targets.has(id))) {
    counts.regular++
    assert(targets.has(areaTask.id), label)
    if (targets.has(opening.id)) counts.openings++
  } else if (learning.some(id => preparations.has(id))) counts.preparationOnly++
  else counts.absent++
  if (targets.has(measurement.id)) counts.measurement++
  if (targets.has(steadyTask.id)) counts.steady++
  if (targets.has(areaTask.id)) counts.area++
  if (targets.has(tangentTask.id)) counts.tangent++
}
assert.equal(counts.openings, 22)
assert.equal(counts.regular, 106)
assert.equal(counts.preparationOnly, 8)
assert.equal(counts.absent, 13)
assert.equal(counts.measurement, 104)
assert.equal(counts.steady, 104)
assert.equal(counts.area, 106)
assert.equal(counts.tangent, 48)
assert.equal(jurisdictions.size, 17)
assert.equal(views.length, 90)
assert.equal(result.configurations.length, 127)
console.log({ views: views.length, configurations: result.configurations.length, ...counts })
