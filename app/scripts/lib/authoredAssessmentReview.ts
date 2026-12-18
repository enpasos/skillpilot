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

interface ReviewedEdition {
  goalId: string
  skillId: string
  parentId: string
  source: string
  review: string
  material: string
  steps: [string, number][]
  passingPoints: number
}

/** Replay one complete JSON draft and its bilingual exercise against the reviewed release. */
export function checkAuthoredAssessment(root: string, { landscapeId, goals }: SkillLandscape, expected: ReviewedEdition,
  graph = new UnitGraph([{ landscapeId, goals }])) {
  const { goalId: id, skillId: skill, parentId, source, review } = expected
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
  const digest = (g: LearningGoal) => sha(JSON.stringify(g, null, 2) + '\n')
  assert.deepEqual(JSON.parse(read(review + 'assessments.actual.json')), [{
    goalId: id, draftStatus, draftNote, draftSha256: digest(restored),
    sourceSha256: sha(body), releasedSha256: digest(goal),
  }])

  const key = graph.resolve(id, landscapeId)
  assert.deepEqual(graph.kinds(key), ['assessment'])
  assert.deepEqual(graph.parentKeys(key), [graph.resolve(parentId, landscapeId)])
  assert(graph.isAtomic(key) && !graph.reach(key).has(key))
  assert.deepEqual(goal.requires, [skill])
  assert.deepEqual(exam.coveredGoalIds, [skill])
  const target = graph.resolve(skill, landscapeId)
  assert(graph.reach(key).has(target) && graph.kind(target) === 'ordinary')

  const { maxPoints, passingPoints, steps } = exam.scoring
  assert.deepEqual(steps.map(s => [s.id, s.points]), expected.steps)
  assert.equal(maxPoints, steps.reduce((sum, s) => sum + s.points, 0))
  assert.equal(passingPoints, expected.passingPoints)
  assert(steps.every(s => s.descriptionEn?.trim() && maxPoints - s.points < passingPoints))
  assert(maxPoints - steps.length * 0.5 >= passingPoints)

  // Bind the shared exercise actually returned by the learner map in each language.
  const material = read(expected.material)
  const exercises = readGoalExercises(resolve(root, 'curricula'))
  const learnerGoal = convertLearningGoal(goals.find(g => g.id === skill)!, { landscapeId })
  const practice = (lang: 'de' | 'en') => findUnitPracticeExercise(learnerGoal, [], () => undefined, lang, exercises)
  assert.deepEqual(JSON.parse(material), {
    schemaVersion: 1, landscapeId, exercises: [{ goalId: skill, de: practice('de'), en: practice('en') }],
  })

  const sections = read(review + 'assessment.md').split('\n## ').slice(1)
  assert.equal(sections.length, 1)
  const section = sections[0].trim()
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
