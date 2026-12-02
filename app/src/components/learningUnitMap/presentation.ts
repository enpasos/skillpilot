import type { LearningEntryProgress, LearningMapEntry, MapEntryKind } from './types'
import { getKindLabels, resolveMarkState, type FocusRegion, type ResolvedMark } from '../goalKindMarks'

export { getKindLabels, kindLabels } from '../goalKindMarks'

/** The concept's names for units in the unit map (§3.1); other maps keep their kind labels. */
const unitTypeLabels = {
  de: { unit: 'Einheit', unitWithAssessments: 'Einheit mit Prüfungen' },
  en: { unit: 'Unit', unitWithAssessments: 'Unit with assessments' },
} as const

export const getEntryKindLabel = (entry: Pick<LearningMapEntry, 'kind' | 'unitType'>, language: 'de' | 'en') =>
  entry.kind === 'unit' && entry.unitType ? unitTypeLabels[language][entry.unitType] : getKindLabels(language)[entry.kind]

/**
 * The mark of a map entry from the learner's progress: a box, a rail entry or a search result. A unit or section
 * counts its goals; a goal has its own result. Without progress the entry is context only. Outside the learning
 * focus the glyph is pale, as in the tree.
 */
export function entryMark(kind: MapEntryKind | undefined, language: 'de' | 'en', progress: LearningEntryProgress | undefined,
  { aggregate = false, active = false, focus }: { aggregate?: boolean; active?: boolean; focus?: FocusRegion } = {}): ResolvedMark {
  return resolveMarkState({
    kind: kind ?? 'goal', language, active, focus,
    // A goal the map does not show has no kind there; it is named as a learning goal.
    kindLabel: kind ? undefined : language === 'en' ? 'Learning goal' : 'Lernziel',
    counts: aggregate ? progress : undefined,
    evidence: !aggregate && progress ? { explicit: progress.explicit > 0, credited: progress.implicit > 0 } : undefined,
  })
}

export { plainMathText as plainMapTitle } from '../../utils/plainMathText'
