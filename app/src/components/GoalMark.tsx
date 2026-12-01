import React, { useId } from 'react'
import { Check, Send } from 'lucide-react'
import { markGlyphFor, markToneColor, type ResolvedMark } from './goalKindMarks'

// Geometry in a 30 × 30 box: the glyph fills the upper left 24 × 24, the badge sits on its lower right corner and
// a mask cuts the glyph around it. The layout box stays the glyph's size; the badge overhangs by a quarter.
const BOX = 30
const GLYPH = 24
const CENTER = 21.8
const CUT_RADIUS = 9
// Lucide's Send outline, scaled onto the corner: tip at the upper right, as a filled paper plane.
const SEND_PATH = 'M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z'
const PLANE = { x: 11.8, y: 12, scale: 0.81 }
// The check and fold line on a filled badge: white on light, near black on dark.
const ON = 'var(--mark-on, #ffffff)'

const sectorPath = (radius: number, from: number, to: number) => {
  const point = (share: number) => [CENTER + radius * Math.sin(2 * Math.PI * share), CENTER - radius * Math.cos(2 * Math.PI * share)]
    .map(value => value.toFixed(2)).join(' ')
  return `M${CENTER} ${CENTER}L${point(from)}A${radius} ${radius} 0 ${to - from > 0.5 ? 1 : 0} 1 ${point(to)}Z`
}

function Badge({ mark }: { mark: ResolvedMark }) {
  switch (mark.badge) {
    case 'plane':
      return <>
        <Send x={PLANE.x} y={PLANE.y} size={GLYPH * PLANE.scale} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
        <path d="M20.3 22.4 28.4 14.8" fill="none" style={{ stroke: ON }} strokeWidth={1.1} strokeLinecap="round" />
      </>
    case 'disc':
      return <>
        <circle cx={CENTER} cy={CENTER} r={7.4} fill="currentColor" />
        <Check x={16.4} y={16.8} size={10.8} strokeWidth={4.67} style={{ stroke: ON }} aria-hidden="true" />
      </>
    case 'ring':
      return <>
        <circle cx={CENTER} cy={CENTER} r={6.6} fill="none" stroke="currentColor" strokeWidth={1.7} />
        <Check x={17.3} y={17.6} size={9} strokeWidth={4.8} aria-hidden="true" />
      </>
    case 'pie': {
      const { own, credited } = mark.pie ?? { own: 0, credited: 0 }
      return <g data-mark-pie={`${own.toFixed(3)} ${credited.toFixed(3)}`}>
        <circle cx={CENTER} cy={CENTER} r={6.9} style={{ fill: 'var(--mark-track, #e8edf2)' }} />
        {own > 0 && <path d={sectorPath(6.9, 0, own)} style={{ fill: markToneColor('own') }} />}
        {credited > 0 && <path d={sectorPath(6.9, own, own + credited)} style={{ fill: markToneColor('credited') }} />}
        <circle cx={CENTER} cy={CENTER} r={6.9} fill="none" style={{ stroke: 'var(--mark-ring, #64748b)' }} strokeWidth={1.3} />
      </g>
    }
    default:
      return null
  }
}

/**
 * The one learner-facing mark of a goal, unit or section: the glyph says the kind, colour and the corner badge say
 * the state (docs/concept/skill-graph/goal-marks.md). `decorative` hides it from assistive technology where a
 * labelled control around it already names it.
 */
export function GoalMark({ mark, size = 16, className, testId, decorative = false, title }: {
  mark: ResolvedMark
  size?: number
  className?: string
  testId?: string
  decorative?: boolean
  title?: string
}): React.ReactElement {
  const maskId = `goal-mark-${useId().replace(/[^\w-]/g, '')}`
  const masked = mark.badge !== 'none'
  return <span className={['goal-mark', className].filter(Boolean).join(' ')} data-testid={testId}
    data-mark-kind={mark.kind} data-mark-state={mark.state} data-mark-badge={mark.badge}
    role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : mark.label}
    aria-hidden={decorative || undefined} title={title ?? (decorative ? undefined : mark.label)}
    style={{ display: 'inline-block', position: 'relative', flex: 'none', width: size, height: size, lineHeight: 0,
      verticalAlign: 'middle', color: markToneColor(mark.tone) }}>
    <svg viewBox={`0 0 ${BOX} ${BOX}`} width={size * BOX / GLYPH} height={size * BOX / GLYPH} aria-hidden="true" focusable="false"
      style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      {masked && <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={BOX} height={BOX}>
          <rect width={BOX} height={BOX} fill="#fff" />
          {mark.badge === 'plane'
            ? <path d={SEND_PATH} transform={`translate(${PLANE.x} ${PLANE.y}) scale(${PLANE.scale})`} fill="#000" stroke="#000"
              strokeWidth={3.95} strokeLinejoin="round" />
            : <circle cx={CENTER} cy={CENTER} r={CUT_RADIUS} fill="#000" />}
        </mask>
      </defs>}
      <g mask={masked ? `url(#${maskId})` : undefined}>
        {React.createElement(markGlyphFor(mark.kind), { x: 0, y: 0, size: GLYPH, strokeWidth: 2, 'aria-hidden': true })}
      </g>
      <Badge mark={mark} />
    </svg>
  </span>
}
