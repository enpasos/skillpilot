import { ClipboardList, GalleryVerticalEnd, Signpost, Target, type LucideIcon } from 'lucide-react'
import type { MapEntryKind } from './learningUnitMap/types'

// Shared by the learner map and the Cockpit tree; outside the map's folder, so that the tree loads no map module.
export const kindLabels: Record<MapEntryKind, string> = {
  unit: 'Lerneinheit', cluster: 'Bereich', motivation: 'Einstieg', goal: 'Fachziel',
  assessment: 'Prüfung', memory: 'Lernkarten',
}

const englishKindLabels: Record<MapEntryKind, string> = {
  unit: 'Learning unit', cluster: 'Section', motivation: 'Introduction', goal: 'Learning goal',
  assessment: 'Assessment', memory: 'Flashcards',
}

export const getKindLabels = (language: 'de' | 'en') => language === 'en' ? englishKindLabels : kindLabels

/** The mark of an open box shows what is to be done there; evidence (check) and the active goal (send) keep theirs. */
const openMarks: Partial<Record<MapEntryKind, LucideIcon>> = { motivation: Signpost, assessment: ClipboardList, memory: GalleryVerticalEnd }
export const openMarkIcon = (kind: MapEntryKind | undefined): LucideIcon => (kind && openMarks[kind]) || Target

const markStates = {
  de: { explicit: 'direkt nachgewiesen', implicit: 'fachlich angerechnet', active: 'aktiv', open: 'noch offen' },
  en: { explicit: 'directly demonstrated', implicit: 'credited through assessment', active: 'active', open: 'still open' },
} as const
export type MarkState = keyof typeof markStates.de

/** A status mark's accessible name, kind and state ("Prüfung, noch offen"); `detail` replaces the state word. */
export const statusMarkLabel = (kindLabel: string, state: MarkState, language: 'de' | 'en', detail?: string) =>
  `${kindLabel}, ${detail ? detail.charAt(0).toLowerCase() + detail.slice(1) : markStates[language][state]}`
