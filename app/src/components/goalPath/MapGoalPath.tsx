import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft } from 'lucide-react'
import { plainMapTitle } from '../learningUnitMap/presentation'
import { useGoalPath } from '../../utils/goalPathSource'
import { GoalPathBoard, type GoalPathState } from './GoalPathBoard'
import { ShareGoalPath } from './ShareGoalPath'

type Props = {
  goalId: string
  language: 'de' | 'en'
  active: boolean
  /** The title row of the dialog, which holds the way back to the map. */
  barContainer?: HTMLElement | null
  note?: string
  getState?: (goalId: string) => GoalPathState | undefined
  canOpenGoal: (goalId: string) => boolean
  onOpenGoal?: (goalId: string) => void
  onShowPath: (goalId: string) => void
  onClose: () => void
}

/** The whole path to a goal, over the learning map it was opened from. */
export function MapGoalPath({ goalId, language, active, barContainer, note, getState, canOpenGoal, onOpenGoal, onShowPath, onClose }: Props) {
  const label = (de: string, en: string) => language === 'en' ? en : de
  const surface = useRef<HTMLDivElement>(null)
  const load = useGoalPath(goalId, language), path = load.status === 'ready' ? load.path : null
  useEffect(() => { surface.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => {
    if (!active) return
    // Escape leaves the path first; the next one closes the map.
    const keys = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()
      onClose()
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [active, onClose])
  const back = <button type="button" className="gp-back" data-testid="goal-path-back" onClick={onClose}>
    <ArrowLeft size={18} aria-hidden="true" />{label('Zurück zur Karte', 'Back to the map')}</button>
  return <div ref={surface} className="gp-over-map" tabIndex={-1} data-testid="goal-path-over-map">
    {barContainer ? createPortal(back, barContainer) : barContainer === undefined && back}
    {path ? <GoalPathBoard data={path} language={language} getState={getState} note={note} canOpenGoal={canOpenGoal} onOpenGoal={onOpenGoal} onShowPath={onShowPath}
      actions={<ShareGoalPath address={path.address} title={plainMapTitle(path.goals.find(goal => goal.id === path.goalId)!.title)} language={language} />} />
      : <div className="learner-map-status" role="status">{load.status === 'loading' ? label('Weg wird geladen…', 'Loading the path…')
        : label('Der Weg konnte nicht geladen werden.', 'The path could not be loaded.')}</div>}
  </div>
}
