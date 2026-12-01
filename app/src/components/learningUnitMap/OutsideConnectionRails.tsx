import { useState, type CSSProperties } from 'react'
import { Check, ChevronRight, Send } from 'lucide-react'
import { useStore } from '@xyflow/react'
import type { LearningEntryProgress } from './types'
import { bundleOutsideConnections, type OutsideConnection, type OutsideConnections } from './outsideConnections'
import { NODE_HEIGHT } from './layoutLearningScope'
import { getKindLabels, openMarkIcon, plainMapTitle, statusMarkLabel } from './presentation'
import { MathText } from '../MathText'

type Side = 'needs' | 'neededBy'
type RailProps = {
  connections: OutsideConnections
  /** Board position of the selected goal; without it (phone width) the rails are two rows above the footer. */
  anchor: { x: number; y: number } | null
  learnerProgress?: Record<string, LearningEntryProgress>
  activeGoalId?: string | null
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
    // The same marks as on the boxes: green own evidence, gray indirect credit, active, otherwise what is to be done there.
    const progress = props.learnerProgress?.[connection.goalId]
    const state = progress?.explicit ? 'is-explicit' : progress?.implicit ? 'is-implicit'
      : props.activeGoalId === connection.goalId ? 'is-active' : progress ? 'is-open' : 'is-context'
    const Icon = state === 'is-explicit' || state === 'is-implicit' ? Check : state === 'is-active' ? Send : openMarkIcon(connection.kind)
    const kindLabel = connection.kind ? getKindLabels(language)[connection.kind] : ''
    const markState = ({ 'is-explicit': 'explicit', 'is-implicit': 'implicit', 'is-active': 'active', 'is-open': 'open', 'is-context': undefined } as const)[state]
    const stateLabel = markState ? statusMarkLabel(kindLabel || label('Lernziel', 'Learning goal'), markState, language,
      markState === 'implicit' ? progress?.waiverLabel : undefined) : kindLabel
    const backward = label('Rückgriff: Dieses Ziel kommt aus einer Einheit, die nach der Einheit des brauchenden Ziels kommt.',
      'Backward dependency: this goal comes from a unit that comes after the unit of the goal that needs it.')
    const content = <>
      <span className={`lum-rail-state ${state}`} role={stateLabel ? 'img' : undefined} aria-label={stateLabel || undefined}
        aria-hidden={stateLabel ? undefined : true} title={stateLabel || undefined}><Icon size={14} strokeWidth={state === 'is-explicit' || state === 'is-implicit' ? 3 : 2} /></span>
      <span className="lum-rail-copy"><strong><MathText text={connection.title} /></strong>
        {(showPlace || connection.backward) && <small>{showPlace && <span><MathText text={place(connection)} /></span>}
          {connection.backward && <span className="lum-rail-backward" title={backward}><i className="lum-legend-line lum-legend-line--backward" />{label('Rückgriff', 'Backward dependency')}</span>}</small>}
      </span>
    </>
    const title = `${plainMapTitle(connection.title)} · ${plainMapTitle(place(connection))}`
    return connection.onMap
      ? <button type="button" className="lum-rail-entry" data-goal-id={connection.goalId} title={title} onClick={() => props.onJump(connection.goalId)}>{content}</button>
      : <div className="lum-rail-entry is-off-map" data-goal-id={connection.goalId} title={title}>{content}</div>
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
