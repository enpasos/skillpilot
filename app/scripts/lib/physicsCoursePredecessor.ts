// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { LearningGoal, SkillLandscape } from '../../src/landscapeTypes'
import { projectOutLearningUnits } from '../learningUnitLayerProjection'
import { removeCourseGoals, type CourseGoalPin } from './courseGoalAdditions'
import { formerEnglishTexts, goalsBeforeEnglishImages } from './goalsBeforeEnglishImages'

/** The texts a goal image had in an earlier edition; one it did not have is given as null. */
export type ImageTextsByGoalId = Record<string, Record<string, string | null>>
type Additions = {
  currentCatalogSha256WithoutLearningUnits: string
  assessments: { goalId: string; releasedSha256: string }[]
  previousImageTextsByGoalId?: ImageTextsByGoalId
}
type CourseDelta = {
  currentCatalogSha256WithoutLearningUnits: string
  previousCatalogSha256WithoutLearningUnits: string
  /** What each goal required in the published Land courses, before its prerequisites were corrected. */
  revisedRequiresByGoalId?: Record<string, string[]>
  previousRequiresByGoalId: Record<string, string[]>
  bohrModelGoalId: string
  previousTextByGoalId: Record<string, Record<string, string>>
  courseGoals?: CourseGoalPin[]
}
const physicsRoot = 'bf980fff-b62b-4ea4-a20d-31681a7ad785'
const quantumTask = 'b585ff81-6332-5d11-ae63-ee6a9928c00d'
const decks = new Set(['69f0038a-6e2b-55b5-8ff0-d2ea8852e793', '266b6cf8-d49d-5197-862c-9998fcf179a5'])
// A goal image keeps its address and its German alternative text. Its other texts can be completed.
const imageTexts = new Set(['description', 'titleEn', 'descriptionEn', 'altTextEn'])
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value, null, 2) + '\n').digest('hex')

/** The same goal with the earlier texts of its image. Everything else stays as it is. */
export function withEarlierImageTexts<T extends Pick<LearningGoal, 'id' | 'resourceLinks'>>(goal: T, fields: Record<string, string | null>): T {
  const links = goal.resourceLinks ?? []
  const images = links.filter(link => link.type === 'goal-visualization')
  assert(images.length === 1 && Object.keys(fields).length, 'Earlier image texts: ' + goal.id)
  const image = { ...images[0] }
  for (const [key, text] of Object.entries(fields)) {
    assert(imageTexts.has(key) && Reflect.get(image, key) && Reflect.get(image, key) !== text, 'Earlier image texts: ' + goal.id)
    if (text === null) Reflect.deleteProperty(image, key)
    else Reflect.set(image, key, text)
  }
  return { ...goal, resourceLinks: links.map(link => link === images[0] ? image : link) }
}

// Every addition must be the same released task in both ordered tails.
// The earlier catalog hash also covers every field outside those tails.
export function physicsBeforeAssessments(live: SkillLandscape, additions: Additions, expected: string) {
  const prior = projectOutLearningUnits(live)
  assert.equal(digest(prior), additions.currentCatalogSha256WithoutLearningUnits, 'Unreviewed Physics course catalog')
  const ids = additions.assessments.map(row => row.goalId)
  assert(ids.length && ids.length === new Set(ids).size, 'Invalid Physics assessment IDs')
  const parent = prior.goals.find(g => g.id === physicsRoot)
  assert(parent?.type === 'cluster' && Array.isArray(parent.contains), 'Missing Physics root')
  const tasks = prior.goals.slice(-ids.length)
  assert.deepEqual(tasks.map(g => g.id), ids, 'Physics assessment order')
  assert.deepEqual(parent.contains.slice(-ids.length), ids, 'Physics root order')
  for (const [index, task] of tasks.entries()) {
    assert(task.type === 'atomic' && task.nodeKind === 'exam' && task.examData?.reviewStatus === 'released'
      && Array.isArray(task.contains) && !task.contains.length, 'Invalid Physics assessment: ' + task.id)
    assert.equal(digest(task), additions.assessments[index].releasedSha256, 'Changed Physics assessment: ' + task.id)
  }
  prior.goals.splice(-ids.length)
  parent.contains.splice(-ids.length)
  assert(!prior.goals.some(goal => ids.includes(goal.id)), 'Duplicate Physics assessment')
  for (const [id, fields] of Object.entries(additions.previousImageTextsByGoalId ?? {})) {
    const index = prior.goals.findIndex(goal => goal.id === id)
    assert(index >= 0, 'Earlier image texts: ' + id)
    prior.goals[index] = withEarlierImageTexts(prior.goals[index], fields)
  }
  assert.equal(digest(prior), expected, 'Physics assessments do not restore the previous catalog')
  return prior
}

/** Independently replay the published course and the earlier Path A catalog on a projected copy. */
export function physicsBeforeCourse(repoRoot: string, live: SkillLandscape) {
  const read = (file: string) => JSON.parse(readFileSync(resolve(repoRoot, file), 'utf8'))
  const additions: Additions = read('scripts/config/physics-course-assessment-replay-20261217.json')
  const delta: CourseDelta = read('app/scripts/config/physics-course-prerequisite-replay-20261217.json')
  const prior = physicsBeforeAssessments(goalsBeforeEnglishImages(live, formerEnglishTexts(repoRoot)), additions,
    delta.currentCatalogSha256WithoutLearningUnits)
  const goals = new Map(prior.goals.map(goal => [goal.id, goal]))
  for (const [id, requires] of Object.entries(delta.revisedRequiresByGoalId ?? {})) {
    const goal = goals.get(id)
    assert(goal?.type === 'atomic' && Array.isArray(requires) && new Set(requires).size === requires.length, id)
    assert.notDeepEqual(requires, goal.requires, id)
    goal.requires = requires
  }
  for (const [id, requires] of Object.entries(delta.previousRequiresByGoalId)) {
    const goal = goals.get(id)
    assert(goal?.type === 'atomic' && goal.nodeKind === (decks.has(id) ? 'memory' : undefined)
      && (goal.examData != null) === (id === quantumTask) && Array.isArray(requires), id)
    assert.notDeepEqual(requires, goal.requires, id)
    goal.requires = requires
  }
  const bohr = goals.get(delta.bohrModelGoalId)
  const jurisdictions = bohr?.applicability?.jurisdiction
  assert(bohr?.type === 'atomic' && Array.isArray(jurisdictions) && !jurisdictions.includes('DE-BY'))
  jurisdictions.push('DE-BY')
  jurisdictions.sort()
  for (const [id, fields] of Object.entries(delta.previousTextByGoalId)) {
    const goal = goals.get(id)
    assert(goal && Object.keys(fields).length, id)
    for (const [key, text] of Object.entries(fields)) {
      assert(['title', 'titleEn', 'description', 'descriptionEn'].includes(key), id)
      assert(typeof text === 'string' && Reflect.get(goal, key) !== text, id)
    }
    Object.assign(goal, fields)
  }
  if (delta.courseGoals) removeCourseGoals(prior, delta.courseGoals, (goal, pin) => digest(goal) !== pin.currentSha256)
  assert.equal(digest(prior), delta.previousCatalogSha256WithoutLearningUnits, 'Invalid Path A Physics catalog')
  return { prior, assessments: additions.assessments }
}
