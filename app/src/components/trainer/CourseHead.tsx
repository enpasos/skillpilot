import { CalendarDays, ListChecks, Users } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import type { ClassSession } from '../../trainerTypes'
import { backOriginState } from '../../utils/backNavigation'
import type { CourseView } from '../../utils/trainerAddress'
import type { TrainerCopy } from '../../utils/trainerCopy'
import { SubjectSign } from '../courseBox/SubjectSign'
import { courseCard, type CourseNames } from './courseCard'
import { courseMaterials } from './courseMaterials'

const TABS = [{ id: 'learners', sign: Users, testId: 'trainer-learners-tab' }, { id: 'plan', sign: CalendarDays, testId: 'trainer-plan-tab' }, { id: 'goals', sign: ListChecks, testId: 'trainer-goals-tab' }] as const

/** The course itself, its three pages and the material for the subject. */
export function CourseHead({ course, names, copy, view, onView, onEdit, onSave, onRemove }: {
  course: ClassSession
  names: CourseNames
  copy: TrainerCopy
  view: CourseView
  onView: (view: (typeof TABS)[number]['id']) => void
  onEdit: () => void
  onSave: () => void
  onRemove: () => void
}) {
  const words = copy.course, card = courseCard(course, names), materials = courseMaterials(course, names.language, words), location = useLocation()
  return <>
    <header className="tr-head">
      <span className="lum-course-sign"><SubjectSign sign={card.sign} size={28} /></span>
      <div>
        <h1 className="tr-title">{course.name}</h1>
        <p>{[card.place, card.level].filter(Boolean).join(' · ')}</p>
        <p className="ls-links">
          <button type="button" onClick={onEdit}>{words.change}</button>
          <button type="button" onClick={onSave}>{words.save}</button>
          <button type="button" onClick={onRemove}>{words.remove}</button>
        </p>
      </div>
      {materials.length > 0 && <nav className="tr-materials" aria-label={words.materials}>
        {materials.map(({ id, name, sign: Sign, path, isPage }) => isPage ? <a key={id} className="ls-pill" href={path}><Sign size={16} aria-hidden="true" />{name}</a>
          : <Link key={id} className="ls-pill" to={path} state={backOriginState('trainerCoursePlan', location)}><Sign size={16} aria-hidden="true" />{name}</Link>)}
      </nav>}
    </header>
    <nav className="tr-tabs" aria-label={words.tabs}>
      {TABS.map(({ id, sign: Sign, testId }) => <button key={id} type="button" data-testid={testId} aria-current={view === id ? 'page' : undefined} onClick={() => onView(id)}>
        <Sign size={17} aria-hidden="true" />{words[id]}
      </button>)}
    </nav>
  </>
}
