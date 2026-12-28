// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import definitions from '../../../scripts/config/unit-courses.json'

export const unitCourses = definitions
export type UnitCourse = typeof definitions[number]

export function unitCourse(key = unitCourses[0].key): UnitCourse {
  const definition = unitCourses.find(course => course.key === key || course.landscapeId === key)
  assert(definition, 'Unknown unit course: ' + key)
  return definition
}

export function reportingCourses(root: string) {
  return unitCourses.filter(course => {
    const file = join(root, course.directory, course.catalog)
    if (!existsSync(file)) return false
    const catalog = JSON.parse(readFileSync(file, 'utf8'))
    if (!catalog.courseQualityProfile) return false
    assert.equal(catalog.landscapeId, course.landscapeId, 'Unexpected landscape in ' + file)
    return true
  })
}

export function courseBookConfig(course: UnitCourse, language: 'de' | 'en') {
  return 'app/scripts/config/goal-books/' + course.bookId + (language === 'de' ? '-de' : '') + '.json'
}
