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
type ReviewedEdition = {
  goalId: string
  parentId: string
  source: string
  review: string
  material: string
} & ({ block: ReviewBlock } | { skillId: string; steps: [string, number][]; passingPoints: number })

const digest = (g: LearningGoal) => sha(JSON.stringify(g, null, 2) + '\n')

/** Replay one complete JSON draft and its bilingual exercise against the reviewed release. */
export function checkAuthoredAssessment(root: string, { landscapeId, goals }: SkillLandscape, expected: ReviewedEdition,
  graph = new UnitGraph([{ landscapeId, goals }]), exercises = readGoalExercises(resolve(root, 'curricula'))) {
  const { goalId: id, parentId, source, review } = expected
  const base = 'curricula/DE/Gymnasium/'
  const read = (file: string) => readFileSync(resolve(root, base, file), 'utf8')
  const goal = goals.find(g => g.id === id)
  assert(goal?.examData && 'titleEn' in goal && typeof goal.titleEn === 'string', id)
  const exam = goal.examData
  assert(exam.taskContentEn?.trim() && exam.solutionContentEn?.trim(), id)
  const body = read(source)
  const draft: LearningGoal = JSON.parse(body)
  assert(draft.examData?.reviewStatus === 'draft')
  assert.deepEqual(concreteExamReadinessIssues(draft), ['reviewStatus=draft'])
  assert.equal(exam.reviewStatus, 'released')
  assert(exam.reviewNote?.includes(base + review + 'assessment.md'))
  assert.equal(goal.sourceRef, base + source)
  assert.equal(exam.sourceArtifactPath, base + source)
  assert.deepEqual(concreteExamReadinessIssues(goal), [])
  assert.deepEqual(checkTwoLanguages({ goals: [goal] }, () => null).findings, [])

  // Undo precisely the two review fields. The complete goal, including English, must match.
  const { reviewStatus: draftStatus, reviewNote: draftNote } = draft.examData
  const restored = { ...goal, examData: { ...exam, reviewStatus: draftStatus, reviewNote: draftNote } }
  assert.deepEqual(restored, draft, source)
  assert.deepEqual(JSON.parse(read(review + 'assessments.actual.json')), [{
    goalId: id, draftStatus, draftNote, draftSha256: digest(restored),
    sourceSha256: sha(body), releasedSha256: digest(goal),
  }])

  const key = graph.resolve(id, landscapeId)
  assert.deepEqual(graph.kinds(key), ['assessment'])
  assert.deepEqual(graph.parentKeys(key), [graph.resolve(parentId, landscapeId)])
  assert(graph.isAtomic(key) && !graph.reach(key).has(key))
  const coverage = 'block' in expected ? expected.block.goalIds : [expected.skillId]
  assert(coverage.length && new Set(coverage).size === coverage.length, id)
  assert.deepEqual(exam.coveredGoalIds?.slice().sort(), [...coverage].sort(), id)
  const targets = coverage.map(covered => graph.resolve(covered, landscapeId))
  for (const target of targets) {
    assert(graph.isAtomic(target) && graph.kind(target) === 'ordinary' && graph.reach(key).has(target), target)
  }
  // An earlier covered goal reached through another target needs no second edge.
  const direct = targets.filter(t => !targets.some(other => other !== t && graph.reach(other).has(t)))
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

  // Bind the shared exercise actually returned by the learner map in each language.
  const material = read(expected.material)
  const practiceFile = JSON.parse(material)
  assert(Array.isArray(practiceFile.exercises) && practiceFile.exercises.length === 1, expected.material)
  const skill = 'skillId' in expected ? expected.skillId : practiceFile.exercises[0].goalId
  assert(coverage.includes(skill), id)
  const learnerGoal = convertLearningGoal(goals.find(g => g.id === skill)!, { landscapeId })
  const practice = (lang: 'de' | 'en') => {
    const exercise = findUnitPracticeExercise(learnerGoal, [], () => undefined, lang, exercises)
    assert(exercise?.title.trim() && exercise.prompt.trim() && exercise.hint.trim() && exercise.solution.trim(),
      expected.material + ' / ' + lang)
    return exercise
  }
  assert.deepEqual(practiceFile, {
    schemaVersion: 1, landscapeId, exercises: [{ goalId: skill, de: practice('de'), en: practice('en') }],
  })

  const sections = read(review + 'assessment.md').split('\n## ').slice(1)
  assert.equal(sections.length, 1)
  const section = sections[0].trim()
  if ('block' in expected) assert(section.startsWith(expected.block.id.slice(0, 8) + ' · '), id)
  assert(section.includes('[' + goal.title + '](../../../' + source + ')'))
  assert(section.includes('Bestanden ab ' + passingPoints + ' von ' + maxPoints + ' Punkten.'))
  for (const heading of ['Rückwärtsfrage und Deutung', 'Unabhängige Rechnung', 'Kleiner Fehler', 'Fehlende Leistung']) {
    assert(section.includes('**' + heading + '** · '), heading)
  }
  assert.deepEqual(JSON.parse(read(review + 'review-bindings.actual.json')), {
    assessments: { [id]: { ...assessmentReviewRevisions(graph.goal(key)), reportSha256: sha(section) } },
    blindTaskSha256: {
      de: sha('# ' + goal.title + '\n\n' + exam.taskContent + '\n'),
      en: sha('# ' + goal.titleEn + '\n\n' + exam.taskContentEn + '\n'),
    },
    exerciseSha256: sha(material),
  })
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
    assert.equal(task.title, block.title, task.id)
    assert('titleEn' in task && task.titleEn === block.titleEn, task.id)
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
