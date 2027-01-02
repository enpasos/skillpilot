import { BookOpen, Images, Map as MapSign, type LucideIcon } from 'lucide-react'
import type { ClassSession } from '../../trainerTypes'
import { comicCoursePathForLandscape } from '../../utils/comicLinks'
import type { LabelLanguage } from '../../utils/filterLabels'
import { goalBookDefinitionForLanguage, goalBookRoute } from '../../utils/goalBookPublicationRegistry'
import { FINISHED_SCHOOL_COURSES, startPageCourses } from '../../utils/publicLearningMap'
import { levelOfCourse, wishOfCourse } from '../../utils/trainerCourse'
import type { TrainerCopy } from '../../utils/trainerCopy'

/** What a teacher can use in class, as far as it exists for the subject. A comic page is no page of this app. */
export function courseMaterials(course: ClassSession, language: LabelLanguage, copy: TrainerCopy['course']): readonly { id: string; name: string; sign: LucideIcon; path: string; isPage?: true }[] {
  const { landscapeId } = course, level = levelOfCourse(wishOfCourse(course))
  const comics = comicCoursePathForLandscape(landscapeId, language), book = goalBookDefinitionForLanguage(landscapeId, language)
  const ofSubject = FINISHED_SCHOOL_COURSES.filter(other => other.landscapeId === landscapeId), map = ofSubject.find(other => other.course === level) ?? ofSubject.at(-1)
  const mapPath = map ? `/explorer?l=${landscapeId}&course=${map.course}&map=1` : startPageCourses(language).find(other => other.landscapeId === landscapeId)?.path
  return [
    comics ? { id: 'comics', name: copy.comics, sign: Images, path: comics, isPage: true as const } : undefined,
    book ? { id: 'book', name: copy.book, sign: BookOpen, path: goalBookRoute(book.bookId) } : undefined,
    mapPath ? { id: 'map', name: copy.map, sign: MapSign, path: mapPath } : undefined,
  ].filter(material => !!material)
}
