import type { LearnerLearningPlanBlock } from '../learnerLearningPlanTypes'
import type { CoursePlanDate, TeacherCoursePlanBlock } from '../coursePlanTypes'
import type { LabelLanguage } from './filterLabels'
import { addCoursePlanDays, countCoursePlanWorkdaysInclusive, parseCoursePlanDate } from './localTeacherCoursePlan'

/** What a section of a course plan is for the teacher. A date that names learning goals is a learning focus. */
export const PLAN_KINDS = ['learning', 'focus', 'buffer', 'date'] as const
export type PlanKind = (typeof PLAN_KINDS)[number]

/** One line of the plan, of this device or of a learner. */
export interface PlanRow {
  id: string
  kind: PlanKind
  title: string
  start: CoursePlanDate
  end: CoursePlanDate
  isActive: boolean
  /** What stands below the title, beside the dates. */
  details: readonly string[]
  /** Worth knowing, such as a goal that an earlier section plans already. */
  note?: string
  /** What keeps the plan from working. */
  problem?: string
}

type Block = TeacherCoursePlanBlock | LearnerLearningPlanBlock

/** The topics and goals that a section names. */
export function planBlockGoalIds(block: Block): readonly string[] {
  if (block.kind === 'buffer') return []
  return block.goalIds ?? (block.goalId ? [block.goalId] : [])
}
export const planBlockKind = (block: Block): PlanKind => block.kind !== 'milestone' ? block.kind : planBlockGoalIds(block).length ? 'focus' : 'date'
export const planBlockDates = (block: Block) => block.kind === 'milestone' ? { start: block.date, end: block.date } : { start: block.startDate, end: block.endDate }
export const inPlanOrder = <T extends Block>(blocks: readonly T[]) => [...blocks]
  .sort((left, right) => planBlockDates(left).start.localeCompare(planBlockDates(right).start) || left.id.localeCompare(right.id))

const DAY = 86_400_000
const asDate = (value: CoursePlanDate) => {
  const parsed = parseCoursePlanDate(value)
  return parsed && new Date(parsed.epochDay * DAY)
}
const formatOf = (language: LabelLanguage, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(language === 'de' ? 'de-DE' : 'en-GB', { timeZone: 'UTC', ...options })

/** „11. Jan. – 10. Feb.“ The year is named only when it is another one than today's. */
export function formatPlanDates(start: CoursePlanDate, end: CoursePlanDate, asOf: CoursePlanDate, language: LabelLanguage): string {
  const from = asDate(start), to = asDate(end)
  if (!from || !to || to < from) return start === end ? start : `${start} – ${end}`
  const isOtherYear = [start, end].some(value => value.slice(0, 4) !== asOf.slice(0, 4))
  return formatOf(language, { day: 'numeric', month: 'short', ...(isOtherYear ? { year: 'numeric' } : {}) }).formatRange(from, to)
}

export interface PlanScale {
  /** Where a day begins on the axis, in percent. */
  at: (day: CoursePlanDate) => number
  /** How much of the axis the days take, in percent. */
  width: (start: CoursePlanDate, end: CoursePlanDate) => number
  ticks: readonly { at: number; label: string }[]
  today?: number
}

/** The axis of a plan: months, or weeks for a short plan, and never more than seven of them. */
export function planScale(rows: readonly Pick<PlanRow, 'start' | 'end'>[], asOf: CoursePlanDate, language: LabelLanguage): PlanScale | null {
  const dayOf = (value: CoursePlanDate) => parseCoursePlanDate(value)?.epochDay ?? NaN
  const days = rows.flatMap(({ start, end }) => [dayOf(start), dayOf(end)]), today = dayOf(asOf)
  if (!days.length || days.some(Number.isNaN)) return null
  let first = Math.min(...days), last = Math.max(...days)
  // Today belongs on the axis, unless the plan lies so far away that it would shrink to nothing.
  const reach = Math.max(31, last - first + 1), hasToday = today >= first - reach && today <= last + reach
  if (hasToday) { first = Math.min(first, today); last = Math.max(last, today) }
  first -= 1
  last += 1
  const length = last - first + 1, share = (day: number) => (day - first) / length * 100
  const starts: { day: number; label: string }[] = [], isShort = length < 70
  for (let day = first; day <= last; day += 1) {
    const date = new Date(day * DAY)
    if (isShort ? date.getUTCDay() !== 1 : date.getUTCDate() !== 1) continue
    const label = formatOf(language, isShort ? { day: 'numeric', month: 'numeric' } : { month: 'short' }).format(date)
    // The year stands where it begins.
    starts.push({ day, label: isShort || date.getUTCMonth() ? label : `${label} ${date.getUTCFullYear()}` })
  }
  const step = Math.ceil(starts.length / 7)
  return {
    at: day => share(dayOf(day)),
    width: (start, end) => (dayOf(end) - dayOf(start) + 1) / length * 100,
    ticks: starts.filter((_, index) => index % step === 0).map(({ day, label }) => ({ at: share(day), label })),
    ...(hasToday ? { today: share(today) + 50 / length } : {}),
  }
}

const isWeekend = (value: CoursePlanDate) => [0, 6].includes(asDate(value)?.getUTCDay() ?? 1)
const moved = (value: CoursePlanDate, days: number) => addCoursePlanDays(value, days) ?? value

/** From so many planned goals on, a plan tells how fast its course goes. */
const GOALS_FOR_A_PACE = 5

/**
 * The dates that a new section proposes. It follows the last section, and it is as long as the plan so far
 * has needed for as many goals, in whole weeks. Without such a pace it gets two weeks.
 */
export function proposePlanDates(blocks: readonly Block[], asOf: CoursePlanDate, goals?: { count: number; of: (blockId: string) => number }): { start: CoursePlanDate; end: CoursePlanDate } {
  const spans = blocks.filter(block => block.kind !== 'milestone' && block.active !== false)
  const last = spans.map(block => planBlockDates(block).end).sort().at(-1)
  let start = last && last >= asOf ? moved(last, 1) : asOf
  while (isWeekend(start)) start = moved(start, 1)
  let weeks = 2
  if (goals?.count) {
    const learned = spans.filter(({ kind, id }) => kind === 'learning' && goals.of(id) > 0)
    const workdays = learned.reduce((sum, block) => { const { start: from, end: to } = planBlockDates(block); return sum + (countCoursePlanWorkdaysInclusive(from, to) ?? 0) }, 0)
    const planned = learned.reduce((sum, { id }) => sum + goals.of(id), 0)
    if (planned >= GOALS_FOR_A_PACE && workdays) weeks = Math.min(12, goals.count, Math.max(1, Math.round(goals.count / planned * workdays / 5)))
  }
  let end = moved(start, weeks * 7 - 1)
  while (isWeekend(end)) end = moved(end, -1)
  return { start, end }
}
