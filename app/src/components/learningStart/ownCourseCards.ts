import { GraduationCap, Layers, School, type LucideIcon } from 'lucide-react'
import type { CourseWish } from '../../utils/courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../../utils/curriculumDisplay'
import { formatRootFilterLabel, type LabelLanguage } from '../../utils/filterLabels'
import type { LearningStartCopy } from '../../utils/learningStartCopy'
import { schoolLevels, startPageCourses, type CourseLook } from '../../utils/publicLearningMap'
import { LEVEL_SIGNS } from '../courseBox/courseSigns'
import { subjectSign } from '../courseBox/subjectSigns'

/** One box of the learner's own course. */
export interface OwnCourseCard {
  id: string
  name: string
  place: string
  level: string
  levelId: string
  levelSign: LucideIcon
  /** The colour of the subject, and its picture if it has one. */
  look?: string
  picture?: CourseLook
  sign: LucideIcon | string
}

/** What the learner has chosen, as boxes: each subject with its level, the Land and, where a Land has both, G8 or G9. As long as no subject is known, the Gymnasium itself. */
export function ownCourseCards(wish: CourseWish, { language, copy, title, subjectName }: {
  language: LabelLanguage
  copy: LearningStartCopy
  /** The name of a curriculum that has no box on the start page. */
  title: string
  subjectName: (id: string) => string
}): OwnCourseCard[] {
  if (wish.curriculumId !== CANONICAL_GYMNASIUM_ROOT_ID) {
    const course = startPageCourses(language).find(({ landscapeId, level }) => landscapeId === wish.curriculumId && level === 'university'), name = course?.name ?? title
    return name ? [{ id: wish.curriculumId, name, place: course?.place ?? '', level: course?.levelTitle ?? '', levelId: 'university', levelSign: GraduationCap,
      look: course?.look, picture: course?.look, sign: subjectSign(wish.curriculumId, name).sign }] : []
  }
  const place = [wish.jurisdiction && formatRootFilterLabel({ id: wish.jurisdiction }, language), wish.durationModel].filter(Boolean).join(' · ')
  if (!wish.subjects?.length) return [{ id: wish.curriculumId, name: copy.courses.school, place, level: '', levelId: 'school', levelSign: School, sign: School }]
  return wish.subjects.map(({ id, profile }) => {
    const name = subjectName(id), { look, sign } = subjectSign(id, name)
    const level = schoolLevels(language).find(({ stage, profile: wanted }) => stage === wish.stage && wanted === profile)
    // „Bis zum Abitur“ means every grade, as on the start page. The level of the course follows.
    const shown = level ? { title: level.title, id: level.id as string, sign: LEVEL_SIGNS[level.id] }
      : wish.stage === 'CrossStage' ? { title: [{ de: 'Bis zum Abitur', en: 'Up to the Abitur' }[language], profile?.replace('+', ' + ')].filter(Boolean).join(' · '), id: 'school', sign: School }
        : { title: profile === 'GK+LK' ? copy.subjectProfile.answers['GK+LK'].title : '', id: 'school', sign: Layers }
    return { id, name, place: place || copy.courses.school, level: shown.title, levelId: shown.id, levelSign: shown.sign, look, picture: startPageCourses(language).find(({ landscapeId }) => landscapeId === id)?.look, sign }
  })
}
