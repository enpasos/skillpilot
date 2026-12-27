// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from 'node:fs'

type MathCourseTask = {
  goalId: string
  source: string
  /** Goals of other blocks of its folder whose answers the task brings together. It needs them and does not examine them. */
  alsoRequires?: string[]
  /** The edition that took its place in the course. The catalog keeps the earlier one in its archive. */
  replacedBy?: string
  /** Digest of the archived entry, which stays as it was when results were stored for it. */
  archivedSha256?: string
}

/** Closing tasks of the Mathematics course added block by block, in catalog order. New tasks need an entry only there. */
export const mathCourseTasks: MathCourseTask[] = JSON.parse(
  readFileSync(new URL('../../../scripts/config/mathematics-course-tasks.json', import.meta.url), 'utf8')).tasks
