import { useState, type CSSProperties } from 'react'
import { ChevronRight } from 'lucide-react'
import { useStore } from '@xyflow/react'
import type { LearningEntryProgress } from './types'
import { bundleOutsideConnections, type OutsideConnection, type OutsideConnections } from './outsideConnections'
import { NODE_HEIGHT } from './layoutLearningScope'
import { entryMark, plainMapTitle } from './presentation'
import { GoalMark } from '../GoalMark'
import { focusRegionLabel, type FocusRegion } from '../goalKindMarks'
import { MathText } from '../MathText'

type Side = 'needs' | 'neededBy'
type RailProps = {
  connections: OutsideConnections
  /** Board position of the selected goal; without it (phone width) the rails are two rows above the footer. */
  anchor: { x: number; y: number } | null
  learnerProgress?: Record<string, LearningEntryProgress>
  activeGoalId?: string | null
  /** The learning focus region of a goal, also of one the map does not show. */
  getFocusRegion?: (goalId: string) => FocusRegion | undefined
  language: 'de' | 'en'
  onJump: (goalId: string) => void
}

/** The selected goal's prerequisites from other units on its left and the goals of other units that need it on its right. */
export function OutsideConnectionRails({ connections, anchor, ...props }: RailProps) {
  // At the left and right edge of the board, level with the selected box, so that its neighbours on the board stay free.
  const [, y, zoom] = useStore(state => state.transform)
  const height = useStore(state => state.height)
  const top = anchor && height ? Math.max(8, Math.min((anchor.y + NODE_HEIGHT / 2) * zoom + y - 40, height - 120)) : null
  const style = (side: Side): CSSProperties | undefined => top === null ? undefined
    : { top, maxHeight: height - top - 8, [side === 'needs' ? 'left' : 'right']: 8 }
  return <div className={`lum-connections${anchor ? '' : ' lum-connections--rows'}`} data-testid="learning-map-connections">
    {(['needs', 'neededBy'] as const).map(side => connections[side].length > 0
      && <Rail key={side} side={side} connections={connections[side]} style={style(side)} {...props} />)}
  </div>
}

function Rail({ side, connections, style, language, ...props }: Omit<RailProps, 'connections' | 'anchor'>
  & { side: Side; connections: OutsideConnection[]; style?: CSSProperties }) {
  const label = (de: string, en: string) => language === 'en' ? en : de
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const groups = bundleOutsideConnections(connections)
  const heading = side === 'needs' ? label('Braucht aus anderen Einheiten', 'Needs from other units')
    : label('Wird gebraucht in anderen Einheiten', 'Needed in other units')
  const place = (connection: Pick<OutsideConnection, 'onMap' | 'unitPath'>) => !connection.onMap
    ? label('Nicht auf dieser Karte', 'Not on this map') : connection.unitPath.join(' › ') || label('Übersicht', 'Overview')
  const entry = (connection: OutsideConnection, showPlace: boolean) => {
    // The same mark as on the boxes and in the tree, at the rails' smaller size.
    const progress = props.learnerProgress?.[connection.goalId]
    const focus = props.getFocusRegion?.(connection.goalId)
    const mark = entryMark(connection.kind, language, progress, { active: props.activeGoalId === connection.goalId, focus })
    const description = focus && focusRegionLabel(focus, language)
    const backward = label('Rückgriff: Dieses Ziel kommt aus einer Einheit, die nach der Einheit des brauchenden Ziels kommt.',
      'Backward dependency: this goal comes from a unit that comes after the unit of the goal that needs it.')
    const content = <>
      <GoalMark mark={mark} size={14} className="lum-rail-state" description={connection.onMap ? undefined : description}
        title={mark.evidence === 'credited' && progress?.waiverLabel ? `${mark.label}. ${progress.waiverLabel}` : undefined} />
      <span className="lum-rail-copy"><strong><MathText text={connection.title} /></strong>
        {(showPlace || connection.backward) && <small>{showPlace && <span><MathText text={place(connection)} /></span>}
          {connection.backward && <span className="lum-rail-backward" title={backward}><i className="lum-legend-line lum-legend-line--backward" />{label('Rückgriff', 'Backward dependency')}</span>}</small>}
      </span>
    </>
    const title = `${plainMapTitle(connection.title)} · ${plainMapTitle(place(connection))}`
    return connection.onMap
      ? <button type="button" className="lum-rail-entry" data-goal-id={connection.goalId} data-focus-region={focus} title={title}
        aria-description={description} onClick={() => props.onJump(connection.goalId)}>{content}</button>
      : <div className="lum-rail-entry is-off-map" data-goal-id={connection.goalId} data-focus-region={focus} title={title}>{content}</div>
  }
  return <section className={`lum-rail lum-rail--${side}`} data-testid={`learning-map-rail-${side}`} aria-label={heading} style={style}>
    <h2>{heading}</h2>
    <ul>
      {groups ? groups.map(group => {
        const open = openGroup === group.key
        const count = group.connections.length
        return <li key={group.key}>
          <button type="button" className="lum-rail-group" aria-expanded={open} onClick={() => setOpenGroup(open ? null : group.key)}>
            <ChevronRight size={13} /><span><MathText text={place(group)} /> · {count} {count === 1
              ? label('Lernziel', 'learning goal') : label('Lernziele', 'learning goals')}</span>
          </button>
          {open && <ul>{group.connections.map(connection => <li key={connection.goalId}>{entry(connection, false)}</li>)}</ul>}
        </li>
      }) : connections.map(connection => <li key={connection.goalId}>{entry(connection, true)}</li>)}
    </ul>
  </section>
}
