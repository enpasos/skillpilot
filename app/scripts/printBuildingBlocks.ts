// SPDX-License-Identifier: Apache-2.0
/**
 * Prints the building blocks of the courses built with units as the central M9 report computes them from the
 * current files: unit, closing task and goals, and the digests a recorded piece of evidence is bound to. Read-only;
 * the chat walkthrough of criterion 4 (scripts/claude_block_walkthrough.mjs) binds its record with it.
 * `--school` prints the complete blocks of the canonical Mathematics and Physics courses instead.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ExamData, SkillLandscape } from '../src/landscapeTypes'
import { fingerprintCurrentCurriculumDocument as digest } from './currentCurriculumCatalog'
import { courses as sources, generateBuildingBlockQualityStatus } from './generateBuildingBlockQualityStatus'
import { evaluateSchoolCourses, schoolCourses } from './generateSchoolBuildingBlockStatus'

// The same three revisions as AssessmentMaterialRevision.of in the backend, including both languages.
// The Linear Algebra course scores in quarters, which are exact in both serializers.
function materialOf(exam: ExamData) {
  const { taskContent, solutionContent, taskContentEn, solutionContentEn, scoring } = exam
  const taskRevision = digest({ taskContent, solutionContent })
  const rubricRevision = digest(scoring)
  const fingerprint = digest({ taskRevision, rubricRevision,
    ...(taskContentEn != null && { taskContentEn }), ...(solutionContentEn != null && { solutionContentEn }) })
  return { taskRevision, rubricRevision, fingerprint }
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const readLandscape = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8')) as SkillLandscape

function schoolBlocks() {
  return evaluateSchoolCourses().map((course, index) => {
    const landscape = readLandscape(`curricula/DE/Gymnasium/canonical/${schoolCourses[index].catalog}`)
    // A block that still lacks a goal or its closing task cannot be walked.
    const buildingBlocks = course.buildingBlocks.filter(block => block.taskId && !block.missing.includes('goal') && !block.missing.includes('closingTask')).map(block => {
      const exam = landscape.goals.find(goal => goal.id === block.taskId)?.examData
      assert(exam, 'Missing exam for ' + block.unitId)
      return { unitId: block.unitId, title: block.title, titleEn: block.titleEn, partId: null, taskId: block.taskId, goalIds: block.goalIds,
        maxPoints: exam.scoring?.maxPoints, passingPoints: exam.scoring?.passingPoints, material: materialOf(exam),
        contentSha256: block.contentSha256, priorKnowledgeSha256: block.priorKnowledgeSha256 }
    })
    return { landscapeId: course.landscapeId, courseSha256: digest(buildingBlocks.map(block => [block.unitId, block.contentSha256])), buildingBlocks }
  })
}

const unitCourses = () => generateBuildingBlockQualityStatus().courses.map((course, index) => {
  const { directory, catalog } = sources[index]
  const landscape = readLandscape(`${directory}/${catalog}`)
  assert.equal(landscape.landscapeId, course.landscapeId)
  const buildingBlocks = course.buildingBlocks.map(block => {
    const exam = landscape.goals.find(goal => goal.id === block.taskId)?.examData
    assert(exam, 'Missing exam for ' + block.unitId)
    return {
      unitId: block.unitId, title: block.title, titleEn: block.titleEn, partId: block.partId, taskId: block.taskId,
      goalIds: block.goalIds, maxPoints: block.maxPoints, passingPoints: block.passingPoints, material: materialOf(exam),
      contentSha256: block.contentSha256, priorKnowledgeSha256: block.priorKnowledgeSha256,
    }
  })
  return { landscapeId: course.landscapeId, courseSha256: course.courseSha256, buildingBlocks }
})
const courses = process.argv.includes('--school') ? schoolBlocks() : unitCourses()
process.stdout.write(JSON.stringify({ courses }) + '\n')
