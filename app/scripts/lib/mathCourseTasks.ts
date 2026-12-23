// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from 'node:fs'

/** Closing tasks of the Mathematics course added block by block, in catalog order. New tasks need an entry only there. */
export const mathCourseTasks: { goalId: string; source: string }[] = JSON.parse(
  readFileSync(new URL('../../../scripts/config/mathematics-course-tasks.json', import.meta.url), 'utf8')).tasks
