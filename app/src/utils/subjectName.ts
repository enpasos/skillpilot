import type { LandscapeEntry } from '../hooks/useLandscapes'
import { isRepositoryGymnasiumFramework } from './curriculumDisplay'
import type { LabelLanguage } from './filterLabels'
import { schoolSubjectTitle, startPageCourses } from './publicLearningMap'

/** The name of a subject or a course that everybody finds on the start page. */
export const knownSubjectName = (landscapeId: string, language: LabelLanguage): string | undefined =>
  schoolSubjectTitle(landscapeId, language) ?? startPageCourses(language).find(course => course.landscapeId === landscapeId)?.name

/** A title without the bracket at its end, which names the school or the university again. */
export const withoutPlace = (title: string) => title.replace(/\s*\([^()]*\)$/u, '').trim()

/**
 * What a subject of the Gymnasium or a part of another curriculum is called. Outside the Gymnasium the field `subject` often holds a
 * code or the same word for every part, such as "Englisch" for A1 to C2. There the title counts.
 */
export function subjectName({ landscapeId, frameworkId, subject = '', title = '' }: LandscapeEntry['meta'], language: LabelLanguage): string {
  const ownName = isRepositoryGymnasiumFramework(frameworkId) ? subject.trim() : ''
  return knownSubjectName(landscapeId, language) ?? (ownName || withoutPlace(title) || subject.trim())
}
