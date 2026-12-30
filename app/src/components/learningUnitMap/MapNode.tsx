import React from 'react'
import { ArrowDownRight, BookOpen } from 'lucide-react'
import { Handle, Position, useUpdateNodeInternals, type Node, type NodeProps } from '@xyflow/react'
import type { LearningEntryProgress, LearningMapEntry } from './types'
import type { LayoutPort } from './layoutLearningScope'
import type { BoxContent } from './boxContents'
import type { CourseLook } from '../../utils/publicLearningMap'
import { CourseArt } from '../courseBox/CourseArt'
import { entryMark, getEntryKindLabel, plainMapTitle } from './presentation'
import { GoalMark } from '../GoalMark'
import { focusRegionLabel, type FocusRegion } from '../goalKindMarks'
import { MathText } from '../MathText'

const sides = { WEST: Position.Left, EAST: Position.Right, NORTH: Position.Top, SOUTH: Position.Bottom }

export type LearningMapGoalAction = { title: string; context?: string; label: string; open: () => void }
export type MapNodeData = {
  entry: LearningMapEntry
  childCount: number
  /** What lies in the box, named where the map shows no learning results. */
  contentLabel?: string
  /** The inside of the box, on a board that is read at a glance. */
  content?: BoxContent
  /** The subject of the box, where it has only one. */
  look?: CourseLook
  ports: LayoutPort[]
  /** The title lines every box of this board has room for. */
  titleLines: number
  active: boolean
  related: boolean
  muted: boolean
  progress?: LearningEntryProgress
  activeLearningGoal?: boolean
  /** The learning focus region; absent without a focus and on an entry above the focus. */
  focusRegion?: FocusRegion
  unitEntry?: boolean
  language?: 'de' | 'en'
  goalAction?: LearningMapGoalAction
  onSelect: (id: string) => void
  onOpen: (id: string) => void
  /** A learning goal of this map opens as well: its goal card. */
  opensGoal?: boolean
  /** The goal has an idea comic. The mark is a hint; the comic itself is in the goal card. */
  hasComic?: boolean
}
export type LearningFlowNode = Node<MapNodeData, 'learningUnit'>

/** Evidence markers and accessible progress for graphic map nodes. */
function entryPresentation(entry: LearningMapEntry, childCount: number, contentLabel: string | undefined, progress: LearningEntryProgress | undefined,
  activeLearningGoal: boolean | undefined, language: 'de' | 'en' | undefined, focusRegion: FocusRegion | undefined) {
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
  // The same mark as in the tree and on the rails: glyph for the kind, colour and corner badge for the state.
  const mark = entryMark(entry.kind, language ?? 'de', progress, { aggregate: expandable, active: activeLearningGoal, focus: focusRegion })
  const marker = mark.evidence === 'direct' ? 'learning-map-direct-evidence' : mark.evidence === 'credited' ? 'learning-map-credited-evidence'
    : undefined
  const statusLabel = explicit ? english ? 'Directly demonstrated' : 'Direkt nachgewiesen'
    : implicit ? (progress?.waiverLabel ?? (english ? 'Credited through assessment' : 'Fachlich angerechnet'))
    : activeLearningGoal ? english ? 'Active learning goal' : 'Aktives Lernziel' : progress ? english ? 'Still open' : 'Noch offen' : kindLabel
  // The mark names kind and state; the meta line names every kind but the ordinary goal, whose mark already says it.
  const metaKind = entry.kind === 'goal' ? '' : kindLabel
  const meta = [progress ? metaKind : entry.eyebrow ?? metaKind, expandable ? (total ? `${withEvidence}/${total} ${english ? 'with evidence' : 'mit Nachweis'}`
    : contentLabel) : ''].filter(Boolean).join(' · ')
  const preparationLabel = english ? 'Preparation' : 'Vorbereitung'
  const preparationTitle = english ? 'Added from outside the plan because a goal here needs it.'
    : 'Kommt von außerhalb des Plans hinzu, weil ein Ziel hier es braucht.'
  return { english, expandable, total, explicit, implicit, progressLabel, mark, marker, statusLabel, meta, preparationLabel, preparationTitle }
}

export const MapNode = React.memo(function MapNode({ data }: NodeProps<LearningFlowNode>) {
  const { entry, childCount, ports, active, related, muted, progress, activeLearningGoal, focusRegion,
    goalAction, onSelect, onOpen, content, look } = data
  const [failedPicture, setFailedPicture] = React.useState<string>()
  const picture = content?.picture === failedPicture ? undefined : content?.picture
  const updateNodeInternals = useUpdateNodeInternals()
  React.useLayoutEffect(() => {
    // A new ELK layout can change the handles while the card dimensions stay fixed.
    updateNodeInternals(entry.id)
  }, [entry.id, ports, updateNodeInternals])
  const { english, expandable, total, explicit, implicit, progressLabel, mark, marker, statusLabel, meta,
    preparationLabel, preparationTitle } = entryPresentation(entry, childCount, data.contentLabel, progress, activeLearningGoal, data.language, focusRegion)
  const source = entry.sourceSections?.map(section => section.title).join(' › ')
  const role = data.unitEntry ? (english ? 'Introduction' : 'Einstieg') : meta
  const topics = goalAction ? '' : content?.topics.join('\u00a0· ') ?? ''
  // The names of what lies in the box replace its number. A learner's box keeps the count of the results.
  const detail = goalAction?.context ?? [topics && !progress ? '' : role, source].filter(Boolean).join(' · ')
  return <article className={`lum-node lum-node--${entry.kind}${active ? ' is-focused' : ''}${related ? ' is-related' : ''}${muted ? ' is-muted' : ''}`}
    data-entry-id={entry.id} data-look={look} data-pictured={!!picture || undefined} data-entry-kind={entry.kind} data-active-goal={activeLearningGoal || undefined} data-focus-region={focusRegion}
    data-preparation={entry.preparation || undefined} data-unit-entry={data.unitEntry || undefined}
    style={{ '--lum-title-lines': data.titleLines } as React.CSSProperties}>
    {ports.map(port => <Handle key={port.id} id={port.id}
      type={port.side === 'WEST' || port.side === 'NORTH' ? 'target' : 'source'}
      position={sides[port.side]} isConnectable={false} style={{ left: port.x, top: port.y }} />)}
    {picture ? <img className="lum-node-picture" src={picture} alt="" decoding="async" draggable={false} onError={() => setFailedPicture(picture)} />
      : content && look && entry.kind === 'motivation' && <CourseArt look={look} />}
    <button type="button" className="lum-node-main nodrag" title={plainMapTitle(goalAction?.title ?? entry.title)}
      onClick={event => { event.stopPropagation(); if (goalAction) goalAction.open(); else onSelect(entry.id) }}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault(); event.stopPropagation()
          if (goalAction) goalAction.open(); else onSelect(entry.id)
        }
      }} aria-pressed={goalAction ? undefined : active} aria-description={[data.unitEntry && role, goalAction?.context ?? source, expandable ? (progress ? progressLabel : undefined) : statusLabel,
        focusRegion && focusRegionLabel(focusRegion, english ? 'en' : 'de'),
        data.hasComic && (english ? 'With an idea comic' : 'Mit Ideen-Comic')].filter(Boolean).join('. ')} aria-label={goalAction ? plainMapTitle(goalAction.label) : `${plainMapTitle(entry.title)}, ${english ? 'Show details' : 'Details anzeigen'}${activeLearningGoal ? english ? ', active learning goal' : ', aktives Lernziel' : ''}${entry.preparation ? `, ${preparationLabel}` : ''}`}>
      <GoalMark mark={mark} size={18} className="lum-node-icon" testId={marker}
        title={mark.evidence === 'credited' && progress?.waiverLabel ? `${mark.label}. ${progress.waiverLabel}` : undefined} />
      <span className="lum-node-copy"><strong><MathText text={goalAction?.title ?? entry.title} /></strong>
        {topics && <span className="lum-node-topics" title={plainMapTitle(topics)}><MathText text={topics} /></span>}
        <span className="lum-node-meta" title={detail}>{data.hasComic && <BookOpen size={11} strokeWidth={1.9} className="lum-node-comic"
          data-testid="learning-map-comic-mark" aria-hidden="true" />}{detail}</span>
      </span>
    </button>
    {entry.preparation && <span className="lum-node-tag" title={preparationTitle}>{preparationLabel}</span>}
    {expandable && total > 0 && <div className="lum-node-progress" role="img" aria-label={progressLabel} title={progressLabel}>
      <span className="is-explicit" style={{ width: `${(progress?.explicitRatio ?? explicit / total) * 100}%` }} />
      <span className="is-implicit" style={{ width: `${(progress?.implicitRatio ?? implicit / total) * 100}%` }} />
    </div>}
    {(expandable || (data.opensGoal && !goalAction)) && <button type="button" className="lum-node-open nodrag" onClick={event => {
      event.stopPropagation()
      if (!event.shiftKey) onOpen(entry.id)
    }} title={english ? 'Open' : 'Öffnen'} aria-label={english ? `Open ${plainMapTitle(entry.title)}` : `${plainMapTitle(entry.title)} öffnen`}>
      <ArrowDownRight size={15} strokeWidth={1.7} />
    </button>}
  </article>
})
