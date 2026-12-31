import { useId } from 'react'
import { ArrowRight, GraduationCap, School } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { LabelLanguage } from '../utils/filterLabels'
import { PUBLIC_LEARNING_MAP_PATH, startPageCourses } from '../utils/publicLearningMap'
import type { PublicLandingCopy } from '../utils/publicLandingCopy'
import { CourseBox } from './courseBox/CourseBox'
import { writeCourseFilter } from '../utils/courseFilter'
import './landingCourses.css'

/** What there is to learn, in the boxes of „Lernkarte erkunden“. A school subject opens the choice of its courses, a single course its map. */
export function LandingCourses({ copy, language }: { copy: PublicLandingCopy['courses']; language: LabelLanguage }) {
  const headingId = useId()
  return (
    <section data-testid="public-landing-panel-courses" aria-labelledby={headingId} className="landing-courses lum-palette">
      <h2 id={headingId}>{copy.title}</h2>
      <ul>
        {startPageCourses(language).map(({ path, name, place, look, level, levelTitle, subject }) => (
          <li key={name}>
            <Link to={path} className="lum-course" data-look={look} data-level={level}
              onClick={subject ? () => writeCourseFilter({ subject, level: null }) : undefined}>
              <CourseBox look={look} place={place} name={name} level={levelTitle} levelSign={level === 'school' ? School : GraduationCap} />
            </Link>
          </li>
        ))}
        <li>
          <Link to={PUBLIC_LEARNING_MAP_PATH} className="landing-courses-all" data-testid="public-landing-action-explorer"
            onClick={() => writeCourseFilter({ subject: null, level: null })}>
            <span>{copy.allAction}</span><ArrowRight size={17} aria-hidden="true" />
          </Link>
        </li>
      </ul>
    </section>
  )
}
