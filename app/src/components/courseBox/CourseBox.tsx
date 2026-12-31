import type { LucideIcon } from 'lucide-react'
import type { CourseLook } from '../../utils/publicLearningMap'
import { CourseArt } from './CourseArt'
import { COURSE_SIGNS } from './courseSigns'
import './courseBox.css'

/** The inside of a course box (`.lum-course`), the same in the choice of courses and on the start page. The link around it belongs to the page. */
export function CourseBox({ look, place, name, level, levelSign: LevelSign }: {
  look: CourseLook
  place: string
  name: string
  level: string
  levelSign: LucideIcon
}) {
  const Sign = COURSE_SIGNS[look]
  return <>
    <CourseArt look={look} />
    <span className="lum-course-sign"><Sign size={30} strokeWidth={1.8} aria-hidden="true" /></span>
    <span className="lum-course-copy">
      <small>{place}</small>
      {/* A long compound breaks where its words meet. */}
      <strong>{name.replace(/\B(?:wissenschaften|gesetz)$/u, '\u00ad$&')}</strong>
      <span className="lum-course-level"><LevelSign size={16} strokeWidth={2} aria-hidden="true" />{level}</span>
    </span>
  </>
}
