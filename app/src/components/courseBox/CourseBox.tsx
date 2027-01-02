import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { CourseLook } from '../../utils/publicLearningMap'
import { CourseArt } from './CourseArt'
import { COURSE_SIGNS } from './courseSigns'
import { SubjectSign } from './SubjectSign'
import { breakableName } from './subjectSigns'
import './courseBox.css'

/** The inside of a course box (`.lum-course`), the same in the choice of courses, on the start page and on the curricula page. The link around it belongs to the page. */
export function CourseBox({ look, sign, place, name, level, levelSign: LevelSign, children }: {
  /** The subject with its picture. A subject without one brings its `sign`. */
  look?: CourseLook
  sign?: LucideIcon | string
  place: string
  name: string
  level: string
  levelSign: LucideIcon
  /** One more line below the level. */
  children?: ReactNode
}) {
  return <>
    {look && <CourseArt look={look} />}
    <span className="lum-course-sign"><SubjectSign sign={look ? COURSE_SIGNS[look] : sign ?? name.slice(0, 2)} size={30} /></span>
    <span className="lum-course-copy">
      {place && <small>{place}</small>}
      <strong>{breakableName(name)}</strong>
      {level && <span className="lum-course-level"><LevelSign size={16} strokeWidth={2} aria-hidden="true" />{level}</span>}
      {children}
    </span>
  </>
}
