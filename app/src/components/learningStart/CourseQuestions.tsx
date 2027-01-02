import { useEffect, useId, useState } from 'react'
import { ArrowRight, Check, ChevronDown, GraduationCap, Layers, School, type LucideIcon } from 'lucide-react'
import type { CourseWish } from '../../utils/courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../../utils/curriculumDisplay'
import { getCurriculumQualityCopy } from '../../utils/curriculumQualityPresentation'
import { matchesCurriculumQualityFilter, type CurriculumQualityFilter as Filter } from '../../utils/curriculumQualityTrafficLight'
import { formatRootFilterLabel, listNames, type LabelLanguage } from '../../utils/filterLabels'
import { KNOWN_JURISDICTIONS, type KnownJurisdiction } from '../../utils/jurisdictionMetadata'
import type { LearningStartCopy } from '../../utils/learningStartCopy'
import { startPageCourses } from '../../utils/publicLearningMap'
import { CourseBox } from '../courseBox/CourseBox'
import { LEVEL_SIGNS } from '../courseBox/courseSigns'
import { SubjectSign } from '../courseBox/SubjectSign'
import { breakableName, subjectSign } from '../courseBox/subjectSigns'
import { CurriculumQualityFilter } from '../CurriculumQualityFilter'
import { Question } from './Question'
import '../landingCourses.css'

/** A box that can be chosen shows it with a ring, a chosen one with a check. */
const Tick = ({ chosen }: { chosen: boolean }) => <i className="ls-tick" aria-hidden="true">{chosen && <Check size={15} strokeWidth={3.2} />}</i>

/** Goes on with what has been chosen. On a long screen it stays in sight. */
const Onward = ({ label, disabled, onClick }: { label: string; disabled: boolean; onClick: () => void }) => (
  <div className="ls-onward" data-ready={!disabled || undefined}><button type="button" className="ls-next" disabled={disabled} onClick={onClick}>{label}<ArrowRight size={18} aria-hidden="true" /></button></div>
)

const toggled = (ids: readonly string[], id: string) => ids.includes(id) ? ids.filter(other => other !== id) : [...ids, id]

/** A subject that has no box of its own here. */
export interface NamedSubject { id: string; name: string }

/** The courses in two groups: the subjects of the Gymnasium and the courses outside the school. A learner ticks them, a teacher goes on with the first click. */
export function CourseGroups({ copy, language, otherSubjects = [], ticks, isChosen, onSubject, onCourse, onMoreSubjects }: {
  copy: Pick<LearningStartCopy['courses'], 'school' | 'schoolText' | 'university' | 'universityText' | 'otherSubjects'>
  language: LabelLanguage
  otherSubjects?: readonly NamedSubject[]
  ticks?: boolean
  isChosen: (id: string) => boolean
  onSubject: (id: string) => void
  /** Without it only the subjects of the Gymnasium are offered. */
  onCourse?: (id: string) => void
  onMoreSubjects: () => void
}) {
  const headingId = useId(), boxes = startPageCourses(language).filter(({ level }) => onCourse || level === 'school')
  const box = (id: string, name: string, onClick: () => void, place = '') => {
    const { look, sign } = subjectSign(id, name), chosen = isChosen(id)
    return <li key={id}>
      <button type="button" className="lum-course" data-look={look} {...ticks ? { 'aria-pressed': chosen } : { 'aria-current': chosen || undefined }} onClick={onClick}>
        <CourseBox look={boxes.find(({ landscapeId }) => landscapeId === id)?.look} sign={sign} place={place} name={name} level="" levelSign={School} />{ticks && <Tick chosen={chosen} />}
      </button>
    </li>
  }
  const groups = {
    school: { title: copy.school, text: copy.schoolText, sign: School, boxes: <>
      {boxes.filter(({ level }) => level === 'school').map(({ landscapeId: id, name }) => box(id, name, () => onSubject(id)))}
      {otherSubjects.map(({ id, name }) => box(id, name, () => onSubject(id)))}
      <li><button type="button" className="landing-courses-all" onClick={onMoreSubjects}><span>{copy.otherSubjects}</span><ArrowRight size={17} aria-hidden="true" /></button></li>
    </> },
    university: { title: copy.university, text: copy.universityText, sign: GraduationCap, boxes:
      boxes.filter(({ level }) => level === 'university').map(({ landscapeId: id, name, place }) => box(id, name, () => onCourse?.(id), place)) },
  }
  return <div className="landing-courses ls-groups" data-first={boxes[0]?.level}>
    {/* The first box of the start page says which group comes first. */}
    {[...new Set(boxes.map(({ level }) => level))].map(level => {
      const { title, text: amount, sign: Sign, boxes: content } = groups[level]
      return <section key={level} data-level={level} aria-labelledby={`${headingId}-${level}`}>
        <h3 id={`${headingId}-${level}`}><Sign size={19} aria-hidden="true" />{title}<small>{amount}</small></h3>
        <ul>{content}</ul>
      </section>
    })}
  </div>
}

/**
 * The first question. A learner has one curriculum at a time: the Gymnasium with one or several subjects, or a course
 * outside the school. So both stand in groups of their own, and a choice in one of them ends the choice in the other.
 */
export function CoursesQuestion({ copy, text, note, next, language, given, school, otherSubjects, schoolIsFilled, onSubjects, onMoreSubjects, onCourse, children }: {
  copy: LearningStartCopy['courses']
  text: string
  note?: React.ReactNode
  next: string
  language: LabelLanguage
  /** What the learner has chosen before. */
  given?: CourseWish
  /** The subjects that the learner has at the Gymnasium. Whoever comes back to it from another curriculum finds them chosen. */
  school: readonly string[]
  otherSubjects: readonly NamedSubject[]
  /** The answers for the Gymnasium are just being stored. Another course waits for them, or they would stop in the middle. */
  schoolIsFilled: boolean
  onSubjects: (ids: readonly string[]) => void
  /** Every other subject depends on the Land and the stage. The chosen ones come along. */
  onMoreSubjects: (ids: readonly string[]) => void
  onCourse: (curriculumId: string) => void
  /** The choice of every other curriculum. It loads their list, so it waits until somebody opens it. */
  children: React.ReactNode
}) {
  const boxes = startPageCourses(language)
  /** Either subjects of the Gymnasium or a course. */
  const [{ subjects, course }, setChoice] = useState<{ subjects?: readonly string[]; course?: string }>(() => !given || given.curriculumId === CANONICAL_GYMNASIUM_ROOT_ID
    ? { subjects: given?.subjects?.map(({ id }) => id) ?? school } : { course: boxes.find(({ landscapeId }) => landscapeId === given.curriculumId)?.landscapeId })
  // When the own school becomes known only now, its subjects join what has been chosen meanwhile. What stood here before has been seen.
  const [joined, setJoined] = useState(() => [...school, ...given?.subjects?.map(({ id }) => id) ?? []]), late = school.filter(id => !joined.includes(id))
  if (late.length) {
    setJoined([...joined, ...late])
    if (subjects) setChoice({ subjects: [...new Set([...late, ...subjects])] })
  }
  // The edition without repository curricula has no boxes, so its choice stands open.
  const [others, setOthers] = useState(!boxes.length)
  // The outlines of the Länder belong to one of the next questions.
  useEffect(() => { void import('./landShapes').catch(() => undefined) }, [])

  return <Question title={copy.title} text={text}>
    {note}
    {boxes.length > 0 && <>
      <CourseGroups copy={copy} language={language} otherSubjects={otherSubjects} ticks isChosen={id => id === course || !!subjects?.includes(id)}
        onSubject={id => setChoice({ subjects: subjects ? toggled(subjects, id) : [...new Set([...school, id])] })}
        onCourse={id => setChoice({ course: id === course ? undefined : id })} onMoreSubjects={() => onMoreSubjects(subjects ?? school)} />
      <Onward label={next} disabled={course ? schoolIsFilled : !subjects?.length} onClick={() => course ? onCourse(course) : onSubjects(subjects ?? [])} />
    </>}
    <details className="ls-more" open={others} onToggle={event => setOthers(event.currentTarget.open)}>
      <summary>{copy.otherCurricula}<ChevronDown size={16} aria-hidden="true" /></summary>
      {others && children}
    </details>
  </Question>
}

export interface Answer { id: string; title: string; text: string; sign: LucideIcon | string; level?: string }

/** A question with a few answers, each one a box. */
export function ChoiceQuestion({ title, text, answers, given, onAnswer }: { title: string; text?: string; answers: readonly Answer[]; given?: string; onAnswer: (id: string) => void }) {
  return <Question title={title} text={text}>
    <ul className="ls-answers">
      {answers.map(({ id, title: name, text: meaning, sign, level }) => (
        <li key={id}>
          <button type="button" className="lum-course" data-level={level} aria-current={id === given || undefined} onClick={() => onAnswer(id)}>
            <span className="lum-course-sign"><SubjectSign sign={sign} size={30} /></span>
            <span className="lum-course-copy"><strong>{breakableName(name)}</strong><small>{meaning}</small></span>
          </button>
        </li>
      ))}
    </ul>
  </Question>
}

const COURSE_LEVELS: Readonly<Record<string, LucideIcon>> = { GK: LEVEL_SIGNS.gk, LK: LEVEL_SIGNS.lk, 'GK+LK': Layers }

/** Basic or advanced course, for several subjects on one screen: mathematics as an advanced and physics as a basic course go together. */
export function LevelsQuestion({ copy, next, subjects, onAnswer }: {
  copy: LearningStartCopy['levels']
  next: string
  subjects: readonly (NamedSubject & { levels: readonly string[]; given?: string })[]
  onAnswer: (levels: Readonly<Record<string, string>>) => void
}) {
  const [chosen, setChosen] = useState<Readonly<Record<string, string>>>(() => Object.fromEntries(subjects.flatMap(({ id, given }) => given ? [[id, given]] : [])))
  return <Question title={copy.title} text={copy.text}>
    <div className="ls-levels">
      {subjects.map(({ id, name, levels }) => {
        const { look, sign } = subjectSign(id, name)
        return <fieldset key={id} className="ls-card" data-look={look}>
          <legend className="sr-only">{name}</legend>
          <span className="lum-course-sign"><SubjectSign sign={sign} size={22} /></span>
          <strong aria-hidden="true">{breakableName(name)}</strong>
          <div>
            {levels.map(level => {
              const Sign = COURSE_LEVELS[level] ?? Layers
              return <label key={level} data-chosen={chosen[id] === level || undefined}>
                <input type="radio" className="sr-only" name={id} value={level} checked={chosen[id] === level} onChange={() => setChosen({ ...chosen, [id]: level })} />
                <Sign size={17} aria-hidden="true" />{copy.answers[level as keyof typeof copy.answers] ?? level}
              </label>
            })}
          </div>
        </fieldset>
      })}
    </div>
    <Onward label={next} disabled={subjects.some(({ id }) => !chosen[id])} onClick={() => onAnswer(chosen)} />
  </Question>
}

type Land = KnownJurisdiction | 'ALL'
type Shapes = (typeof import('./landShapes'))['LAND_SHAPES']

/** The Länder with their outlines. Without a learner all of them are offered, the backend then says which ones it has. */
export function LandQuestion({ copy, language, offered, given, onAnswer }: {
  copy: LearningStartCopy['jurisdiction']
  language: LabelLanguage
  offered: readonly string[]
  given?: string
  onAnswer: (id: string) => void
}) {
  const [shapes, setShapes] = useState<Shapes>()
  useEffect(() => {
    let shown = true
    void import('./landShapes').then(({ LAND_SHAPES }) => { if (shown) setShapes(LAND_SHAPES) }).catch(() => undefined)
    return () => { shown = false }
  }, [])
  const lands = (offered.length ? offered : [...KNOWN_JURISDICTIONS, 'ALL']).map(id => ({ id, name: formatRootFilterLabel({ id }, language) }))
    .sort((a, b) => Number(a.id === 'ALL') - Number(b.id === 'ALL') || a.name.localeCompare(b.name, language))
  return <Question title={copy.title} text={copy.text}>
    <ul className="ls-lands">
      {lands.map(({ id, name }) => (
        <li key={id} data-all={id === 'ALL' || undefined}>
          <button type="button" aria-current={id === given || undefined} onClick={() => onAnswer(id)}>
            <svg viewBox="0 0 40 40" aria-hidden="true">{shapes?.[id as Land] && <path d={shapes[id as Land]} />}</svg>
            <span>{name}{id === 'ALL' && <small>{copy.all}</small>}</span>
          </button>
        </li>
      ))}
    </ul>
  </Question>
}

export interface SubjectAnswer { id: string; name: string; qualityStatus?: Parameters<typeof matchesCurriculumQualityFilter>[0] }

/** Several subjects at once. Nothing is stored before the learner goes on, so a wrong click costs nothing. Without `next` it is one subject, and a click goes on with it. */
export function SubjectQuestion({ copy, next, language, subjects, unavailable, missing = [], given, quality, onQualityChange, onAnswer }: {
  copy: Pick<LearningStartCopy['subject'], 'title' | 'text' | 'unavailable'> & Partial<LearningStartCopy['subject']>
  next?: string
  language: LabelLanguage
  subjects: readonly SubjectAnswer[]
  /** The names of the subjects that do not exist for this Land and stage yet. */
  unavailable: readonly string[]
  /** The names of the wished subjects that are not offered here. */
  missing?: readonly string[]
  given: readonly string[]
  quality: Filter
  onQualityChange: (filter: Filter) => void
  onAnswer: (ids: string[]) => void
}) {
  const [chosen, setChosen] = useState(() => given.filter(id => subjects.some(subject => subject.id === id)))
  // As long as no subject carries a status, the filter has nothing to sort by.
  const rated = subjects.some(({ qualityStatus }) => qualityStatus)
  const shown = subjects.filter(({ id, qualityStatus }) => !rated || chosen.includes(id) || matchesCurriculumQualityFilter(qualityStatus ?? null, quality))
  return <Question title={copy.title} text={missing.length ? copy.missing?.(listNames(missing, language), given.length > missing.length) : copy.text}>
    <ul className="ls-subjects">
      {shown.map(({ id, name }) => {
        const { look, sign } = subjectSign(id, name), isChosen = chosen.includes(id)
        return <li key={id}>
          <button type="button" className="lum-course" data-look={look} {...next ? { 'aria-pressed': isChosen } : { 'aria-current': isChosen || undefined }}
            onClick={() => next ? setChosen(toggled(chosen, id)) : onAnswer([id])}>
            <span className="lum-course-sign"><SubjectSign sign={sign} size={22} /></span>
            <span className="lum-course-copy"><strong>{breakableName(name)}</strong></span>
            {next && <Tick chosen={isChosen} />}
          </button>
        </li>
      })}
    </ul>
    {next && <Onward label={next} disabled={!chosen.length} onClick={() => onAnswer(chosen)} />}
    {rated && <div className="ls-filter">
      <span>{getCurriculumQualityCopy(language).filterLabel}</span>
      <CurriculumQualityFilter value={quality} onChange={onQualityChange} language={language} />
    </div>}
    {unavailable.length > 0 && <p className="ls-note">{copy.unavailable} {unavailable.join(', ')}.</p>}
  </Question>
}
