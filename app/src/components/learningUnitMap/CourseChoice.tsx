import { useState, type CSSProperties } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { CourseLook, publicMapStart } from '../../utils/publicLearningMap'
import { CourseArt } from './CourseArt'
import { COURSE_SIGNS, LEVEL_SIGNS } from './courseSigns'
import { readCourseFilter, writeCourseFilter, type CourseFilter } from './mapViewSettings'

/**
 * The start of „Lernkarte erkunden“: every finished course as a box of the same form, to be filtered by subject and by level.
 * Colour, sign and picture tell the subject, a second sign the level. The filters carry the same signs and explain them.
 */
export function CourseChoice({ start, language, onOpenHere }: {
  start: ReturnType<typeof publicMapStart>
  language: 'de' | 'en'
  /** Opens the course that is loaded already. It returns false while the map is not ready, and the link leads there. */
  onOpenHere: () => boolean
}) {
  const label = (de: string, en: string) => language === 'en' ? en : de
  const matching = ({ subject, level }: CourseFilter) => start.courses.filter(course =>
    (!subject || course.subject === subject) && (!level || course.level === level))
  const [filter, setFilter] = useState<CourseFilter>(() => {
    const stored = readCourseFilter()
    return matching(stored).length ? stored : { subject: null, level: null }
  })
  const choose = (change: Partial<CourseFilter>) => {
    const next = { ...filter, ...change }
    writeCourseFilter(next)
    setFilter(next)
  }
  const shown = matching(filter)
  const group = (key: keyof CourseFilter, name: string, options: readonly { id: string; title: string; sign: LucideIcon; look?: CourseLook }[]) =>
    <div className="lum-course-filter" role="group" aria-label={name} data-testid={`course-filter-${key}`}>
      <span aria-hidden="true">{name}</span>
      <button type="button" aria-pressed={!filter[key]} onClick={() => choose({ [key]: null })}>{label('Alle', 'All')}</button>
      {options.map(({ id, title, sign: Sign, look }) =>
        // A choice that would leave no course is not offered.
        <button key={id} type="button" data-look={look} aria-pressed={filter[key] === id} disabled={!matching({ ...filter, [key]: id }).length}
          onClick={() => choose({ [key]: id })}><Sign size={17} strokeWidth={1.9} aria-hidden="true" />{title}</button>)}
    </div>
  return <div className="lum-courses" data-testid="learning-map-courses">
    <p className="lum-question" data-testid="learning-map-root-note">{start.text}</p>
    <div className="lum-course-filters">
      {group('subject', label('Fach', 'Subject'), start.subjects.map(subject => ({ ...subject, sign: COURSE_SIGNS[subject.look] })))}
      {group('level', label('Niveau', 'Level'), start.levels.map(level => ({ ...level, sign: LEVEL_SIGNS[level.id] })))}
    </div>
    <ul className="lum-course-list">{shown.map((course, index) => {
      const Sign = COURSE_SIGNS[course.look], LevelSign = LEVEL_SIGNS[course.level]
      return <li key={course.path} style={{ '--place': index } as CSSProperties} data-row-start={(!filter.level && course.subject !== shown[index - 1]?.subject) || undefined}>
        <a className="lum-course" href={course.path} data-course={course.title} data-look={course.look} data-level={course.level} onClick={event => {
          if (course.here && !event.ctrlKey && !event.metaKey && !event.shiftKey && onOpenHere()) event.preventDefault()
        }}>
          <CourseArt look={course.look} />
          <span className="lum-course-sign"><Sign size={30} strokeWidth={1.8} aria-hidden="true" /></span>
          <span className="lum-course-copy">
            <small>{course.place}</small>
            {/* A long compound breaks where its words meet. */}
            <strong>{course.name.replace(/\Bwissenschaften$/u, '\u00adwissenschaften')}</strong>
            <span className="lum-course-level"><LevelSign size={16} strokeWidth={2} aria-hidden="true" />{start.levels.find(({ id }) => id === course.level)?.title}</span>
          </span>
        </a>
      </li>
    })}</ul>
    <p className="lum-sr-only" role="status">{shown.length} {shown.length === 1 ? label('Kurs', 'course') : label('Kurse', 'courses')}</p>
    {start.paths.entries.length > 0 && <p className="lum-other-maps" data-testid="learning-map-example-paths">{start.paths.text}
      {start.paths.entries.map(({ title, path }) => <a key={path} href={path}>{title}</a>)}</p>}
  </div>
}
