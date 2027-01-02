import { useEffect, useRef, type ReactNode } from 'react'
import { LoaderCircle, Trash2 } from 'lucide-react'
import type { CoursePlanCopy } from '../utils/coursePlanCopy'
import { PLAN_KINDS, type PlanKind } from '../utils/coursePlanRows'
import { addCoursePlanDays, parseCoursePlanDate } from '../utils/localTeacherCoursePlan'
import { InlineMathText } from './InlineMathText'
import { PLAN_SIGNS } from './planSigns'

/** A section while it is being written. Topics, dates and name stay when another kind is chosen. */
export interface PlanBlockDraft {
  kind: PlanKind
  goalIds: string[]
  title: string
  startDate: string
  endDate: string
  active: boolean
}

/** One section of the plan: what it is, its topics, its days. */
export function CoursePlanBlockForm({ draft, isNew, copy, topics, size, pace, picker, isPicking, error, isSaving, isBlocked, isRemovalAsked, onChange, onKind, onPicking, onSave, onCancel, onRemove }: {
  draft: PlanBlockDraft
  isNew: boolean
  copy: CoursePlanCopy
  /** The titles of the chosen topics. */
  topics: readonly string[]
  /** How many goals they hold. */
  size?: string
  /** What the dates mean. */
  pace?: string
  picker: ReactNode
  isPicking: boolean
  error: string
  isSaving: boolean
  isBlocked: boolean
  isRemovalAsked: boolean
  onChange: (changed: Partial<PlanBlockDraft>) => void
  onKind: (kind: PlanKind) => void
  onPicking: (isPicking: boolean) => void
  onSave: () => void
  onCancel: () => void
  onRemove?: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null), { kind } = draft, hasTopics = kind === 'learning' || kind === 'focus', isDay = kind === 'focus' || kind === 'date'
  /** A section that begins on another day stays as long as it is, so moving it takes one date. While a day is typed, its length is remembered. */
  const length = useRef(0)
  const beginOn = (startDate: string) => {
    const [from, to] = [draft.startDate, draft.endDate].map(day => parseCoursePlanDate(day)?.epochDay ?? NaN)
    if (to >= from) length.current = to - from
    onChange({ startDate, endDate: isDay ? startDate : addCoursePlanDays(startDate, length.current) ?? draft.endDate })
  }
  useEffect(() => {
    const title = heading.current, top = title?.getBoundingClientRect().top ?? 0
    title?.focus({ preventScroll: true })
    // A topic further down the page prepares its section up here.
    if (top < 0 || top > window.innerHeight * .6) title?.parentElement?.scrollIntoView({ block: 'start' })
  }, [])
  return <form className="tr-plan-form" data-testid="course-plan-form" aria-labelledby="course-plan-form-title" noValidate onSubmit={event => { event.preventDefault(); onSave() }}>
    <h3 ref={heading} id="course-plan-form-title" tabIndex={-1} className={isNew ? undefined : 'sr-only'}>{isNew ? copy.formTitleNew : copy.formTitleEdit}</h3>
    <fieldset className="tr-plan-kinds">
      <legend className="sr-only">{copy.kindLabel}</legend>
      {PLAN_KINDS.map(name => {
        const Sign = PLAN_SIGNS[name]
        return <label key={name}>
          <input type="radio" name="course-plan-kind" value={name} checked={kind === name} onChange={() => onKind(name)} />
          <i className="tr-plan-sign" data-kind={name} aria-hidden="true"><Sign size={17} /></i>
          <span><strong>{copy.kinds[name].title}</strong><small>{copy.kinds[name].text}</small></span>
        </label>
      })}
    </fieldset>

    {hasTopics && <div className="tr-plan-topics" data-testid={kind === 'learning' ? 'course-plan-learning-topic' : 'course-plan-focus-goals'}>
      {!isPicking && topics.length > 0 && <p><strong>{topics.map((title, index) => <span key={index}><InlineMathText text={title} /></span>)}</strong>{size && <small>{size}</small>}</p>}
      {(!isPicking || topics.length > 0) && <button type="button" className="ls-pill" aria-expanded={isPicking} aria-controls="course-plan-topic-picker" onClick={() => onPicking(!isPicking)}>
        {isPicking ? copy.closeSelection : topics.length ? copy.change : copy.choose}
      </button>}
      {isPicking && <div id="course-plan-topic-picker">{picker}</div>}
    </div>}

    <div className="tr-plan-fields">
      <label>{copy.customTitle}{(kind !== 'date') && <small> ({copy.optional})</small>}
        <input value={draft.title} maxLength={500} placeholder={kind === 'buffer' ? copy.bufferPlaceholder : kind === 'date' ? copy.datePlaceholder : copy.customTitlePlaceholder} onChange={event => onChange({ title: event.target.value })} />
      </label>
      <label>{isDay ? copy.dueDate : copy.startDate}
        <input type="date" value={draft.startDate} onChange={event => beginOn(event.target.value)} />
      </label>
      {!isDay && <label>{copy.endDate}
        <input type="date" value={draft.endDate} onChange={event => onChange({ endDate: event.target.value })} />
      </label>}
    </div>
    {pace && <p className="tr-plan-pace" role="status">{pace}</p>}
    {kind === 'focus' && <p className="ls-note">{copy.focusHint}</p>}
    {!isNew && <label className="tr-plan-active"><input type="checkbox" role="switch" checked={draft.active} onChange={event => onChange({ active: event.target.checked })} /><i aria-hidden="true" />{copy.active}{!draft.active && <small>{copy.inactiveHint}</small>}</label>}
    {error && <p className="ls-error" role="alert">{error}</p>}
    <div className="tr-plan-end">
      {onRemove && <button type="button" className="ls-pill" data-removal={isRemovalAsked || undefined} onClick={onRemove}><Trash2 size={16} aria-hidden="true" />{isRemovalAsked ? copy.removeConfirm : copy.remove}</button>}
      <button type="button" className="ls-pill" onClick={onCancel}>{copy.cancel}</button>
      <button type="submit" className="ls-next" disabled={isSaving || isBlocked}>{isSaving && <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />}{copy.saveBlock}</button>
    </div>
  </form>
}
