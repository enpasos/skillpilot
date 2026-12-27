import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Route } from 'lucide-react'
import { countLeadingGoals, type GoalNeeds } from '../../utils/goalPath'
import { loadGoalPath } from '../../utils/goalPathSource'

type Props = { goalId: string; goals: GoalNeeds; language: 'de' | 'en'; onOpen: (goalId: string) => void
  /** True once the learner comes back from the path; the button then takes the focus and resets it. */
  focusRef: RefObject<boolean> }

/** The way from a goal chosen on the map to its whole path. A goal that builds on nothing shows no button. */
export function GoalPathChip({ goalId, goals, language, onOpen, focusRef }: Props) {
  // The map already knows the goals; the path itself is loaded only for someone who wants to see it.
  const leading = useMemo(() => countLeadingGoals(goals, goalId), [goals, goalId]), button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!focusRef.current || !button.current || button.current.closest('[inert]')) return
    focusRef.current = false
    button.current.focus({ preventScroll: true })
  })
  if (leading === 0) return null
  return <button ref={button} type="button" className="gp-chip" data-testid="learning-map-goal-path" onClick={() => onOpen(goalId)}
    onPointerEnter={() => { loadGoalPath(goalId, language).catch(() => {}) }}>
    <Route size={18} aria-hidden="true" />
    <span>{language === 'en' ? 'Whole path to here' : 'Ganzer Weg hierher'}</span>
    {leading !== null && <small>{leading} {language === 'en' ? leading === 1 ? 'goal' : 'goals' : leading === 1 ? 'Lernziel' : 'Lernziele'}</small>}
  </button>
}
