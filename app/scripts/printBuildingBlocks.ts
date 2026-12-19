// SPDX-License-Identifier: Apache-2.0
/**
 * Prints the building blocks of the courses built with units as the central M9 report computes them from the
 * current files: unit, closing task and goals, and the digests a recorded piece of evidence is bound to. Read-only;
 * the chat walkthrough of criterion 4 (scripts/claude_block_walkthrough.mjs) binds its record with it.
 */
import { generateBuildingBlockQualityStatus } from './generateBuildingBlockQualityStatus'

const courses = generateBuildingBlockQualityStatus().courses.map(course => ({
  landscapeId: course.landscapeId,
  courseSha256: course.courseSha256,
  buildingBlocks: course.buildingBlocks.map(block => ({
    unitId: block.unitId, title: block.title, titleEn: block.titleEn, partId: block.partId, taskId: block.taskId,
    goalIds: block.goalIds, maxPoints: block.maxPoints, passingPoints: block.passingPoints,
    contentSha256: block.contentSha256, priorKnowledgeSha256: block.priorKnowledgeSha256,
  })),
}))
process.stdout.write(JSON.stringify({ courses }) + '\n')
