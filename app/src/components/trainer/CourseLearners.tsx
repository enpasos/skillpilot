import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, ChevronDown, KeyRound, LoaderCircle, Pencil, Plus, RotateCw, UserMinus } from 'lucide-react'
import type { ClassSession, StudentMapping } from '../../trainerTypes'
import { isExistingLearnerClassSession } from '../../utils/existingLearnerClass'
import { getLearningStartCopy } from '../../utils/learningStartCopy'
import { splitNames, wishOfCourse } from '../../utils/trainerCourse'
import type { TrainerCopy } from '../../utils/trainerCopy'
import { subjectSign } from '../courseBox/subjectSigns'
import { CopiedText } from '../learningStart/CopiedText'
import { initials, type CourseNames } from './courseCard'
import { progressKey, useLearnerProgress, type LearnerProgress } from './useLearnerProgress'
import type { LearnerSetup } from './useLearnerSetups'
import type { NewLearners, PeopleChange } from './useNewLearners'
import { useOpener } from './useOpener'

/** Another curriculum may have more than a hundred parts. The first ones are shown, the others on a click. */
const SUBJECTS_SHOWN = 12

/** The bar and the number behind it. What is unknown says so and never looks like nothing learned. */
function ProgressLine({ label, progress, setup, copy }: { label: string; progress?: LearnerProgress; setup?: LearnerSetup; copy: TrainerCopy['people'] }) {
  if (setup === 'running') return <span className="tr-progress" data-open><LoaderCircle size={15} className="animate-spin" aria-hidden="true" />{copy.settingUp}</span>
  if (setup === 'failed' || progress?.status !== 'ready') return <span className="tr-progress" data-open>{setup === 'failed' ? copy.missing.failed : progress ? copy.missing[progress.status as 'error'] : copy.loading}</span>
  const { completed, total } = progress, percent = total ? Math.round(100 * completed / total) : 0
  return <span className="tr-progress">
    <span className="tr-bar" role="progressbar" aria-label={copy.progressOf(label)} aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed} aria-valuetext={copy.count(completed, total)}><i style={{ width: `${percent}%` }} /></span>
    <span>{copy.count(completed, total)}</span>
  </span>
}

/** Who learns in the course and how far everybody is. A click on a person shows the ID and what can be done with it. */
export function CourseLearners({ course, names, copy, setups, form, onForm, onAdd, onSetUp, onKeys, onGoals, onPeople, onTake }: {
  course: ClassSession
  names: CourseNames
  copy: TrainerCopy
  setups: Readonly<Record<string, LearnerSetup>>
  /** The open form for new learners. */
  form?: NewLearners
  onForm: (form?: NewLearners) => void
  onAdd: () => void
  onSetUp: (ids: readonly string[]) => void
  onKeys: () => void
  onGoals: (learnerId: string, landscapeId: string) => void
  /** Changes the list of learners. False when this browser could not save it. */
  onPeople: (change: PeopleChange) => boolean
  onTake: (learner: StudentMapping) => void
}) {
  const words = copy.people, isLinked = isExistingLearnerClassSession(course), [linked] = course.students
  const wish = wishOfCourse(course), all = isLinked && wish.subjects?.length ? wish.subjects.map(({ id }) => id) : [course.landscapeId]
  const [showsAll, setShowsAll] = useState(false), subjects = showsAll ? all : all.slice(0, SUBJECTS_SHOWN)
  const isSettingUp = course.students.some(({ id }) => setups[id] === 'running')
  const { progress, loading, refresh } = useLearnerProgress(course.students.map(({ id }) => id), subjects, isLinked ? undefined : wish, isSettingUp)
  const progressOf = (learnerId: string, landscapeId = course.landscapeId) => {
    const known = progress[progressKey(learnerId, landscapeId)]
    // What the server has said before this ID was set up is no news any more.
    return (isSettingUp || loading) && setups[learnerId] && known?.status === 'open' ? undefined : known
  }
  const addButton = useOpener(!!form), list = useRef<HTMLUListElement>(null), before = useRef(course.students)
  // Who is taken out leaves the keyboard without a place. It goes on at the next learner.
  useEffect(() => {
    const at = before.current.findIndex(({ id }) => !course.students.some(other => other.id === id)), { length } = course.students
    before.current = course.students
    if (at >= 0) requestAnimationFrame(() => { if (document.activeElement === document.body) (list.current?.querySelectorAll('summary')[Math.min(at, length - 1)] ?? addButton.current)?.focus() })
  }, [addButton, course.students])
  const waiting = isLinked ? [] : course.students.filter(({ id }) => setups[id] === 'failed' || (setups[id] !== 'running' && progressOf(id)?.status === 'open')).map(({ id }) => id)

  return <section className="tr-learners" aria-label={copy.course.learners}>
    {!isLinked && <div className="tr-actions">
      <button ref={addButton} type="button" className="ls-pill" aria-expanded={!!form} disabled={form?.made !== undefined} onClick={() => onForm(form ? undefined : { text: '' })}><Plus size={16} aria-hidden="true" />{words.add}</button>
      {course.students.length > 0 && <button type="button" className="ls-pill" onClick={onKeys}><KeyRound size={16} aria-hidden="true" />{words.keys}</button>}
      {waiting.length > 0 && <button type="button" className="ls-pill" onClick={() => onSetUp(waiting)}>{words.setUp(waiting.length)}</button>}
    </div>}
    {form && <AddLearners {...{ form, copy, onAdd }} onText={text => onForm({ text })} onClose={() => onForm()} />}
    {!course.students.length ? !form && <div className="tr-nobody ls-card"><strong>{words.empty}</strong><p>{words.emptyText}</p></div>
      : isLinked ? <ul className="tr-people-list">
        {subjects.map(id => {
          const name = names.nameOf(id), { look } = subjectSign(id, name)
          return <li key={id} className="tr-person ls-card" data-look={look}>
            <button type="button" onClick={() => onGoals(linked.id, id)}>
              <strong>{name}</strong><ProgressLine label={`${linked.name}, ${name}`} progress={progressOf(linked.id, id)} copy={words} /><ArrowRight size={17} aria-hidden="true" />
            </button>
          </li>
        })}
      </ul> : <ul ref={list} className="tr-people-list">
        {course.students.map(learner => <Person key={learner.id} {...{ learner, names, copy }} setup={setups[learner.id]} progress={progressOf(learner.id)}
          onGoals={() => onGoals(learner.id, course.landscapeId)} onTake={() => onTake(learner)}
          onRename={name => onPeople(people => people.map(other => other.id === learner.id ? { ...other, name } : other))} />)}
      </ul>}
    {subjects.length < all.length && <p className="ls-links"><button type="button" onClick={() => setShowsAll(true)}>{words.moreSubjects(all.length - subjects.length)}</button></p>}
    {course.students.length > 0 && <div className="tr-scope">
      <p className="ls-note">{words.scope}</p>
      <p className="ls-links"><button type="button" aria-disabled={loading || undefined} onClick={() => { if (!loading) refresh() }}><RotateCw size={14} className={loading ? 'animate-spin' : undefined} aria-hidden="true" />{words.refresh}</button></p>
    </div>}
  </section>
}

function Person({ learner: { id, name }, names, copy, setup, progress, onGoals, onRename, onTake }: {
  learner: StudentMapping
  names: CourseNames
  copy: TrainerCopy
  setup?: LearnerSetup
  progress?: LearnerProgress
  onGoals: () => void
  onRename: (name: string) => boolean
  onTake: () => void
}) {
  const words = copy.people, [open, setOpen] = useState(false), [newName, setNewName] = useState<string>(), renameButton = useOpener(newName !== undefined)
  const rename = (event: FormEvent) => {
    event.preventDefault()
    if (newName?.trim() && onRename(newName.trim())) setNewName(undefined)
  }
  return <li className="tr-person ls-card" data-testid={`trainer-learner-${id}`}>
    <details open={open} onToggle={event => setOpen(event.currentTarget.open)}>
      <summary><i aria-hidden="true">{initials(name)}</i><strong>{name}</strong><ProgressLine label={name} progress={progress} setup={setup} copy={words} /><ChevronDown size={17} aria-hidden="true" /></summary>
      {open && <div className="tr-person-more">
        <div className="tr-id"><CopiedText text={id} copy={getLearningStartCopy(names.language).key} /></div>
        {newName === undefined ? <p className="ls-links">
          <button type="button" onClick={onGoals}>{words.showGoals}</button>
          <button ref={renameButton} type="button" onClick={() => setNewName(name)}><Pencil size={14} aria-hidden="true" />{words.rename}</button>
          <button type="button" onClick={onTake}><UserMinus size={14} aria-hidden="true" />{words.take}</button>
        </p> : <form className="tr-rename" onSubmit={rename}>
          <input type="text" aria-label={words.renameLabel} autoFocus maxLength={80} value={newName} onChange={event => setNewName(event.target.value)} />
          <button type="submit" className="ls-pill" disabled={!newName.trim()}>{words.renameSave}</button>
          <button type="button" className="ls-pill" onClick={() => setNewName(undefined)}>{words.cancel}</button>
        </form>}
      </div>}
    </details>
  </li>
}

/** New names for a course. Each gets an ID with the course of the others. */
function AddLearners({ form: { text, made, of = 0, left }, copy, onText, onAdd, onClose }: { form: NewLearners; copy: TrainerCopy; onText: (text: string) => void; onAdd: () => void; onClose: () => void }) {
  const field = useId(), words = copy.people, isBusy = made !== undefined, count = (left ?? splitNames(text)).length
  return <form className="tr-form ls-card" onSubmit={event => { event.preventDefault(); onAdd() }}>
    <label htmlFor={field}>{words.addNames}</label>
    <textarea id={field} rows={3} autoFocus value={text} disabled={isBusy} placeholder={copy.setup.namesExample} onChange={event => onText(event.target.value)} />
    {left && <p className="ls-error" role="alert">{copy.setup.createFailed}</p>}
    <div className="tr-form-end">
      {!isBusy && count > 0 && <span>{copy.learners(count)}</span>}
      <button type="button" className="ls-pill" disabled={isBusy} onClick={onClose}>{words.cancel}</button>
      <button type="submit" className="ls-next" disabled={!count} aria-disabled={isBusy || undefined}>
        {isBusy ? <><LoaderCircle size={18} className="animate-spin" aria-hidden="true" /><span role="status">{copy.setup.creating(made, of)}</span></> : words.addAction}
      </button>
    </div>
  </form>
}
