import type { LearningEntryProgress, LearningMapEntry, LearningMapFixture, MapEntryKind } from './types'
import { getKindLabels, resolveMarkState, type FocusRegion, type ResolvedMark } from '../goalKindMarks'

export { getKindLabels, kindLabels } from '../goalKindMarks'

/** The concept's names for units in the unit map (§3.1); other maps keep their kind labels. */
const unitTypeLabels = {
  de: { unit: 'Einheit', unitWithAssessments: 'Einheit mit Prüfungen' },
  en: { unit: 'Unit', unitWithAssessments: 'Unit with assessments' },
} as const

export const getEntryKindLabel = (entry: Pick<LearningMapEntry, 'kind' | 'unitType'>, language: 'de' | 'en') =>
  entry.kind === 'unit' && entry.unitType ? unitTypeLabels[language][entry.unitType] : getKindLabels(language)[entry.kind]

/** What lies in a box, for a map without learning results: its units, else its learning goals. */
export function entryContentLabel(fixture: LearningMapFixture, entryId: string, language: 'de' | 'en'): string {
  const { children = [], orientationGoalId } = fixture.entries[entryId]
  const entries = children.flatMap(id => fixture.entries[id] ?? [])
  const units = entries.filter(entry => entry.children?.length).length
  const goals = entries.filter(entry => entry.kind === 'goal' && entry.id !== orientationGoalId).length
  const [count, de, en] = units ? [units, ['Einheit', 'Einheiten'], ['unit', 'units']] as const
    : goals ? [goals, ['Lernziel', 'Lernziele'], ['goal', 'goals']] as const
      : [children.length, ['Bereich', 'Bereiche'], ['section', 'sections']] as const
  return `${count} ${(language === 'en' ? en : de)[count === 1 ? 0 : 1]}`
}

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
