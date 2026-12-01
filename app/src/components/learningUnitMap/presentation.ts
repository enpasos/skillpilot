import type { LearningMapEntry } from './types'
import { getKindLabels } from '../goalKindMarks'

export { getKindLabels, kindLabels, openMarkIcon, statusMarkLabel } from '../goalKindMarks'

/** The concept's names for units in the unit map (§3.1); other maps keep their kind labels. */
const unitTypeLabels = {
  de: { unit: 'Einheit', unitWithAssessments: 'Einheit mit Prüfungen' },
  en: { unit: 'Unit', unitWithAssessments: 'Unit with assessments' },
} as const

export const getEntryKindLabel = (entry: Pick<LearningMapEntry, 'kind' | 'unitType'>, language: 'de' | 'en') =>
  entry.kind === 'unit' && entry.unitType ? unitTypeLabels[language][entry.unitType] : getKindLabels(language)[entry.kind]

export { plainMathText as plainMapTitle } from '../../utils/plainMathText'
