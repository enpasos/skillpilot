// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import type { ExamData, LearningGoal, SkillLandscape } from '../../src/landscapeTypes'
import type { GoalExercise } from '../../src/components/learningUnitMap/types'
import { concreteExamReadinessIssues } from './concreteExamReadiness'
import { assessmentReviewRevisions, type UnitGraph } from './learningUnitContracts'
import { checkTwoLanguages } from './twoLanguageCheck'
import { w1Digest as sha } from './w1GoalScopedIndex'

const base = 'curricula/DE/Gymnasium/'
const review = base + 'quality/learning-units/math-physics-learning-flow-20261216-path-a-v1/'
const mathExams = ['44bfe7b6', '27c5c260', '7d059b8f', '061a2dea', 'a025cf8a',
  'eba9f2b4', '8c523d15', '9d59ab5b', '9c63daa7', 'c6ed91ff']
const flash = 'cf93e0c9'
const physicsExams = ['af4ed192', 'bba51b09', '940f7db8', flash]
type Receipt = {
  goalId: string; draftStatus: string; draftNote: string; draftSha256: string
  sourceSha256: string; sourceEnSha256?: string; releasedSha256: string
}
type Bindings = {
  assessments: Record<string, ReturnType<typeof assessmentReviewRevisions> & { reportSha256: string }>
  diagrams: Record<string, string>
  blindTaskSha256: string
  lessons: Record<string, string>
  updatedLessons: Record<string, string>
}

// The three electricity papers print the common rule once below the criteria.
// In the flash paper it precedes A. Its follow-up question belongs only to marking E.
function checkPhysicsSource(text: string, title: string, exam: ExamData, english: boolean, isFlash: boolean) {
  const task = english ? exam.taskContentEn : exam.taskContent
  const solution = english ? exam.solutionContentEn : exam.solutionContent
  const heading = english ? 'Solution and marking' : 'Lösung und Bewertung'
  const criteria = exam.scoring.steps.map(s => english ? s.descriptionEn! : s.description)
  let marking: string[]
  if (isFlash) {
    const [a, common] = criteria[0].split('\n\n')
    marking = [common, a, ...criteria.slice(1)]
  } else {
    const common = text.trimEnd().split('\n\n').at(-1)!
    assert(criteria.every(c => c.endsWith(' ' + common)), title)
    marking = [...criteria.map(c => '- ' + c.slice(0, -common.length - 1)), common]
  }
  assert.equal(text, ['# ' + title, task, '## ' + heading, solution, ...marking].join('\n\n') + '\n', title)
}

function checkMarking(scoring: ExamData['scoring'], id: string) {
  const { maxPoints, passingPoints, steps } = scoring
  assert.equal(new Set(steps.map(s => s.id)).size, steps.length, id)
  assert.equal(steps.reduce((n, s) => n + s.points, 0), maxPoints, id)
  for (const step of steps) {
    assert(step.id && step.description.trim() && step.descriptionEn?.trim(), id)
    // Even full marks elsewhere cannot compensate for a missing essential performance.
    assert(maxPoints - step.points < passingPoints, id + ' / ' + step.id)
  }
  assert(maxPoints - steps.length * 0.5 >= passingPoints, id + ' / one small slip per criterion')
}

/** Replay the reviewed editions from the already loaded graph, independently of any course selection. */
export function checkPathAAssessments(root: string, graph: UnitGraph, math: SkillLandscape,
  physics: SkillLandscape, exercises: GoalExercise[]) {
  const read = (file: string) => readFileSync(resolve(root, file), 'utf8')
  const rows: Receipt[] = JSON.parse(read(review + 'assessments.actual.json'))
  const proof: Bindings = JSON.parse(read(review + 'review-bindings.actual.json'))
  const sections = read(review + 'assessment.md').split('\n## ').slice(1)
  const expected = [...mathExams, ...physicsExams]
  const short = (id: string) => id.slice(0, 8)
  const digest = (goal: LearningGoal) => sha(JSON.stringify(goal, null, 2) + '\n')
  const diagrams: Record<string, string> = {}
  assert.deepEqual(rows.map(row => short(row.goalId)).sort(), expected.sort())
  assert.deepEqual(Object.keys(proof.assessments).sort(), rows.map(row => row.goalId).sort())
  assert.equal(sections.length, rows.length)
  const practice = new Map(exercises.map(ex => [ex.landscapeId + ':' + ex.goalId, ex]))
  for (const row of rows) {
    const id = row.goalId
    const prefix = short(id)
    const subject = mathExams.includes(prefix) ? math : physics
    const goal = subject.goals.find(g => g.id === id)
    assert(goal?.examData && 'titleEn' in goal && typeof goal.titleEn === 'string', id)
    const exam = goal.examData
    assert.equal(exam.reviewStatus, 'released', id)
    assert(exam.reviewNote?.trim() && exam.taskContentEn && exam.taskContentEn.trim() && exam.solutionContentEn?.trim(), id)
    assert.deepEqual(concreteExamReadinessIssues(goal), [], id)
    assert.deepEqual(checkTwoLanguages({ goals: [goal] }, () => null).findings, [], id)
    checkMarking(exam.scoring, id)
    const key = graph.resolve(id, subject.landscapeId)
    assert.deepEqual(graph.kinds(key), ['assessment'], id)
    assert(graph.isAtomic(key) && graph.parentKeys(key).length === 1, id)
    const needed = graph.reach(key)
    assert(!needed.has(key), id)
    assert(Array.isArray(exam.coveredGoalIds), id)
    if (prefix === flash) {
      assert.deepEqual(exam.coveredGoalIds, [], id)
      assert.deepEqual(goal.requires.map(short), ['1e459a1b', '6d9cfc4f', '350fc8b1', 'ece68088'])
      // Reconstruct the German prompt handed out before the rubric, undoing only TeX layout.
      const original = exam.taskContent.replaceAll('$-2$', '−2')
        .replace('$$\nI(t)=5+4t-t^2\n$$', () => '$$I(t)=5+4t-t^2$$')
      assert.equal(sha(original + '\n'), proof.blindTaskSha256, id)
    } else assert(exam.coveredGoalIds.length > 0, id)
    for (const covered of exam.coveredGoalIds) {
      const target = graph.resolve(covered, subject.landscapeId)
      assert(needed.has(target) && graph.kind(target) === 'ordinary', id + ' / ' + covered)
      assert(practice.has(target), 'Missing practice for ' + covered)
    }

    const source = exam.sourceArtifactPath
    assert(source && source.startsWith(base + 'assessments/'), id)
    const body = read(source)
    assert.equal(sha(body), row.sourceSha256, source)
    const draft = { ...goal, examData: { ...exam, reviewStatus: row.draftStatus, reviewNote: row.draftNote } }
    assert.equal(digest(draft), row.draftSha256, id + ' / reviewed draft')
    assert.equal(digest(goal), row.releasedSha256, id + ' / released edition')
    if (subject === math) {
      // Some authors supplied only the task and rubric. The catalog adds metadata.
      const author: LearningGoal = JSON.parse(body)
      assert.equal(author.id, id)
      assert(author.examData, source)
      for (const field of ['taskContent', 'taskContentEn', 'solutionContent', 'solutionContentEn', 'scoring'] as const) {
        assert.deepEqual(author.examData[field], exam[field], source + ' / ' + field)
      }
      assert.deepEqual({ ...draft, ...author, examData: { ...draft.examData, ...author.examData } }, draft, source)
      for (const task of [exam.taskContent, exam.taskContentEn]) {
        for (const [, path] of task.matchAll(/\((\/assets\/assessment-materials\/[^)]+\.svg)\)/gu)) {
          assert(path.startsWith('/assets/assessment-materials/mathematik/' + id + '/'), path)
          diagrams[path] = sha(read('app/public' + path))
        }
      }
    } else {
      const en = read(dirname(source) + '/task.en.md')
      assert.equal(sha(en), row.sourceEnSha256, id)
      checkPhysicsSource(body, goal.title, exam, false, prefix === flash)
      checkPhysicsSource(en, goal.titleEn, exam, true, prefix === flash)
    }
    const section = sections.find(s => s.includes('[' + goal.title + '](../../../' + source.slice(base.length) + ')'))
    const { passingPoints, maxPoints } = exam.scoring
    assert(section && section.includes('Bestanden ab ' + passingPoints + ' von ' + maxPoints + ' Punkten.'), id)
    for (const heading of ['Rückwärtsfrage und Deutung', 'Unabhängige Rechnung', 'Kleiner Fehler', 'Fehlende Leistung']) {
      assert(section.includes('**' + heading + '** · '), id)
    }
    assert.deepEqual({ ...assessmentReviewRevisions(graph.goal(key)), reportSha256: sha(section.trim()) }, proof.assessments[id], id)
  }
  assert.deepEqual(diagrams, proof.diagrams)

  // Bind exactly the 42 lessons used in the blind trial. Other goals, cards and courses are independent.
  assert.equal(Object.keys(proof.lessons).length, 42)
  // Keep the original handout hashes and check later edits to exercises or descriptions separately.
  const updates: Record<string, string> = {}
  for (const [id, hash] of Object.entries(proof.lessons)) {
    const key = graph.resolve(id, math.landscapeId)
    const { title, description } = graph.goal(key)
    const lesson = practice.get(key)
    assert(lesson, id)
    const handout = ['## ' + short(id) + ' · ' + title, description, lesson.de.prompt, lesson.de.solution].join('\n\n')
    const current = sha(handout + '\n')
    if (current !== hash) updates[id] = current
  }
  assert.deepEqual(updates, proof.updatedLessons)

  // The basic discharge needs a signed area. The differential equation uses an
  // exponential with linear argument, so it has no direct edge to the general chain rule.
  const goals = [...math.goals, ...physics.goals]
  const requires = (prefix: string) => {
    const matches = goals.filter(g => short(g.id) === prefix)
    assert.equal(matches.length, 1, prefix)
    return matches[0].requires.map(short)
  }
  assert(requires('b42bdfcc').includes('ae20183e'))
  assert(requires('0b4f2020').includes('14fc5a25'))
  assert.deepEqual(requires('6d9cfc4f').sort(), ['0b4f2020', '269675a9', '781f133a'])
  assert.deepEqual(requires('09f2cdbd').sort(), ['0b4f2020', 'd0a9e407'])
  assert.deepEqual(requires('330808f6'), ['09f2cdbd'])
}
