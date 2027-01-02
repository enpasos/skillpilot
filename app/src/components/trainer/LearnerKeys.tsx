import { useEffect, useState } from 'react'
import { ArrowRight, Check, CircleAlert, KeyRound, LoaderCircle, Printer, RotateCw, Users } from 'lucide-react'
import type { ClassSession } from '../../trainerTypes'
import { getLearningStartCopy } from '../../utils/learningStartCopy'
import { getPublicLandingCopy } from '../../utils/publicLandingCopy'
import type { TrainerCopy } from '../../utils/trainerCopy'
import { SubjectSign } from '../courseBox/SubjectSign'
import { CopiedText } from '../learningStart/CopiedText'
import { CopyButton } from '../learningStart/CopyButton'
import { Stations } from '../learningStart/StartPath'
import { courseCard, type CourseNames } from './courseCard'
import type { LearnerSetup } from './useLearnerSetups'

/** How far the setup of the IDs is. Nothing is said about IDs that were set up before. */
function SetupState({ ids, setups, copy, onAgain }: { ids: readonly string[]; setups: Readonly<Record<string, LearnerSetup>>; copy: TrainerCopy['keys']; onAgain: (ids: readonly string[]) => void }) {
  const known = ids.filter(id => setups[id]), of = (setup: LearnerSetup) => known.filter(id => setups[id] === setup), running = of('running').length, failed = of('failed'), asked = of('asked').length, own = of('own').length
  if (!known.length) return null
  return <div className="tr-state" role="status" data-testid="trainer-keys-state">
    {running > 0 ? <p><LoaderCircle size={18} className="animate-spin" aria-hidden="true" />{copy.settingUp(known.length - running, known.length)}</p>
      : !failed.length && !asked && !own ? <p data-good><Check size={18} strokeWidth={2.6} aria-hidden="true" />{copy.ready(known.length)}</p> : null}
    {!running && asked > 0 && <p><KeyRound size={18} aria-hidden="true" />{copy.asked(asked)}</p>}
    {!running && own > 0 && <p><KeyRound size={18} aria-hidden="true" />{copy.own(own)}</p>}
    {!running && failed.length > 0 && <p data-bad><CircleAlert size={18} aria-hidden="true" />{copy.failed(failed.length)}
      <button type="button" className="ls-pill" onClick={() => onAgain(failed)}><RotateCw size={15} aria-hidden="true" />{copy.again}</button></p>}
  </div>
}

/** One card per learner, to hand out: what the ID is for, the ID itself, the three steps to begin and what a learner needs for them. */
export function LearnerKeys({ course, names, copy, setups, isNew, onSetUp, onCourse }: {
  course: ClassSession
  names: CourseNames
  copy: TrainerCopy
  setups: Readonly<Record<string, LearnerSetup>>
  isNew: boolean
  onSetUp: (ids: readonly string[]) => void
  onCourse: () => void
}) {
  const words = copy.keys, key = getLearningStartCopy(names.language).key, card = courseCard(course, names), needs = getPublicLandingCopy(names.language).learning.access.text
  /** What goes to the printer: one card, or without an ID all of them. */
  const [print, setPrint] = useState<{ id?: string }>()
  useEffect(() => { if (print) window.print() }, [print])
  useEffect(() => {
    const all = () => setPrint(undefined)
    window.addEventListener('afterprint', all)
    return () => window.removeEventListener('afterprint', all)
  }, [])
  return <>
    {isNew && <Stations label={copy.path.label} at={2} stations={[
      { id: 'course', name: course.name, sign: card.sign },
      { id: 'learners', name: copy.learners(course.students.length), sign: Users },
      { id: 'keys', name: copy.path.keys, sign: KeyRound },
    ]} />}
    <section className="tr-keys">
      <header>
        <div>
          <h1 className="tr-title">{words.title}</h1>
          <p>{words.text}</p>
        </div>
        <div className="tr-actions">
          <CopyButton text={course.students.map(({ name, id }) => `${name}\t${id}`).join('\n')} copy={{ copy: words.copyAll, copied: key.copied }} />
          <button type="button" className="ls-pill" onClick={() => setPrint({})}><Printer size={16} aria-hidden="true" />{words.print}</button>
          <button type="button" className="ls-next" onClick={onCourse}>{words.toCourse}<ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </header>
      <SetupState ids={course.students.map(({ id }) => id)} setups={setups} copy={words} onAgain={onSetUp} />
      <ul>
        {course.students.map(({ id, name }) => <li key={id} className="tr-key ls-card" data-setup={setups[id]} data-stays={(print?.id && print.id !== id) || undefined}>
          <p><span className="lum-course-sign"><SubjectSign sign={card.sign} size={20} /></span><span><strong>{name}</strong><small>{[course.name, card.place].filter(Boolean).join(' · ')}</small></span></p>
          <div><CopiedText text={id} copy={key} testId={`trainer-key-${id}`}>
            {course.students.length > 1 && <button type="button" className="ls-pill" aria-label={words.printOne(name)} title={words.printOne(name)} onClick={() => setPrint({ id })}><Printer size={16} aria-hidden="true" /></button>}
          </CopiedText></div>
          <ol>{words.steps.map(step => <li key={step}>{step}</li>)}</ol>
          <small>{needs}</small>
        </li>)}
      </ul>
    </section>
  </>
}
