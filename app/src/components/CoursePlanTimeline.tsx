import { Fragment, useEffect, useRef, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import type { CoursePlanCopy } from '../utils/coursePlanCopy'
import { formatPlanDates, planScale, type PlanRow } from '../utils/coursePlanRows'
import { plainMathText } from '../utils/plainMathText'
import { InlineMathText } from './InlineMathText'
import { PLAN_SIGNS } from './planSigns'

const percent = (value: number) => `${value.toFixed(3)}%`

/**
 * The sections of a plan in one list, each with its bar on the axis of time. A section opens in its place.
 * Without `onOpen` the list is only read, as for the plan that a learner already has.
 */
export function CoursePlanTimeline({ rows, asOf, copy, language, openId, savedId, onOpen, children }: {
  rows: readonly PlanRow[]
  asOf: string
  copy: CoursePlanCopy
  language: 'de' | 'en'
  openId?: string | null
  /** The section that was saved last. Its bar grows into its place. */
  savedId?: string | null
  onOpen?: (id: string) => void
  /** The form of the open section. */
  children?: ReactNode
}) {
  const open = useRef<HTMLLIElement>(null), scale = planScale(rows, asOf, language)
  // The whole section comes into view, not only its first line.
  useEffect(() => { if (openId) open.current?.scrollIntoView({ block: 'start' }) }, [openId])
  return <section className="tr-plan ls-card" data-testid={onOpen ? 'course-plan-timeline' : undefined} aria-label={copy.sections} style={scale?.today === undefined ? undefined : { ['--today' as string]: percent(scale.today) }} data-today={scale?.today !== undefined || undefined}>
    {scale && <div className="tr-plan-axis" aria-hidden="true">
      <div>
        {scale.ticks.map(({ at, label }) => <span key={at} style={{ left: percent(at) }}>{label}</span>)}
        {scale.today !== undefined && <b>{copy.today}</b>}
      </div>
    </div>}
    <ol>
      {rows.map(({ id, kind, title, start, end, isActive, details, note, problem }) => {
        const Sign = PLAN_SIGNS[kind], isOpen = id === openId, isDay = kind === 'focus' || kind === 'date', dates = formatPlanDates(start, end, asOf, language)
        const content = <>
          <i className="tr-plan-sign" data-kind={kind} aria-hidden="true"><Sign size={17} /></i>
          <span className="tr-plan-name">
            <strong><InlineMathText text={title} /></strong>
            <small>{[...(isActive ? [] : [copy.paused]), dates, ...details].map((fact, index) => <Fragment key={fact}>{index > 0 && ' · '}<span>{fact}</span></Fragment>)}</small>
            {note && <small data-note>{note}</small>}
            {problem && <small role="alert" data-problem><InlineMathText text={problem} /></small>}
          </span>
          {scale && <span className="tr-plan-track" aria-hidden="true"><i data-kind={kind} style={{ left: percent(scale.at(start)), width: isDay ? undefined : percent(scale.width(start, end)) }} /></span>}
        </>
        return <li key={id} ref={isOpen ? open : undefined} data-testid={onOpen ? 'course-plan-block' : 'course-plan-stored-block'} data-active={isActive} data-open={isOpen || undefined} data-saved={id === savedId || undefined}>
          {onOpen ? <button type="button" id={`course-plan-block-${id}`} className="tr-plan-row" data-testid="course-plan-timeline-block" data-start={start} data-end={end} data-active={isActive} aria-expanded={isOpen} aria-label={`${copy.openBlock}: ${plainMathText(title)} (${copy.kinds[kind].title}, ${dates}${isActive ? '' : `, ${copy.paused}`})`} onClick={() => onOpen(id)}>
            {content}<ChevronDown size={18} aria-hidden="true" />
          </button> : <div className="tr-plan-row">{content}</div>}
          {isOpen && children}
        </li>
      })}
    </ol>
  </section>
}
