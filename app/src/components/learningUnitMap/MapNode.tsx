import React from 'react'
import { ArrowDownRight, Check, Layers3, Send } from 'lucide-react'
import { Handle, Position, useUpdateNodeInternals, type Node, type NodeProps } from '@xyflow/react'
import type { LearningEntryProgress, LearningMapEntry } from './types'
import type { LayoutPort } from './layoutLearningScope'
import { getEntryKindLabel, openMarkIcon, plainMapTitle, statusMarkLabel } from './presentation'
import { MathText } from '../MathText'

const sides = { WEST: Position.Left, EAST: Position.Right, NORTH: Position.Top, SOUTH: Position.Bottom }

export type LearningMapGoalAction = { title: string; context?: string; label: string; open: () => void }
export type MapNodeData = {
  entry: LearningMapEntry
  childCount: number
  ports: LayoutPort[]
  active: boolean
  related: boolean
  muted: boolean
  progress?: LearningEntryProgress
  activeLearningGoal?: boolean
  unitEntry?: boolean
  language?: 'de' | 'en'
  goalAction?: LearningMapGoalAction
  onSelect: (id: string) => void
  onOpen: (id: string) => void
}
export type LearningFlowNode = Node<MapNodeData, 'learningUnit'>

/** Evidence markers and accessible progress for graphic map nodes. */
function entryPresentation(entry: LearningMapEntry, childCount: number, progress: LearningEntryProgress | undefined,
  activeLearningGoal: boolean | undefined, language: 'de' | 'en' | undefined) {
  const english = language === 'en'
  const kindLabel = getEntryKindLabel(entry, language ?? 'de')
  const expandable = childCount > 0
  const total = progress?.total ?? 0
  const explicit = Math.min(total, Math.max(0, progress?.explicit ?? 0))
  const implicit = Math.min(total - explicit, Math.max(0, progress?.implicit ?? 0))
  const withEvidence = explicit + implicit
  const open = total - withEvidence
  const counts = english
    ? `${explicit} directly demonstrated, ${implicit} credited through assessment, ${open} open.`
    : `${explicit} direkt nachgewiesen, ${implicit} fachlich angerechnet, ${open} offen.`
  const progressLabel = progress?.sectionTitle && implicit
    ? `${counts} ${english ? 'Scope' : 'Geltungsbereich'}: ${progress.sectionTitle}` : counts
  const Icon = expandable ? Layers3 : withEvidence ? Check : activeLearningGoal ? Send : openMarkIcon(entry.kind)
  const status = explicit ? 'is-explicit' : implicit ? 'is-implicit' : activeLearningGoal ? 'is-active' : progress ? 'is-open' : 'is-context'
  const marker = expandable ? undefined : explicit ? 'learning-map-direct-evidence' : implicit ? 'learning-map-credited-evidence'
    : undefined
  const statusLabel = explicit ? english ? 'Directly demonstrated' : 'Direkt nachgewiesen'
    : implicit ? (progress?.waiverLabel ?? (english ? 'Credited through assessment' : 'Fachlich angerechnet'))
    : activeLearningGoal ? english ? 'Active learning goal' : 'Aktives Lernziel' : progress ? english ? 'Still open' : 'Noch offen' : kindLabel
  // The mark names kind and state; the meta line names every kind but the ordinary goal, whose mark already says it.
  const lang = english ? 'en' : 'de'
  const markLabel = expandable ? kindLabel : explicit ? statusMarkLabel(kindLabel, 'explicit', lang)
    : implicit ? statusMarkLabel(kindLabel, 'implicit', lang, progress?.waiverLabel)
    : activeLearningGoal ? statusMarkLabel(kindLabel, 'active', lang) : progress ? statusMarkLabel(kindLabel, 'open', lang) : kindLabel
  const metaKind = entry.kind === 'goal' ? '' : kindLabel
  const meta = [progress ? metaKind : entry.eyebrow ?? metaKind, expandable ? (total ? `${withEvidence}/${total} ${english ? 'with evidence' : 'mit Nachweis'}`
    : `${childCount} ${english ? 'sections' : 'Bereiche'}`) : ''].filter(Boolean).join(' · ')
  const preparationLabel = english ? 'Preparation' : 'Vorbereitung'
  const preparationTitle = english ? 'Added from outside the plan because a goal here needs it.'
    : 'Kommt von außerhalb des Plans hinzu, weil ein Ziel hier es braucht.'
  return { english, expandable, total, explicit, implicit, progressLabel, Icon, status, marker, statusLabel, markLabel, meta, preparationLabel, preparationTitle }
}

export const MapNode = React.memo(function MapNode({ data }: NodeProps<LearningFlowNode>) {
  const { entry, childCount, ports, active, related, muted, progress, activeLearningGoal,
    goalAction, onSelect, onOpen } = data
  const updateNodeInternals = useUpdateNodeInternals()
  React.useLayoutEffect(() => {
    // A new ELK layout can change the handles while the card dimensions stay fixed.
    updateNodeInternals(entry.id)
  }, [entry.id, ports, updateNodeInternals])
  const { english, expandable, total, explicit, implicit, progressLabel, Icon, status, marker, statusLabel, markLabel, meta,
    preparationLabel, preparationTitle } = entryPresentation(entry, childCount, progress, activeLearningGoal, data.language)
  const source = entry.sourceSections?.map(section => section.title).join(' › ')
  const role = data.unitEntry ? (english ? 'Introduction' : 'Einstieg') : meta
  const detail = goalAction?.context ?? [role, source].filter(Boolean).join(' · ')
  return <article className={`lum-node lum-node--${entry.kind}${active ? ' is-focused' : ''}${related ? ' is-related' : ''}${muted ? ' is-muted' : ''}`}
    data-entry-id={entry.id} data-entry-kind={entry.kind} data-active-goal={activeLearningGoal || undefined}
    data-preparation={entry.preparation || undefined} data-unit-entry={data.unitEntry || undefined}>
    {ports.map(port => <Handle key={port.id} id={port.id}
      type={port.side === 'WEST' || port.side === 'NORTH' ? 'target' : 'source'}
      position={sides[port.side]} isConnectable={false} style={{ left: port.x, top: port.y }} />)}
    <button type="button" className="lum-node-main nodrag" title={plainMapTitle(goalAction?.title ?? entry.title)}
      onClick={event => { event.stopPropagation(); if (goalAction) goalAction.open(); else onSelect(entry.id) }}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault(); event.stopPropagation()
          if (goalAction) goalAction.open(); else onSelect(entry.id)
        }
      }} aria-pressed={goalAction ? undefined : active} aria-description={[data.unitEntry && role, goalAction?.context ?? source, expandable ? (progress ? progressLabel : undefined) : statusLabel].filter(Boolean).join('. ')} aria-label={goalAction ? plainMapTitle(goalAction.label) : `${plainMapTitle(entry.title)}, ${english ? 'Show details' : 'Details anzeigen'}${activeLearningGoal ? english ? ', active learning goal' : ', aktives Lernziel' : ''}${entry.preparation ? `, ${preparationLabel}` : ''}`}>
      <span className={`lum-node-icon${expandable ? '' : ` lum-node-state ${status}`}`} data-testid={marker} role="img" aria-label={markLabel}
        title={expandable ? undefined : markLabel}><Icon size={16} strokeWidth={!expandable && (explicit || implicit) ? 3 : 2} /></span>
      <span className="lum-node-copy"><strong><MathText text={goalAction?.title ?? entry.title} /></strong>
        <span className="lum-node-meta" title={detail}>{detail}</span>
      </span>
    </button>
    {entry.preparation && <span className="lum-node-tag" title={preparationTitle}>{preparationLabel}</span>}
    {expandable && total > 0 && <div className="lum-node-progress" role="img" aria-label={progressLabel} title={progressLabel}>
      <span className="is-explicit" style={{ width: `${(progress?.explicitRatio ?? explicit / total) * 100}%` }} />
      <span className="is-implicit" style={{ width: `${(progress?.implicitRatio ?? implicit / total) * 100}%` }} />
    </div>}
    {expandable && <button type="button" className="lum-node-open nodrag" onClick={event => {
      event.stopPropagation()
      if (!event.shiftKey) onOpen(entry.id)
    }} title={english ? 'Open section' : entry.kind === 'unit' ? 'Einheit öffnen' : 'Bereich öffnen'} aria-label={english ? `Zoom into ${plainMapTitle(entry.title)}` : `In ${plainMapTitle(entry.title)} hineinzoomen`}>
      <ArrowDownRight size={15} strokeWidth={1.7} />
    </button>}
  </article>
})
