import { ClipboardList, GalleryVerticalEnd, Layers3, Signpost, Target, type LucideIcon } from 'lucide-react'
import type { MapEntryKind } from './learningUnitMap/types'

// Shared by the learner map, the Cockpit tree and the goal card; outside the map's folder, so that the tree loads
// no map module. The scheme is docs/concept/skill-graph/goal-marks.md: the glyph says the kind, colour and a badge
// in the lower right corner say the state.
export const kindLabels: Record<MapEntryKind, string> = {
  unit: 'Lerneinheit', cluster: 'Bereich', motivation: 'Einstieg', goal: 'Fachziel',
  assessment: 'Prüfung', memory: 'Lernkarten',
}

const englishKindLabels: Record<MapEntryKind, string> = {
  unit: 'Learning unit', cluster: 'Section', motivation: 'Introduction', goal: 'Learning goal',
  assessment: 'Assessment', memory: 'Flashcards',
}

export const getKindLabels = (language: 'de' | 'en') => language === 'en' ? englishKindLabels : kindLabels

export type MarkKind = MapEntryKind

/**
 * The one mapping from a kind to its glyph. No state ever replaces it. Every grouping node, a declared learning
 * unit as well as a plain section above the top units (a stage, a phase), has the same glyph (Product Owner,
 * 1 December 2026).
 */
const kindGlyphs: Record<MarkKind, LucideIcon> = {
  goal: Target, motivation: Signpost, assessment: ClipboardList, memory: GalleryVerticalEnd,
  unit: Layers3, cluster: Layers3,
}
export const markGlyphFor = (kind: MarkKind): LucideIcon => kindGlyphs[kind]

/** What the mark says. `partial` and `complete` belong to units and sections, which have no result of their own. */
export type MarkState = 'open' | 'active' | 'own' | 'credited' | 'partial' | 'complete' | 'context'
/** The colour of the glyph. Never red: only successes are stored, so no state could be red. */
export type MarkTone = 'open' | 'active' | 'own' | 'credited' | 'dim'
/** The corner badge: its shape carries the state also without colour. */
export type MarkBadge = 'none' | 'plane' | 'disc' | 'ring' | 'pie'

/**
 * Light colours (at least 3:1 on white) and dark colours of the tones; `app/src/index.css` holds the same tokens.
 * `dim` is the one pale neutral of every glyph outside the learning focus and of a context mark: at least 3:1 on every
 * surface of the tree, the map, the rails and the search, hovered and selected rows included.
 */
export const markToneColors: Record<MarkTone, { token: string; light: string; dark: string }> = {
  open: { token: '--mark-open', light: '#475569', dark: '#cbd5e1' },
  active: { token: '--mark-active', light: '#b45309', dark: '#fbbf24' },
  own: { token: '--mark-own', light: '#059669', dark: '#34d399' },
  credited: { token: '--mark-credited', light: '#525252', dark: '#a3a3a3' },
  dim: { token: '--mark-dim', light: '#76869c', dark: '#718197' },
}
/** A tone as a CSS colour; the light value is the fallback where the tokens are not loaded (prototypes). */
export const markToneColor = (tone: MarkTone) => `var(${markToneColors[tone].token}, ${markToneColors[tone].light})`

/**
 * The learning focus region of an entry (goal-marks.md, section 5), shown by intensity alone and on every surface
 * alike: outside the focus the glyph takes the pale `dim` tone and the title is regular and gray, inside the title is
 * strong. Absent while no focus is set and on an entry that contains the focus; such an entry looks as without a focus.
 */
export type FocusRegion = 'inside' | 'outside'

/** The text of the focus region, for an entry's accessible description and the goal card's line. */
export const focusRegionLabel = (region: FocusRegion, language: 'de' | 'en') => region === 'inside'
  ? language === 'en' ? 'In the learning focus' : 'Im Lernfokus'
  : language === 'en' ? 'Outside the learning focus' : 'Außerhalb des Lernfokus'

export interface MarkCounts {
  total: number
  explicit: number
  implicit: number
  /** Weighted shares, as the progress bars draw them; without them the counts give the shares. */
  explicitRatio?: number
  implicitRatio?: number
}

export interface MarkInput {
  kind: MarkKind
  language: 'de' | 'en'
  /** An atomic goal: its own result and its evidence-backed credit. */
  evidence?: { explicit: boolean; credited: boolean }
  /** A unit or section: the counts over the atomic goals below it. */
  counts?: MarkCounts
  /** The learner's active goal. Its badge wins over evidence; the name carries both. */
  active?: boolean
  /** The learning focus region: outside, the glyph of every state takes the pale tone and the badge keeps its colour. */
  focus?: FocusRegion
  /** Replaces the kind's name, for a goal whose kind the surface does not know. */
  kindLabel?: string
}

export interface ResolvedMark {
  kind: MarkKind
  state: MarkState
  /** The state's colour: the badge's always, and the glyph's unless the entry lies outside the focus. */
  tone: MarkTone
  /** The glyph's colour: the state's tone, or `dim` outside the learning focus. */
  glyphTone: MarkTone
  badge: MarkBadge
  /** The learning focus region the mark was resolved for. */
  region?: FocusRegion
  /** Drawn shares of the pie badge, own and credited, clockwise from the top. */
  pie?: { own: number; credited: number }
  /** The atomic goal's evidence, independent of the active badge (test hooks and tooltips follow it). */
  evidence?: 'direct' | 'credited'
  /** The accessible name: kind and state, for example "Prüfung, noch offen". */
  label: string
}

const stateWords = {
  de: { open: 'noch offen', active: 'aktiv', explicit: 'direkt nachgewiesen', implicit: 'fachlich angerechnet' },
  en: { open: 'still open', active: 'active', explicit: 'directly demonstrated', implicit: 'credited through assessment' },
} as const

/** A share above zero stays visible in a badge of a few pixels; an incomplete set never looks complete. */
const MIN_PIE_SHARE = 0.08
const MAX_PARTIAL_SHARE = 0.92

const pieShares = ({ total, explicit, implicit, explicitRatio, implicitRatio }: MarkCounts) => {
  const visible = (share: number) => share > 0 ? Math.max(share, MIN_PIE_SHARE) : 0
  let own = visible(explicit > 0 ? explicitRatio ?? explicit / total : 0)
  let credited = visible(implicit > 0 ? implicitRatio ?? implicit / total : 0)
  if (own + credited > MAX_PARTIAL_SHARE) {
    const scale = MAX_PARTIAL_SHARE / (own + credited)
    own *= scale
    credited *= scale
  }
  return { own, credited }
}

/** Kind and state of one goal mark. Display only: it reads results and never writes one. */
export function resolveMarkState(input: MarkInput): ResolvedMark {
  const mark = resolveState(input)
  // The region changes intensity only: the glyph of every state goes pale outside, the badge keeps its state colour.
  return { ...mark, glyphTone: input.focus === 'outside' ? 'dim' : mark.tone, ...(input.focus && { region: input.focus }) }
}

function resolveState({ kind, language, evidence, counts, active, kindLabel }: MarkInput): Omit<ResolvedMark, 'glyphTone' | 'region'> {
  const words = stateWords[language]
  const name = kindLabel ?? getKindLabels(language)[kind]
  if (counts) {
    const total = Math.max(0, counts.total)
    const explicit = Math.min(total, Math.max(0, counts.explicit))
    const implicit = Math.min(total - explicit, Math.max(0, counts.implicit))
    const withEvidence = explicit + implicit
    if (total > 0 && withEvidence === total) {
      return implicit === 0
        ? { kind, state: 'complete', tone: 'own', badge: 'disc', label: language === 'en'
          ? `${name}, complete: all goals directly demonstrated` : `${name}, abgeschlossen: alle Ziele direkt nachgewiesen` }
        : { kind, state: 'complete', tone: 'credited', badge: 'ring', label: language === 'en'
          ? `${name}, complete: partly credited through assessment` : `${name}, abgeschlossen: teils fachlich angerechnet` }
    }
    if (withEvidence === 0) return { kind, state: 'open', tone: 'open', badge: 'none', label: `${name}, ${words.open}` }
    const open = total - withEvidence
    return { kind, state: 'partial', tone: 'open', badge: 'pie', pie: pieShares({ ...counts, total, explicit, implicit }),
      label: language === 'en'
        ? `${name}, ${withEvidence} of ${total} with evidence: ${explicit} ${words.explicit}, ${implicit} ${words.implicit}, ${open} open`
        : `${name}, ${withEvidence} von ${total} mit Nachweis: ${explicit} ${words.explicit}, ${implicit} ${words.implicit}, ${open} offen` }
  }
  if (!evidence && !active) return { kind, state: 'context', tone: 'dim', badge: 'none', label: name }
  const proof = evidence?.explicit ? 'direct' : evidence?.credited ? 'credited' : undefined
  const proofWords = proof === 'direct' ? words.explicit : proof === 'credited' ? words.implicit : undefined
  if (active) return { kind, state: 'active', tone: 'active', badge: 'plane', evidence: proof,
    label: [name, words.active, proofWords].filter(Boolean).join(', ') }
  if (proof === 'direct') return { kind, state: 'own', tone: 'own', badge: 'disc', evidence: proof, label: `${name}, ${words.explicit}` }
  if (proof === 'credited') return { kind, state: 'credited', tone: 'credited', badge: 'ring', evidence: proof, label: `${name}, ${words.implicit}` }
  return { kind, state: 'open', tone: 'open', badge: 'none', label: `${name}, ${words.open}` }
}
