import { useState } from 'react'
import { ArrowDownRight, Layers } from 'lucide-react'
import type { publicMapStart } from '../../utils/publicLearningMap'
import { readCourseFilter, writeCourseFilter, type CourseFilter } from './mapViewSettings'

/** The start of „Lernkarte erkunden“: every finished course as the same box, to be filtered by subject and by level. */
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
  const group = (key: keyof CourseFilter, name: string, options: readonly { id: string; title: string }[]) =>
    <div className="lum-course-filter" role="group" aria-label={name} data-testid={`course-filter-${key}`}>
      <span aria-hidden="true">{name}</span>
      {[{ id: null, title: label('Alle', 'All') }, ...options].map(({ id, title }) =>
        // A choice that would leave no course is not offered.
        <button key={id ?? 'all'} type="button" aria-pressed={filter[key] === id} disabled={!matching({ ...filter, [key]: id }).length}
          onClick={() => choose({ [key]: id })}>{title}</button>)}
    </div>
  return <div className="lum-courses" data-testid="learning-map-courses">
    <p className="lum-question" data-testid="learning-map-root-note">{start.text}</p>
    <div className="lum-course-filters">
      {group('subject', label('Fach', 'Subject'), start.subjects)}
      {group('level', label('Niveau', 'Level'), start.levels)}
    </div>
    <ul className="lum-course-list">{shown.map((course, index) =>
      <li key={course.path} data-row-start={(!filter.level && course.subject !== shown[index - 1]?.subject) || undefined}>
        <a className="lum-node lum-course" href={course.path} onClick={event => {
          if (course.here && !event.ctrlKey && !event.metaKey && !event.shiftKey && onOpenHere()) event.preventDefault()
        }}>
          <Layers size={20} strokeWidth={1.7} className="lum-node-icon" aria-hidden="true" />
          <span className="lum-node-copy"><strong>
            {/* A long name breaks at its point, never inside the level. */}
            {course.title.split(' · ').map((part, at) => <span key={part}>{at > 0 && ' '}<span className="lum-course-part">{part}{at === 0 && part !== course.title && ' ·'}</span></span>)}</strong><span className="lum-node-meta">{course.place}</span></span>
          <ArrowDownRight size={17} strokeWidth={1.7} className="lum-course-open" aria-hidden="true" />
        </a>
      </li>)}</ul>
    <p className="lum-sr-only" role="status">{shown.length} {shown.length === 1 ? label('Kurs', 'course') : label('Kurse', 'courses')}</p>
    {start.paths.entries.length > 0 && <p className="lum-other-maps" data-testid="learning-map-example-paths">{start.paths.text}
      {start.paths.entries.map(({ title, path }) => <a key={path} href={path}>{title}</a>)}</p>}
  </div>
}
