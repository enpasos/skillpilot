import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import type { ClassSession } from '../../trainerTypes'
import type { CourseWish } from '../../utils/courseWish'
import type { LabelLanguage } from '../../utils/filterLabels'
import { linkedCourse, readLinkedLearner } from '../../utils/linkedLearner'
import { wishOfCourse } from '../../utils/trainerCourse'
import type { TrainerCopy } from '../../utils/trainerCopy'
import { Question } from '../learningStart/Question'

/** A course for somebody who has a SkillPilot ID already. It reads the subjects of the ID and changes nothing about it. */
export function LinkedLearner({ course, copy, language, depth, onDone }: {
  course?: ClassSession
  copy: TrainerCopy
  language: LabelLanguage
  depth: number
  onDone: (course: ClassSession, wish: CourseWish, depth: number) => boolean
}) {
  const field = useId(), words = copy.linked
  const [id, setId] = useState(course?.students[0]?.id ?? ''), [alias, setAlias] = useState(course?.students[0]?.name ?? '')
  const [title, setTitle] = useState(course?.name), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const shownTitle = title ?? (alias.trim() ? words.courseOf(alias.trim()) : '')
  const visit = useRef<AbortController>(undefined)
  useEffect(() => () => visit.current?.abort(), [])

  const finish = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return
    const { signal } = visit.current = new AbortController()
    setBusy(true)
    setError('')
    try {
      const linked = linkedCourse(await readLinkedLearner(id, language, course, signal), { alias, title: shownTitle, known: course })
      if (!signal.aborted) onDone(linked, wishOfCourse(linked), depth)
    } catch (problem) {
      if (signal.aborted) return
      const reason = problem instanceof Error ? problem.message : ''
      setError(reason === 'learner-not-found' ? words.notFound : ['missing-personalized-subjects', 'missing-personal-curriculum'].includes(reason) ? words.empty
        : ['invalid-personal-curriculum', 'invalid-learner-profile'].includes(reason) ? words.unreadable : words.unreachable)
    }
    setBusy(false)
  }

  return <Question title={course ? words.edit : words.title} text={course ? words.editText : words.text}>
    <form className="tr-form ls-card" onSubmit={event => void finish(event)}>
      {!course && <>
        <label htmlFor={`${field}-id`}>{words.id}</label>
        <input id={`${field}-id`} type="text" required autoComplete="off" spellCheck={false} value={id} disabled={busy} aria-describedby={`${field}-warning`} onChange={event => { setId(event.target.value); setError('') }} />
        <p id={`${field}-warning`} className="ls-note">{words.warning}</p>
      </>}
      <label htmlFor={`${field}-alias`}>{words.alias}</label>
      <input id={`${field}-alias`} type="text" required maxLength={80} autoComplete="off" value={alias} placeholder={words.aliasExample} disabled={busy} onChange={event => setAlias(event.target.value)} />
      <label htmlFor={`${field}-title`}>{words.course}</label>
      <input id={`${field}-title`} type="text" required maxLength={80} value={shownTitle} disabled={busy} onChange={event => setTitle(event.target.value)} />
      <p className="ls-note">{words.hint}</p>
      {error && <p className="ls-error" role="alert">{error}</p>}
      <div className="tr-form-end">
        <button type="submit" className="ls-next" disabled={!id.trim() || !alias.trim() || !shownTitle.trim()} aria-disabled={busy || undefined}>
          {busy ? <><LoaderCircle size={18} className="animate-spin" aria-hidden="true" /><span role="status">{words.loading}</span></> : <>{course ? copy.setup.save : words.create}<ArrowRight size={18} aria-hidden="true" /></>}
        </button>
      </div>
    </form>
  </Question>
}
