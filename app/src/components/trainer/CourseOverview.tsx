import { useRef, type ChangeEvent } from 'react'
import { ArrowRight, FolderOpen, Plus } from 'lucide-react'
import type { ClassSession, StudentMapping } from '../../trainerTypes'
import type { TrainerCopy } from '../../utils/trainerCopy'
import { TRAINER_CLASS_FILE_EXTENSION } from '../../utils/trainerClassFile'
import { CourseBox } from '../courseBox/CourseBox'
import { courseCard, initials, type CourseNames } from './courseCard'
import '../landingCourses.css'

/** Who learns in a course, at a glance. */
export function PeopleRow({ students, copy }: { students: readonly StudentMapping[]; copy: TrainerCopy }) {
  const shown = students.slice(0, students.length > 6 ? 5 : 6)
  return <span className="tr-people">
    {shown.map(({ id, name }) => <i key={id} aria-hidden="true">{initials(name)}</i>)}
    {students.length > shown.length && <i aria-hidden="true">+{students.length - shown.length}</i>}
    <span>{copy.learners(students.length)}</span>
  </span>
}

/** All courses of the teacher. Before the first one it says what a course is good for. */
export function CourseOverview({ courses, names, copy, onOpen, onNew, onFile }: {
  courses: readonly ClassSession[]
  names: CourseNames
  copy: TrainerCopy
  onOpen: (course: ClassSession) => void
  onNew: () => void
  onFile: (event: ChangeEvent<HTMLInputElement>) => void
}) {
  const file = useRef<HTMLInputElement>(null)
  return <section className="tr-overview">
    <h1 className="tr-title">{copy.courses.title}</h1>
    {courses.length ? <ul className="tr-courses">
      {courses.map(course => {
        const card = courseCard(course, names)
        return <li key={course.id}>
          <button type="button" className="lum-course" data-look={card.look} data-level={card.levelId} aria-label={copy.courses.open(course.name)} onClick={() => onOpen(course)}>
            <CourseBox look={card.picture} sign={card.sign} place={card.place} name={card.name} level={card.level} levelSign={card.levelSign}><PeopleRow students={course.students} copy={copy} /></CourseBox>
          </button>
        </li>
      })}
      <li><button type="button" className="landing-courses-all tr-new" onClick={onNew}><Plus size={19} aria-hidden="true" /><span>{copy.courses.add}</span></button></li>
    </ul> : <div className="tr-first ls-card">
      <ol aria-label={copy.courses.waysLabel}>
        {copy.courses.ways.map(({ title, text }) => <li key={title}><strong>{title}</strong><span>{text}</span></li>)}
      </ol>
      <button type="button" className="ls-next" onClick={onNew}>{copy.courses.start}<ArrowRight size={18} aria-hidden="true" /></button>
    </div>}
    <div className="tr-foot">
      <button type="button" className="ls-pill" onClick={() => file.current?.click()}><FolderOpen size={16} aria-hidden="true" />{copy.courses.load}</button>
      <input ref={file} type="file" hidden accept={`${TRAINER_CLASS_FILE_EXTENSION},.json,application/json`} onChange={onFile} />
      <p className="ls-note">{copy.courses.local}</p>
    </div>
  </section>
}
