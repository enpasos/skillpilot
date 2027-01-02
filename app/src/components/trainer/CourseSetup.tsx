import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowRight, ChevronDown, KeyRound, Layers, LoaderCircle, Map as MapSign, School, Users } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useLandscapes, type LandscapeEntry } from '../../hooks/useLandscapes'
import { useLeaveWarning } from '../../hooks/useLeaveWarning'
import type { ClassSession } from '../../trainerTypes'
import type { CourseWish } from '../../utils/courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../../utils/curriculumDisplay'
import { curriculumParts } from '../../utils/curriculumParts'
import type { CurriculumQualityFilter } from '../../utils/curriculumQualityTrafficLight'
import type { CurriculumOfferingSource } from '../../utils/durationModel'
import { isExistingLearnerClassSession } from '../../utils/existingLearnerClass'
import { inParallel } from '../../utils/inParallel'
import { getLearningStartCopy } from '../../utils/learningStartCopy'
import { startPageCourses } from '../../utils/publicLearningMap'
import { subjectName } from '../../utils/subjectName'
import { changeableQuestions, courseScope, createLearnerId, levelOfCourse, offeredDurations, offeredLands, offeredLevels, openQuestion, settledWish, splitNames, withLevel, wishOfCourse,
  type CourseLevelId, type CourseQuestion } from '../../utils/trainerCourse'
import type { TrainerCopy } from '../../utils/trainerCopy'
import { LEVEL_SIGNS } from '../courseBox/courseSigns'
import { CurriculumDropdown } from '../CurriculumDropdown'
import { ChoiceQuestion, CourseGroups, LandQuestion, SubjectQuestion, type SubjectAnswer } from '../learningStart/CourseQuestions'
import { OwnCourseBox } from '../learningStart/OwnCourse'
import { Question } from '../learningStart/Question'
import { Stations } from '../learningStart/StartPath'
import { subjectCard, suggestedName, type CourseNames } from './courseCard'
import { LinkedLearner } from './LinkedLearner'
import { readSetupEntry, setupState, type SetupEntry, type SetupStep } from './setupEntry'

const LEVEL_LOOKS = { seki: LEVEL_SIGNS.seki, gk: LEVEL_SIGNS.gk, lk: LEVEL_SIGNS.lk, both: Layers, all: School, allgk: LEVEL_SIGNS.gk, alllk: LEVEL_SIGNS.lk } as const

const Waiting = ({ text }: { text: string }) => <p className="ls-opening" role="status"><LoaderCircle size={20} className="animate-spin" aria-hidden="true" />{text}</p>

export interface CourseSetupProps {
  /** The course that is changed. Without it a new one comes into being. */
  course?: ClassSession
  courses: readonly ClassSession[]
  /** The list of curricula, as far as it has been loaded. */
  entries: readonly LandscapeEntry[]
  source: CurriculumOfferingSource
  names: CourseNames
  copy: TrainerCopy
  linkingEnabled: boolean
  /** Saves the course and leaves the way. False when this browser could not save it. */
  onDone: (course: ClassSession, wish: CourseWish, depth: number) => boolean
}

export function CourseSetup({ course, courses, entries, source, names, copy, linkingEnabled, onDone }: CourseSetupProps) {
  const { language } = names, start = getLearningStartCopy(language)
  const location = useLocation(), navigate = useNavigate()
  const isLinked = isExistingLearnerClassSession(course)
  const entry: SetupEntry = readSetupEntry(location.state) ?? { step: isLinked ? 'linked' : course ? 'who' : 'course', depth: 0 }
  const { step, depth } = entry, wish = entry.wish ?? (course ? wishOfCourse(course) : undefined)
  const [quality, setQuality] = useState<CurriculumQualityFilter>('all')
  const [otherCurriculum, setOtherCurriculum] = useState('')
  const hasBoxes = startPageCourses(language).length > 0
  const [others, setOthers] = useState(!hasBoxes)
  const [typed, setTitle] = useState<string>(), [learners, setLearners] = useState('')
  const otherNames = courses.filter(({ id }) => id !== course?.id).map(({ name }) => name)
  // A name that is still the proposed one follows every answer, so „Physik LK“ does not stay the name of a basic course.
  const title = typed ?? (course && course.name !== suggestedName(wishOfCourse(course), names, otherNames) ? course.name : undefined)

  const show = (next: SetupStep, answers: CourseWish | undefined, replace = false, part = entry.part) =>
    navigate(`${location.pathname}${location.search}`, { replace, state: setupState({ ...entry, step: next, wish: answers, part, depth: replace ? depth : depth + 1 }) })
  const goOn = (answers: CourseWish, replace = false, part?: string) => {
    const settled = settledWish(answers, source)
    show(openQuestion(settled, source) ?? 'who', settled, replace, part)
  }
  // The second course of a teacher is mostly at the same school.
  const school = useMemo(() => courses.map(wishOfCourse).filter(({ curriculumId }) => curriculumId === CANONICAL_GYMNASIUM_ROOT_ID).at(-1), [courses])
  const teachSubject = (id: string) => goOn(course && wish ? { ...wish, subjects: wish.subjects?.map(({ profile }) => ({ id, profile })) }
    : { curriculumId: CANONICAL_GYMNASIUM_ROOT_ID, subjects: [{ id }], jurisdiction: school?.jurisdiction, durationModel: school?.durationModel })
  const teachCurriculum = (curriculumId: string) => {
    if (curriculumId === CANONICAL_GYMNASIUM_ROOT_ID && hasBoxes) show('more', undefined)
    else show('subject', { curriculumId })
  }
  const card = wish && (wish.subjects?.length || step === 'who') ? subjectCard(wish, names) : undefined, subjectId = wish?.subjects?.[0]?.id ?? ''

  const question = (): ReactNode => {
    switch (step) {
      case 'course': return <Question title={copy.setup.course}>
        {hasBoxes && <CourseGroups copy={{ ...start.courses, schoolText: copy.setup.school }} language={language} isChosen={id => id === subjectId || id === wish?.curriculumId}
          onSubject={teachSubject} onCourse={course ? undefined : id => goOn({ curriculumId: id })} onMoreSubjects={() => show('more', wish)} />}
        {!course && <>
          <details className="ls-more" open={others} onToggle={event => setOthers(event.currentTarget.open)}>
            <summary>{start.courses.otherCurricula}<ChevronDown size={16} aria-hidden="true" /></summary>
            {others && <div className="ls-card">
              <CurriculumDropdown selectId="trainer-course-curriculum" currentLandscapeId={otherCurriculum || undefined} onSelect={setOtherCurriculum}
                qualityFilter={quality} onQualityFilterChange={setQuality} showCompatibilityViews={false} showQualityFilter />
              <button type="button" className="ls-next" disabled={!otherCurriculum} onClick={() => teachCurriculum(otherCurriculum)}>{copy.setup.take}<ArrowRight size={18} aria-hidden="true" /></button>
            </div>}
          </details>
          {linkingEnabled && <button type="button" className="tr-linked ls-card" data-testid="trainer-linked-learner" onClick={() => show('linked', undefined)}>
            <KeyRound size={20} aria-hidden="true" /><span><strong>{copy.linked.offer}</strong>{copy.linked.offerText}</span><ArrowRight size={18} aria-hidden="true" />
          </button>}
        </>}
      </Question>
      case 'more': return <MoreSubjects {...{ entries, source, names, copy, quality, subjectId }} onQualityChange={setQuality} onSubject={teachSubject} />
      case 'subject': return <Parts key={wish?.curriculumId} {...{ wish: wish ?? { curriculumId: '' }, names, copy, quality }} onQualityChange={setQuality} onAnswer={goOn} />
      case 'land': return wish && <LandQuestion copy={copy.setup.land} language={language} offered={offeredLands(subjectId, source)} given={wish.jurisdiction} onAnswer={jurisdiction => goOn({ ...wish, jurisdiction })} />
      case 'level': return wish && <ChoiceQuestion title={copy.setup.level.title} given={levelOfCourse(wish)} onAnswer={level => goOn(withLevel(wish, level as CourseLevelId))}
        answers={offeredLevels(subjectId, wish.jurisdiction, source).map(id => ({ id, level: id.replace(/^all(?=.)/u, ''), sign: LEVEL_LOOKS[id], ...id === 'seki' || id === 'gk' || id === 'lk' ? start.level.answers[id] : copy.setup.level[id] }))} />
      case 'duration': return wish && <ChoiceQuestion title={start.durationModel.title} text={copy.setup.durationText} given={wish.durationModel} onAnswer={durationModel => goOn({ ...wish, durationModel })}
        answers={offeredDurations(wish, source).map(id => ({ id, sign: id, ...start.durationModel.answers[id as 'G8' | 'G9'] }))} />
      case 'who': return wish && <WhoLearns {...{ course, wish, names, copy, source, learners, depth, onDone }} title={title ?? suggestedName(wish, names, otherNames)} onTitle={setTitle} onLearners={setLearners}
        onChange={changed => show(changed === 'subject' ? 'course' : changed === 'part' ? 'subject' : changed, wish)} />
      case 'linked': return <LinkedLearner {...{ course, copy, language, onDone, depth }} />
    }
  }

  return <>
    {!course && step !== 'linked' && <Stations label={copy.path.label} at={step === 'who' ? 1 : 0} stations={[
      { id: 'course', name: card?.name || copy.path.course, sign: card?.sign || MapSign },
      { id: 'learners', name: copy.path.learners, sign: Users },
      { id: 'keys', name: copy.path.keys, sign: KeyRound },
    ]} />}
    {question()}
  </>
}

/** Every subject of the Gymnasium with a course somewhere, with the filter for its quality. */
function MoreSubjects({ entries, source, names, copy, quality, subjectId, onQualityChange, onSubject }: {
  entries: readonly LandscapeEntry[]
  source: CurriculumOfferingSource
  names: CourseNames
  copy: TrainerCopy
  quality: CurriculumQualityFilter
  subjectId: string
  onQualityChange: (filter: CurriculumQualityFilter) => void
  onSubject: (id: string) => void
}) {
  // The list of curricula names every subject with its quality. Behind a course that is open it has to be asked for.
  const listed = entries.find(({ meta }) => (meta.landscapeId || (meta as { curriculumId?: string }).curriculumId) === CANONICAL_GYMNASIUM_ROOT_ID && (meta as { subjectQuality?: unknown }).subjectQuality)
  const own = useLandscapes('', names.language, { enabled: !listed })
  const meta = (listed ?? own.landscapeEntries.find(entry => (entry.meta as { curriculumId?: string }).curriculumId === CANONICAL_GYMNASIUM_ROOT_ID))?.meta as
    { subjectQuality?: readonly { landscapeId: string; subject: string; qualityStatus?: SubjectAnswer['qualityStatus'] }[] } | undefined
  const subjects = (meta?.subjectQuality ?? []).map(({ landscapeId: id, subject, qualityStatus }) => ({ id, name: names.nameOf(id) || subject, qualityStatus }))
    .sort((one, other) => one.name.localeCompare(other.name, names.language))
  if (!meta) return own.landscapeError ? <p className="ls-error" role="alert">{copy.setup.subjectsFailed}</p> : <Waiting text={copy.setup.subjectsLoading} />
  const isOffered = ({ id }: { id: string }) => offeredLands(id, source).length > 0
  return <SubjectQuestion copy={{ title: copy.setup.more, text: '', unavailable: copy.setup.unavailable }} language={names.language} subjects={subjects.filter(isOffered)}
    unavailable={subjects.filter(subject => !isOffered(subject)).map(({ name }) => name)} given={[subjectId]} quality={quality} onQualityChange={onQualityChange} onAnswer={([id]) => onSubject(id)} />
}

/** The parts of another curriculum. One without parts is asked for nothing. */
function Parts({ wish, names, copy, quality, onQualityChange, onAnswer }: {
  wish: CourseWish
  names: CourseNames
  copy: TrainerCopy
  quality: CurriculumQualityFilter
  onQualityChange: (filter: CurriculumQualityFilter) => void
  onAnswer: (wish: CourseWish, replace?: boolean, part?: string) => void
}) {
  const { landscapeEntries: closure, landscapeError: error } = useLandscapes(wish.curriculumId, names.language, { enabled: !!wish.curriculumId })
  const isLoaded = closure.some(({ meta }) => meta.landscapeId === wish.curriculumId)
  const parts = useMemo(() => curriculumParts(wish.curriculumId, closure), [closure, wish.curriculumId])
  const isWhole = isLoaded && !parts.length, goOn = useRef(onAnswer)
  useEffect(() => { goOn.current = onAnswer })
  useEffect(() => { if (isWhole) goOn.current({ curriculumId: wish.curriculumId }, true) }, [isWhole, wish.curriculumId])
  if (error) return <p className="ls-error" role="alert">{copy.setup.subjectsFailed}</p>
  if (!parts.length) return <Waiting text={copy.setup.subjectsLoading} />
  const subjects = parts.map(({ meta }) => ({ id: meta.landscapeId, name: subjectName(meta, names.language) || meta.landscapeId }))
  return <SubjectQuestion copy={{ title: copy.setup.subject, text: names.nameOf(wish.curriculumId), unavailable: copy.setup.unavailable }} language={names.language}
    subjects={subjects} unavailable={[]} given={wish.subjects?.map(({ id }) => id) ?? []} quality={quality} onQualityChange={onQualityChange}
    onAnswer={([id]) => onAnswer({ curriculumId: wish.curriculumId, subjects: [{ id }] }, false, subjects.find(part => part.id === id)?.name)} />
}

/** The last screen: the course as it is, its name, and for a new one the learners. */
function WhoLearns({ course, wish, names, copy, source, title, learners, depth, onTitle, onLearners, onChange, onDone }: {
  course?: ClassSession
  wish: CourseWish
  names: CourseNames
  copy: TrainerCopy
  source: CurriculumOfferingSource
  title: string
  learners: string
  depth: number
  onTitle: (title: string) => void
  onLearners: (learners: string) => void
  onChange: (question: CourseQuestion | 'part') => void
  onDone: CourseSetupProps['onDone']
}) {
  const nameId = useId(), learnersId = useId()
  const card = subjectCard(wish, names), name = title.trim(), people = splitNames(learners)
  const [made, setMade] = useState<number>(), [failed, setFailed] = useState(false)
  // An ID that exists already is used when the teacher tries again after a failure.
  const ids = useRef<string[]>([]), visit = useRef<AbortController>(undefined)
  useEffect(() => () => visit.current?.abort(), [])
  // The names are nowhere else, not even in the history of this tab.
  useLeaveWarning(!course && people.length > 0)

  const finish = async (event: FormEvent) => {
    event.preventDefault()
    if (made !== undefined || !name) return
    setFailed(false)
    if (course) {
      // A new name alone settles nothing else. A course of an earlier version can lack an answer, and it still lacks it then.
      const scope = JSON.stringify(wish) === JSON.stringify(wishOfCourse(course)) ? { landscapeId: course.landscapeId } : courseScope(wish)
      onDone({ ...course, ...scope, name, currentGoalId: scope.landscapeId === course.landscapeId ? course.currentGoalId : undefined }, wish, depth)
      return
    }
    const { signal } = visit.current = new AbortController()
    setMade(ids.current.length)
    try {
      await inParallel(people.slice(ids.current.length), async () => {
        ids.current.push(await createLearnerId(signal))
        setMade(ids.current.length)
      })
      if (!signal.aborted) onDone({ id: crypto.randomUUID(), name, ...courseScope(wish), students: people.map((person, index) => ({ name: person, id: ids.current[index] })) }, wish, depth)
    } catch {
      if (!signal.aborted) setFailed(true)
    }
    if (!signal.aborted) setMade(undefined)
  }

  return <Question title={course ? copy.setup.edit : copy.setup.who} text={course ? course.students.length ? copy.setup.editText : '' : copy.setup.whoText}>
    <div className="tr-who">
      <div className="ls-courses">
        {card && <OwnCourseBox card={card} working={made !== undefined} />}
        {changeableQuestions(wish, source).length > 0 && <p className="ls-changes">
          {changeableQuestions(wish, source).map(question => <button key={question} type="button" disabled={made !== undefined} aria-label={`${copy.setup.changes.change}: ${copy.setup.changes[question]}`} onClick={() => onChange(question)}>{copy.setup.changes[question]}</button>)}
        </p>}
      </div>
      <form className="tr-form ls-card" onSubmit={event => void finish(event)}>
        <label htmlFor={nameId}>{copy.setup.name}</label>
        <input id={nameId} type="text" required maxLength={80} value={title} disabled={made !== undefined} onChange={event => onTitle(event.target.value)} />
        {!course && <>
          <label htmlFor={learnersId}>{copy.setup.names}</label>
          <textarea id={learnersId} rows={5} value={learners} disabled={made !== undefined} placeholder={copy.setup.namesExample} aria-describedby={`${learnersId}-hint`} onChange={event => onLearners(event.target.value)} />
          <p id={`${learnersId}-hint`} className="ls-note">{copy.setup.namesHint}</p>
        </>}
        {failed && <p className="ls-error" role="alert">{copy.setup.createFailed}</p>}
        <div className="tr-form-end">
          {!course && people.length > 0 && <span>{copy.learners(people.length)}</span>}
          <button type="submit" className="ls-next" disabled={!name} aria-disabled={made !== undefined || undefined}>
            {made === undefined || !people.length ? <>{course ? copy.setup.save : copy.setup.create}<ArrowRight size={18} aria-hidden="true" /></>
              : <><LoaderCircle size={18} className="animate-spin" aria-hidden="true" /><span role="status">{copy.setup.creating(made, people.length)}</span></>}
          </button>
        </div>
      </form>
    </div>
  </Question>
}
