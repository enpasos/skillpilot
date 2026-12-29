// SPDX-License-Identifier: Apache-2.0
/**
 * Prints the building blocks of the courses built with units as the central M9 report computes them from the
 * current files: unit, closing task and goals, and the digests a recorded piece of evidence is bound to. Read-only;
 * the chat walkthrough of criterion 4 (scripts/claude_block_walkthrough.mjs) binds its record with it.
 * `--school` prints the complete blocks of the canonical school courses instead, and for each of the three courses of a
 * subject without a Land its view, its blocks in order, its complete papers and the digests its way in chat is bound to.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ExamData, SkillLandscape } from '../src/landscapeTypes'
import { fingerprintCurrentCurriculumDocument as digest } from './currentCurriculumCatalog'
import { generateBuildingBlockQualityStatus, reviewCourseBuildingBlocks } from './generateBuildingBlockQualityStatus'
import { unitCourse } from './lib/unitCourses'
import { courseView, evaluateSchoolCourses, readSchoolCourse, schoolCourses } from './generateSchoolBuildingBlockStatus'
import { wholeCourseLevels } from './lib/schoolCourseQuality'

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
const read = <T>(path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8')) as T
const readLandscape = (path: string) => read<SkillLandscape>(path)

function schoolBlocks() {
  const landscapes = new Map(schoolCourses.map(({ subject, catalog }) => [subject, readLandscape(`curricula/DE/Gymnasium/canonical/${catalog}`)]))
  return evaluateSchoolCourses().map((course, index) => {
    const { subject } = schoolCourses[index]
    const landscape = landscapes.get(subject)!
    // A block that still lacks a goal or its closing task cannot be walked.
    const buildingBlocks = course.buildingBlocks.filter(block => block.taskId && !block.missing.includes('goal') && !block.missing.includes('closingTask')).map(block => {
      const exam = landscapes.get(block.from ?? subject)!.goals.find(goal => goal.id === block.taskId)?.examData
      assert(exam, 'Missing exam for ' + block.unitId)
      return { unitId: block.unitId, title: block.title, titleEn: block.titleEn, partId: null, taskId: block.taskId, goalIds: block.goalIds,
        maxPoints: exam.scoring?.maxPoints, passingPoints: exam.scoring?.passingPoints, material: materialOf(exam),
        contentSha256: block.contentSha256, priorKnowledgeSha256: block.priorKnowledgeSha256 }
    })
    const { blocks, papers = [] } = readSchoolCourse(subject)
    const examTask = (id: string) => {
      const goal = landscape.goals.find(entry => entry.id === id)
      assert(goal?.examData, 'Missing exam for ' + id)
      return { taskId: id, title: goal.title, titleEn: (goal as { titleEn?: string }).titleEn ?? null, maxPoints: goal.examData.scoring?.maxPoints,
        passingPoints: goal.examData.scoring?.passingPoints, material: materialOf(goal.examData) }
    }
    const wholeCourses = course.wholeCourses.map(({ course: key, digests }) => ({ course: key, viewId: courseView(subject, key).viewId,
      unitIds: blocks.filter(block => wholeCourseLevels[key].includes(block.level)).map(block => block.id),
      papers: papers.filter(paper => paper.course === key).map(paper => ({ ...paper, parts: paper.parts.map(part => ({ choose: part.choose, tasks: part.taskIds.map(examTask) })) })),
      mapSha256: digests.map, walk: digests.walk }))
    return { landscapeId: course.landscapeId, courseSha256: digest(buildingBlocks.map(block => [block.unitId, block.contentSha256])), buildingBlocks, wholeCourses }
  })
}

const unitBlocks = (id?: string) => (id ? [reviewCourseBuildingBlocks(unitCourse(id))] : generateBuildingBlockQualityStatus().courses).map(course => {
  const { directory, catalog } = unitCourse(course.landscapeId)
  const landscape = readLandscape(`${directory}/${catalog}`)
  assert.equal(landscape.landscapeId, course.landscapeId)
  const buildingBlocks = course.buildingBlocks.map(block => {
    const exam = landscape.goals.find(goal => goal.id === block.taskId)?.examData
    return {
      unitId: block.unitId, title: block.title, titleEn: block.titleEn, partId: block.partId, taskId: block.taskId,
      goalIds: block.goalIds, maxPoints: block.maxPoints, passingPoints: block.passingPoints, material: exam ? materialOf(exam) : null,
      contentSha256: block.contentSha256, priorKnowledgeSha256: block.priorKnowledgeSha256,
    }
  })
  return { landscapeId: course.landscapeId, courseSha256: course.courseSha256, buildingBlocks }
})
const at = process.argv.indexOf('--course')
assert(at < 0 || process.argv[at + 1], '--course requires a key or landscape ID')
const courses = process.argv.includes('--school') ? schoolBlocks() : unitBlocks(at < 0 ? undefined : unitCourse(process.argv[at + 1]).landscapeId)
process.stdout.write(JSON.stringify({ courses }) + '\n')
