// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { convertLearningGoal } from '../../src/goalTypes'
import type { LearningGoal, SkillLandscape } from '../../src/landscapeTypes'
import { findUnitPracticeExercise } from '../../src/utils/unitLearningMaterial'
import { concreteExamReadinessIssues } from './concreteExamReadiness'
import { assessmentReviewRevisions, UnitGraph } from './learningUnitContracts'
import { checkTwoLanguages } from './twoLanguageCheck'
import { readGoalExercises } from './unitLearningMaterialCatalog'
import { w1Digest as sha } from './w1GoalScopedIndex'

type ReviewBlock = { id: string; title: string; titleEn: string; goalIds: string[]; taskId?: string }
type Marking = { steps: [string, number][]; passingPoints: number }
type ReviewedEdition = {
  goalId: string
  parentId: string
  source: string
  review: string
  material: string
} & ({ block: ReviewBlock } | ({ skillId: string } & Marking))

const base = 'curricula/DE/Gymnasium/'
const reader = (root: string) => (file: string) => readFileSync(resolve(root, base, file), 'utf8')
const digest = (g: LearningGoal) => sha(JSON.stringify(g, null, 2) + '\n')

function replayEdition(read: ReturnType<typeof reader>, { landscapeId, goals }: SkillLandscape, graph: UnitGraph,
  expected: ReviewedEdition, section: string, preparations: string[] = []) {
  const { goalId: id, parentId, source, review } = expected
  const goal = goals.find(g => g.id === id)
  assert(goal?.examData && 'titleEn' in goal && typeof goal.titleEn === 'string', id)
  const exam = goal.examData
  assert(exam.taskContentEn?.trim() && exam.solutionContentEn?.trim(), id)
  const body = read(source)
  const draft: LearningGoal = JSON.parse(body)
  assert(draft.examData?.reviewStatus === 'draft')
  assert.deepEqual(concreteExamReadinessIssues(draft), ['reviewStatus=draft'])
  assert.equal(exam.reviewStatus, 'released')
  assert.equal(goal.sourceRef, base + source)
  assert.equal(exam.sourceArtifactPath, base + source)
  assert.deepEqual(concreteExamReadinessIssues(goal), [])
  assert.deepEqual(checkTwoLanguages({ goals: [goal] }, () => null).findings, [])

  // Undo precisely the two review fields. The complete goal, including English, must match.
  const { reviewStatus: draftStatus, reviewNote: draftNote } = draft.examData
  const restored = { ...goal, examData: { ...exam, reviewStatus: draftStatus, reviewNote: draftNote } }
  assert.deepEqual(restored, draft, source)
  const receipt = {
    goalId: id, draftStatus, draftNote, draftSha256: digest(restored),
    sourceSha256: sha(body), releasedSha256: digest(goal),
  }

  const key = graph.resolve(id, landscapeId)
  assert.deepEqual(graph.kinds(key), ['assessment'])
  assert.deepEqual(graph.parentKeys(key), [graph.resolve(parentId, landscapeId)])
  assert(graph.isAtomic(key) && !graph.reach(key).has(key))
  const coverage = 'block' in expected ? expected.block.goalIds : [expected.skillId]
  assert(coverage.length && new Set(coverage).size === coverage.length, id)
  assert.deepEqual(exam.coveredGoalIds?.slice().sort(), [...coverage].sort(), id)
  // Extra prerequisites are independently specified. They never add a coverage claim.
  assert(preparations.every(p => !coverage.includes(p)), id)
  const required = [...coverage, ...preparations].map(t => graph.resolve(t, landscapeId))
  for (const target of required) {
    assert(graph.isAtomic(target) && graph.kind(target) === 'ordinary' && graph.reach(key).has(target), target)
  }
  // A goal reached through another target needs no second edge.
  const direct = required.filter(t => !required.some(other => other !== t && graph.reach(other).has(t)))
  assert.deepEqual([...goal.requires].sort(), direct.map(t => graph.goal(t).id).sort(), id)
  assert.deepEqual(graph.directAtomicRequires(key), direct.sort(), id)

  const { maxPoints, passingPoints, steps } = exam.scoring
  if ('steps' in expected) {
    assert.deepEqual(steps.map(s => [s.id, s.points]), expected.steps)
    assert.equal(passingPoints, expected.passingPoints)
  }
  assert.equal(new Set(steps.map(s => s.id)).size, steps.length, id)
  assert(steps.every(s => Number.isSafeInteger(s.points) && s.points > 0), id)
  assert.equal(maxPoints, steps.reduce((sum, s) => sum + s.points, 0))
  assert(Number.isSafeInteger(passingPoints) && passingPoints > 0 && passingPoints <= maxPoints * 0.85, id)
  assert(steps.every(s => s.descriptionEn?.trim() && maxPoints - s.points < passingPoints),
    id + ' / missing a required part must prevent passing')
  assert(maxPoints - steps.length * 0.5 >= passingPoints, id + ' / one small slip per part')

  if ('block' in expected) {
    assert.equal(goal.title, expected.block.title, id)
    assert.equal(goal.titleEn, expected.block.titleEn, id)
  }
  assert(exam.reviewNote?.includes(base + review + 'assessment.md'), id + ' / review reference')
  if ('block' in expected) assert(section.startsWith(expected.block.id.slice(0, 8) + ' · '), id)
  assert(section.includes('[' + goal.title + '](../../../' + source + ')'))
  assert(section.includes('Bestanden ab ' + passingPoints + ' von ' + maxPoints + ' Punkten.'))
  for (const heading of ['Rückwärtsfrage und Deutung', 'Unabhängige Rechnung', 'Kleiner Fehler', 'Fehlende Leistung']) {
    assert(section.includes('**' + heading + '** · '), heading)
  }
  return {
    receipt, coverage,
    binding: { ...assessmentReviewRevisions(graph.goal(key)), reportSha256: sha(section) },
    blindTaskSha256: {
      de: sha('# ' + goal.title + '\n\n' + exam.taskContent + '\n'),
      en: sha('# ' + goal.titleEn + '\n\n' + exam.taskContentEn + '\n'),
    },
  }
}

// Use the shared exercise actually returned by the learner map in each language.
function practiceFor(goal: LearningGoal, landscapeId: string, exercises: ReturnType<typeof readGoalExercises>) {
  const learnerGoal = convertLearningGoal(goal, { landscapeId })
  const practice = (lang: 'de' | 'en') => {
    const exercise = findUnitPracticeExercise(learnerGoal, [], () => undefined, lang, exercises)
    assert(exercise?.title.trim() && exercise.prompt.trim() && exercise.hint.trim() && exercise.solution.trim(),
      goal.id + ' / ' + lang)
    return exercise
  }
  return { goalId: goal.id, de: practice('de'), en: practice('en') }
}

/** Replay one complete JSON draft and its bilingual exercise against the reviewed release. */
export function checkAuthoredAssessment(root: string, landscape: SkillLandscape, expected: ReviewedEdition,
  graph = new UnitGraph([{ landscapeId: landscape.landscapeId, goals: landscape.goals }]),
  exercises = readGoalExercises(resolve(root, 'curricula'))) {
  const { landscapeId, goals } = landscape
  const { review, goalId: id } = expected
  const read = reader(root)
  const sections = read(review + 'assessment.md').split('\n## ').slice(1)
  assert.equal(sections.length, 1)
  const { receipt, binding, blindTaskSha256, coverage } = replayEdition(read, landscape, graph, expected, sections[0].trim())
  assert.deepEqual(JSON.parse(read(review + 'assessments.actual.json')), [receipt])
  const material = read(expected.material)
  const practiceFile = JSON.parse(material)
  assert(Array.isArray(practiceFile.exercises) && practiceFile.exercises.length === 1, expected.material)
  const skill = 'skillId' in expected ? expected.skillId : practiceFile.exercises[0].goalId
  assert(coverage.includes(skill), id)
  assert.deepEqual(practiceFile, {
    schemaVersion: 1, landscapeId, exercises: [practiceFor(goals.find(g => g.id === skill)!, landscapeId, exercises)],
  })
  assert.deepEqual(JSON.parse(read(review + 'review-bindings.actual.json')), {
    assessments: { [id]: binding }, blindTaskSha256,
    exerciseSha256: sha(material),
  })
}

export type AuthoredBlocks = Marking & {
  review: string; material: string; parentId: string
  tasks: { blockId: string; goalId: string; source: string; preparations?: string[] }[]
}

/** Several blocks can share one material file while retaining independent assessment and lesson bindings. */
export function checkAuthoredBlocks(root: string, landscape: SkillLandscape, blocks: ReviewBlock[], series: AuthoredBlocks) {
  const read = reader(root)
  const { receipts, bindings } = authoredBlockBindings(root, landscape, blocks, series)
  assert.deepEqual(JSON.parse(read(series.review + 'assessments.actual.json')), receipts)
  assert.deepEqual(JSON.parse(read(series.review + 'review-bindings.actual.json')), bindings)
}

/** The bindings of the current editions. Everything except the two stored files is checked here. */
export function authoredBlockBindings(root: string, landscape: SkillLandscape, blocks: ReviewBlock[], series: AuthoredBlocks) {
  const { landscapeId, goals } = landscape
  const { review, material, tasks } = series
  const read = reader(root)
  const graph = new UnitGraph([{ landscapeId, goals }])
  const exercises = readGoalExercises(resolve(root, 'curricula'))
  const sections = read(review + 'assessment.md').split('\n## ').slice(1)
  assert(tasks.length && new Set(tasks.map(t => t.goalId)).size === tasks.length)
  assert.equal(sections.length, tasks.length)
  const practice: ReturnType<typeof practiceFor>[] = []
  const rows = tasks.map(({ blockId, goalId, source, preparations }, i) => {
    const matches = blocks.filter(b => b.taskId === goalId)
    assert.equal(matches.length, 1, goalId)
    const block = matches[0]
    assert.equal(block.id, blockId, goalId)
    const { receipt, binding, blindTaskSha256 } = replayEdition(read, landscape, graph,
      { ...series, block, goalId, source }, sections[i].trim(), preparations)
    const lessons = Object.fromEntries(block.goalIds.map(id => {
      const goal = goals.find(g => g.id === id)
      assert(goal && 'titleEn' in goal && 'descriptionEn' in goal, id)
      const texts = [goal.title, goal.titleEn, goal.description, goal.descriptionEn]
      assert(texts.every(text => typeof text === 'string' && text.trim()), id)
      assert.deepEqual(checkTwoLanguages({ goals: [goal] }, () => null).findings, [], id)
      const exercise = practiceFor(goal, landscapeId, exercises)
      practice.push(exercise)
      return [id, sha(JSON.stringify([...texts, goal.requires, exercise]))]
    }))
    return { receipt, binding: { ...binding, blindTaskSha256, lessons } }
  })
  assert.equal(new Set(practice.map(e => e.goalId)).size, practice.length)
  assert.deepEqual(JSON.parse(read(material)), { schemaVersion: 1, landscapeId, exercises: practice })
  return {
    receipts: rows.map(r => r.receipt),
    bindings: { assessments: Object.fromEntries(rows.map(r => [r.receipt.goalId, r.binding])) },
  }
}

/** The replay pins the complete raw edition, including the exact parts and passing mark. */
export function checkPhysicsAssessmentReleases(root: string, physics: SkillLandscape, graph: UnitGraph,
  blocks: ReviewBlock[], releases: { goalId: string; releasedSha256: string }[]) {
  assert(releases.length && new Set(releases.map(row => row.goalId)).size === releases.length)
  const tasks = physics.goals.slice(-releases.length)
  assert.deepEqual(tasks.map(g => ({ goalId: g.id, releasedSha256: digest(g) })), releases)
  assert.deepEqual(physics.goals.filter(g => g.sourceRef?.endsWith('/author-assessment.json')).map(g => g.id),
    releases.map(row => row.goalId), 'Missing or unregistered Physics assessment')
  const exercises = readGoalExercises(resolve(root, 'curricula'))
  for (const task of tasks) {
    const matches = blocks.filter(b => b.taskId === task.id)
    assert.equal(matches.length, 1, task.id)
    const block = matches[0]
    const source = /^curricula\/DE\/Gymnasium\/assessments\/physik\/(([a-z0-9-]+)-\d{8}-v\d+)\/author-assessment\.json$/u
      .exec(task.sourceRef ?? '')
    assert(source, task.id)
    const [, folder, name] = source
    checkAuthoredAssessment(root, physics, {
      goalId: task.id, block, parentId: 'bf980fff-b62b-4ea4-a20d-31681a7ad785',
      source: 'assessments/physik/' + folder + '/author-assessment.json',
      review: 'quality/learning-units/physics-' + folder + '/',
      material: 'materials/physics/' + name + '.json',
    }, graph, exercises)
  }
}
