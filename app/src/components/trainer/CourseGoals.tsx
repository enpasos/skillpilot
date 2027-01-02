import { useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, CalendarDays, CalendarPlus, Check, ChevronDown, CircleDot, LoaderCircle, Undo2 } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import type { UiGoal } from '../../goalTypes'
import type { ClassSession } from '../../trainerTypes'
import { backOriginState } from '../../utils/backNavigation'
import type { GoalCount } from '../../utils/goalCount'
import type { TrainerCopy } from '../../utils/trainerCopy'
import { CompetenceTree } from '../CompetenceTree'
import { GoalCard } from '../GoalCard'
import { InlineMathText } from '../InlineMathText'
import { EVERYONE } from './everyone'

const WIDE = '(min-width: 960px)'
/** A section may need many goals. The first ones are shown, the others on a click. */
const SHOWN = 6

/** How much of it is achieved, as a ring. Everything achieved is a check, and what is unknown stays dashed. */
function Ring({ count }: { count?: GoalCount }) {
  const share = count?.total ? count.completed / count.total : 0
  return <i className="tr-ring" aria-hidden="true" data-unknown={!count || undefined} data-full={share === 1 || undefined} style={{ ['--share' as string]: `${share * 100}%` }}>{share === 1 && <Check size={12} strokeWidth={3.4} />}</i>
}

function GoalList({ title, more, goals, countOf, onGoal }: { title: string; more: (count: number) => string; goals: readonly UiGoal[]; countOf: (goalId: string) => GoalCount | undefined; onGoal: (goalId: string) => void }) {
  if (!goals.length) return null
  const list = (shown: readonly UiGoal[]) => <ul>{shown.map(({ id, title: name }) => <li key={id}><button type="button" onClick={() => onGoal(id)}><Ring count={countOf(id)} /><InlineMathText text={name} /></button></li>)}</ul>
  return <section className="tr-goal-list">
    <h3>{title}</h3>
    {list(goals.slice(0, SHOWN))}
    {goals.length > SHOWN && <details className="ls-more"><summary>{more(goals.length - SHOWN)}<ChevronDown size={16} aria-hidden="true" /></summary>{list(goals.slice(SHOWN))}</details>}
  </section>
}

/** The first place below the root at which there is something to choose. What stands alone above it is opened, too. */
const firstChoice = (root: UiGoal | undefined, partsOf: (goalId: string) => readonly string[]) => {
  const opened: string[] = []
  for (let id = root?.id; id && !opened.includes(id); id = partsOf(id).length === 1 ? partsOf(id)[0] : undefined) opened.push(id)
  return opened
}
/** The sections that lead from the root to a goal. */
const wayTo = (goalId: string, rootId: string | undefined, partsOf: (goalId: string) => readonly string[]) => {
  const from = new Map<string, string>(), open = rootId ? [rootId] : []
  for (const id of open) {
    if (id === goalId) break
    for (const part of partsOf(id)) if (part !== rootId && !from.has(part)) { from.set(part, id); open.push(part) }
  }
  const way: string[] = []
  for (let id = from.get(goalId); id; id = from.get(id)) way.push(id)
  return way
}

/** The learning goals of a course: who is how far, the tree, and the goal with what comes before and after it. */
export function CourseGoals({ course, copy, rootGoals, allGoals, goal, neighbors, getMastery, countFor, reasonFor, focusOf, focusCounts, learnerId, missing, onRefresh, readOnly, isSaving, filter, childrenByParent, useRawTitles, onLearner, onGoal, onFocus, planned, onPlan, bookPath }: {
  course: ClassSession
  copy: TrainerCopy
  rootGoals: UiGoal[]
  allGoals: Map<string, UiGoal>
  goal: UiGoal | null
  neighbors: { before: readonly UiGoal[]; parts: readonly UiGoal[]; after: readonly UiGoal[] }
  getMastery: (goalId: string) => number
  /** What a learner has achieved at and below a goal. Nothing when the results are not known. */
  countFor: (learnerId: string, goalId: string) => GoalCount | undefined
  /** Why nothing is known about a learner. Nothing while the server is still asked. */
  reasonFor: (learnerId: string) => keyof TrainerCopy['people']['missing'] | undefined
  focusOf: (learnerId: string) => ReadonlySet<string> | undefined
  focusCounts?: Map<string, number>
  learnerId: string
  /** The learners whose results could not be read. */
  missing: readonly string[]
  onRefresh: () => void
  readOnly: boolean
  isSaving: boolean
  filter: string
  childrenByParent?: Map<string, string[]>
  useRawTitles: boolean
  onLearner: (learnerId: string) => void
  onGoal: (goalId: string) => void
  /** Makes it the one learning focus of the chosen learners. */
  onFocus: (goalId: string) => void
  /** Where the goal stands in the plan, or whether it can be planned. */
  planned?: { canPlan: boolean; dates?: string }
  onPlan: (goalId: string) => void
  /** The goal in the published book of its subject. */
  bookPath?: string
}) {
  const words = copy.goals, { students } = course, tree = useRef<HTMLDetailsElement>(null), card = useRef<HTMLDivElement>(null)
  const [isTreeOpen, setTreeOpen] = useState(() => window.matchMedia(WIDE).matches), location = useLocation()
  const chosen = students.filter(({ id }) => learnerId === EVERYONE || id === learnerId), goalId = goal?.id ?? '', [root] = rootGoals
  const countOf = (id: string): GoalCount | undefined => {
    const counts = chosen.flatMap(learner => countFor(learner.id, id) ?? [])
    return counts.length ? { completed: counts.reduce((sum, { completed }) => sum + completed, 0), total: counts.reduce((sum, { total }) => sum + total, 0) } : undefined
  }
  const known = chosen.filter(({ id }) => focusOf(id)), focused = known.filter(({ id }) => focusOf(id)?.has(goalId)), isFocus = focused.length > 0 && focused.length === known.length
  const missed = chosen.filter(({ id }) => missing.includes(id)), isKnown = !!root && chosen.some(({ id }) => countFor(id, root.contains[0] ?? root.id))
  const isPart = !!goal && goal.contains.length > 0, count = goal ? countOf(goal.id) : undefined
  const opened = useMemo(() => {
    const partsOf = (id: string) => childrenByParent?.get(id) ?? allGoals.get(id)?.contains.filter(part => allGoals.has(part)) ?? []
    return new Set([...firstChoice(root, partsOf), ...wayTo(goalId, root?.id, partsOf)])
  }, [allGoals, childrenByParent, goalId, root])
  // The row of the goal stays in sight when a click beside the tree leads to it. Its section may have to open first.
  useEffect(() => {
    if (!window.matchMedia(WIDE).matches) return
    let frame = 0, tries = 20
    const show = () => {
      const row = tree.current?.querySelector(`[data-goal-id="${CSS.escape(goalId)}"]`)
      if (row) row.scrollIntoView({ block: 'nearest' })
      else if (tries--) frame = requestAnimationFrame(show)
    }
    show()
    return () => cancelAnimationFrame(frame)
  }, [goalId])
  const choose = (id: string) => {
    onGoal(id)
    if (window.matchMedia(WIDE).matches) return
    setTreeOpen(false)
    requestAnimationFrame(() => card.current?.scrollIntoView({ block: 'start' }))
  }

  return <>
    {students.length > 1 && <div className="tr-whose" role="group" aria-label={words.whose}>
      <button type="button" aria-pressed={learnerId === EVERYONE} onClick={() => onLearner(EVERYONE)}>{words.everyone}</button>
      {students.map(({ id, name }) => {
        const own = goal ? countFor(id, goal.id) : undefined, reason = reasonFor(id), text = own ? copy.people.count(own.completed, own.total) : reason ? copy.people.missing[reason] : copy.people.loading
        return <button key={id} type="button" aria-pressed={id === learnerId} aria-label={`${name}: ${text}`} title={text} onClick={() => onLearner(id)}><Ring count={own} />{name}</button>
      })}
    </div>}
    {missed.length > 0 && <p className="tr-missing" role="status">{words.missing(missed.map(({ name }) => name))}<button type="button" onClick={onRefresh}>{copy.course.again}</button></p>}
    <div className="tr-goals-grid">
      <details ref={tree} className="tr-tree ls-card" data-testid="trainer-competence-tree-panel" data-unknown={!isKnown || undefined} open={isTreeOpen} onToggle={event => setTreeOpen(event.currentTarget.open)}>
        <summary>{words.tree}<ChevronDown size={17} aria-hidden="true" /></summary>
        <CompetenceTree key={`${course.id} ${course.landscapeId}`} rootGoals={rootGoals} allGoals={allGoals} getMastery={getMastery} plannedGoals={new Set(learnerId === EVERYONE ? [] : focusOf(learnerId))}
          aggregatedPlannedGoals={learnerId === EVERYONE ? focusCounts ?? NOBODY : undefined} forcedExpandedIds={opened} onTogglePlan={onFocus} readOnly={readOnly} onSelect={choose} selectedId={goalId} activeFilter={filter}
          structureMode="content" hideTechnicalStructureUi personalConfig={course.personalConfig} rootLandscapeId={course.rootLandscapeId} visibleChildrenByParentOverride={childrenByParent} useRawGoalTitles={useRawTitles} />
      </details>
      {goal && <div ref={card} className="tr-goal">
        <GoalList title={words.before} more={words.more} goals={neighbors.before} countOf={countOf} onGoal={onGoal} />
        <div className="tr-goal-card">
          {/* The root of a curriculum is described for those who maintain it. */}
          <GoalCard goal={goal === root ? { ...goal, description: '' } : goal} masteryValue={getMastery(goal.id)} showLearnerTools={false} hideTechnicalStructureUi useRawGoalTitles={useRawTitles} />
          <div className="tr-goal-state">
            {count && (chosen.length === 1 || !isPart) && <p><Ring count={count} /><span>{isPart ? copy.people.count(count.completed, count.total) : chosen.length > 1 ? words.achievedBy(count.completed, count.total)
              : count.completed ? words.achieved : words.open}</span></p>}
            {planned?.dates && <p><CalendarDays size={17} aria-hidden="true" /><span>{words.planned(planned.dates)}</span></p>}
            {!readOnly && isFocus && <p className="tr-focus"><CircleDot size={17} aria-hidden="true" /><span>{words.focused(known.length > 1 ? '' : known[0].name)}</span></p>}
          </div>
          <div className="tr-goal-do">
            {planned?.canPlan && <button type="button" className="ls-pill" onClick={() => onPlan(goal.id)}><CalendarPlus size={16} aria-hidden="true" />{words.plan}</button>}
            {/* One button sets the focus and takes it back, so it stays under the finger and under the keyboard. */}
            {!readOnly && root && known.length > 0 && !(isFocus && goal.id === root.id) && <button type="button" className="ls-pill" aria-disabled={isSaving || undefined} onClick={() => { if (!isSaving) onFocus(isFocus ? root.id : goal.id) }}>
              {isSaving ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : isFocus ? <Undo2 size={16} aria-hidden="true" /> : <CircleDot size={16} aria-hidden="true" />}{isSaving ? words.saving : isFocus ? words.unfocus : words.focus(known.length)}
            </button>}
            {bookPath && <Link className="ls-pill" to={bookPath} state={backOriginState('trainerCoursePlan', location)}><BookOpen size={16} aria-hidden="true" />{words.book}</Link>}
          </div>
        </div>
        <GoalList title={words.parts} more={words.more} goals={neighbors.parts} countOf={countOf} onGoal={onGoal} />
        <GoalList title={words.after} more={words.more} goals={neighbors.after} countOf={countOf} onGoal={onGoal} />
      </div>}
    </div>
  </>
}

const NOBODY = new Map<string, number>()
