import type { BuildingBlockProgress, CurriculumQualityFilter, CurriculumQualityStatus } from './curriculumQualityStatus'
import { courseQualityMaturityLevels } from './curriculumQualityStatus'
export type {
  CurriculumHumanTrial, CurriculumQualityFilter, CurriculumQualityProjection, CurriculumQualityStatus,
} from './curriculumQualityStatus'
export { curriculumQualityStatuses } from './curriculumQualityStatus'

export const maturityOrder = ['M0', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7'] as const
export type MaturityLevel = typeof maturityOrder[number]
export const isMaturityLevel = (value: unknown): value is MaturityLevel =>
  maturityOrder.includes(value as MaturityLevel)

// The colour identifies the level in both themes. Evidence is shown separately.
export const maturityClass: Record<MaturityLevel | 'M8' | 'M9', string> = {
  M0: 'border-[#cbd5d0] bg-[#f1f4f2] text-[#33413a] dark:border-[#57635d] dark:bg-[#242b27] dark:text-[#e2e9e5]',
  M1: 'border-[#a7d7b6] bg-[#e2f6e8] text-[#123d27]',
  M2: 'border-[#89c99e] bg-[#c4edcf] text-[#123d27]',
  M3: 'border-[#6fbd8b] bg-[#a1dfb5] text-[#103620]',
  M4: 'border-[#51a972] bg-[#79cd97] text-[#0b301c]',
  M5: 'border-[#338854] bg-[#50b478] text-[#082819]',
  M6: 'border-[#16683b] bg-[#21804b] text-[#ffffff] dark:border-[#70be8e]',
  M7: 'border-[#0f5132] bg-[#16633c] text-[#ffffff] dark:border-[#60ac7e]',
  M8: 'border-[#083923] bg-[#0b442b] text-[#ffffff] dark:border-[#52966e]',
  M9: 'border-[#02150c] bg-[#042818] text-[#ffffff] dark:border-[#8fd0a8]',
}

const criteria = {
  de: {
    M1: 'Ist der Umfang festgelegt und sind die Quellen nachvollziehbar?',
    M2: 'Decken die Lernziele den Stoff ab und sind sie ihren Quellen zugeordnet?',
    M3: 'Können Lernende das nötige Vorwissen vor der ersten Anwendung erwerben?',
    M4: 'Sind alle Lernwege bis zu den Übungen und Abschlussaufgaben geprüft?',
    M5: 'Sind alle fachlichen Kernprüfungen bestanden?',
    M6: 'Ist je Lernziel klar, welche Karten nötig sind und wo sie erscheinen?',
    M7: 'Ist jedes fachliche Lernziel klar abgegrenzt? Passen Erklärung, Verständnisnachweis, Karten und Bilder dazu?',
    M8: 'Steht die Karte des ganzen Kurses, mit einer Aufgabe für jeden Baustein und allem Nötigen davor?',
    M9: 'Führt jeder Baustein vom Vorwissen bis zur allein gelösten Abschlussaufgabe? Ist der Weg im Chat durchgespielt?',
  },
  en: {
    M1: 'Is the scope defined and are the sources traceable?',
    M2: 'Do the learning goals cover the material and link back to their sources?',
    M3: 'Can learners acquire the knowledge they need before they first use it?',
    M4: 'Has every learning path been reviewed through to practice and final assessments?',
    M5: 'Have all mandatory subject checks passed?',
    M6: 'Is it clear which recall cards each goal needs and where learners can see them?',
    M7: 'Is each subject learning goal clearly defined? Have its explanation, checks for understanding, recall cards and images been reviewed?',
    M8: 'Does the map of the whole course stand, with a task for each building block and everything it needs before it?',
    M9: 'Does every building block lead from prior knowledge to a closing task solved alone? Has the path been walked through in chat?',
  },
} as const

export const maturityCopy = {
  de: {
    label: 'QS-Reifegrad', routeLabel: 'Routenprüfung', subjectStatusTitle: 'Qualität pro Fach',
    goals: 'Ziele', atomicGoals: 'atomar', warnings: 'Warnungen', failures: 'Fehler',
    legendTitle: 'Was bedeuten M0–M9?', unknown: 'Prüfstand nicht verfügbar',
    // Beyond the levels of a subject: M8 for a whole course, M9 for each of its building blocks.
    beyond: { M8: 'Geplant', M9: 'Je Baustein' },
    legend: {
      M0: 'Ein verlässlicher Prüfstand liegt noch nicht vor.',
      ...criteria.de,
      M2: `${criteria.de.M2} Stimmt die Zuordnung für jedes Bundesland und jeden Kurs?`,
    },
  },
  en: {
    label: 'QA maturity', routeLabel: 'Route checks', subjectStatusTitle: 'Quality by subject',
    goals: 'goals', atomicGoals: 'atomic', warnings: 'warnings', failures: 'failures',
    legendTitle: 'What do M0–M9 mean?', unknown: 'Quality evidence unavailable',
    beyond: { M8: 'Planned', M9: 'Per building block' },
    legend: {
      M0: 'No reliable QA baseline is available yet.',
      ...criteria.en,
      M2: `${criteria.en.M2} Are the assignments correct for each state and course?`,
    },
  },
} as const
/** M9 is awarded to the single building block first, so its count says how far a course or subject has come. */
export const buildingBlockProgressText = ({ blocks, awardedBlocks }: BuildingBlockProgress, language: 'de' | 'en') =>
  language === 'de' ? `${awardedBlocks} von ${blocks} Bausteinen auf M9` : `${awardedBlocks} of ${blocks} building blocks on M9`
export const courseMaturityOrder = courseQualityMaturityLevels
export const courseMaturityCopy = {
  de: {
    title: 'Kurs-Meilensteine M1–M9',
    label: 'QS des Kurses',
    verified: 'Belegt', partial: 'Teilweise belegt', notEvidenced: 'Noch nicht belegt',
    planned: 'Geplant', stale: 'Nachweise veraltet', unavailable: 'Prüfstand nicht verfügbar',
    current: 'Aktueller Prüfstand',
    fullScope: 'Ganzer Kurs', partialScope: 'Teilumfang',
    evidence: 'Nachweis', moreEvidence: 'Weitere Nachweise',
    noAward: 'Ein Meilenstein wird erst mit vollständigen, aktuellen Nachweisen erreicht.',
    legend: {
      ...criteria.de,
      M5: `${criteria.de.M5} Wurden Aufgaben, Lösungen und Bewertung unabhängig geprüft?`,
    },
    titles: {
      M1: 'Umfang und Quellen',
      M2: 'Ziele und Quellen',
      M3: 'Vorwissen',
      M4: 'Üben und Prüfen',
      M5: 'Fachlicher Kern',
      M6: 'Lernkarten',
      M7: 'Vertiefte Zielprüfung',
      M8: 'Die Karte steht',
      M9: 'Das Lernen trägt',
    },
  },
  en: {
    title: 'Course milestones M1–M9',
    label: 'Course QA',
    verified: 'Evidenced', partial: 'Partly evidenced', notEvidenced: 'Not yet evidenced',
    planned: 'Planned', stale: 'Evidence outdated', unavailable: 'Quality evidence unavailable',
    current: 'Current QA stage',
    fullScope: 'Full course', partialScope: 'Partial scope',
    evidence: 'Evidence', moreEvidence: 'More evidence',
    noAward: 'A milestone requires complete, current evidence.',
    legend: {
      ...criteria.en,
      M5: `${criteria.en.M5} Were tasks, solutions and scoring independently reviewed?`,
    },
    titles: {
      M1: 'Scope and sources',
      M2: 'Goals and sources',
      M3: 'Prerequisites',
      M4: 'Practice and assessment',
      M5: 'Subject core',
      M6: 'Recall cards',
      M7: 'In-depth goal review',
      M8: 'The map stands',
      M9: 'The learning holds',
    },
  },
} as const
export const qualityStatusBadgeClass: Record<CurriculumQualityStatus, string> = {
  experimental: 'border-stone-300 bg-stone-100 text-stone-700 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200',
  machine_qa: 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-700 dark:bg-orange-950/40 dark:text-orange-200',
  human_trial_in_progress: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200',
  human_trial_completed: 'border-emerald-800 bg-emerald-800 text-white dark:border-emerald-400 dark:bg-emerald-800 dark:text-white',
}
export const qualityStatusDotClass: Record<CurriculumQualityStatus, string> = {
  experimental: 'bg-stone-600 dark:bg-stone-300',
  machine_qa: 'bg-orange-700 dark:bg-orange-300',
  human_trial_in_progress: 'bg-emerald-600 dark:bg-emerald-300',
  human_trial_completed: 'bg-current',
}
export const qualityFilterActiveClass: Record<CurriculumQualityFilter, string> = {
  experimental: 'bg-stone-700 text-white shadow-sm',
  machine_qa: 'bg-orange-700 text-white shadow-sm',
  human_trial_in_progress: 'bg-emerald-700 text-white shadow-sm',
  human_trial_completed: 'bg-emerald-900 text-white shadow-sm',
  all: 'bg-sky-700 text-white shadow-sm',
}
export const getCurriculumQualityCopy = (language: 'de' | 'en') => {
  const statusLabels: Record<CurriculumQualityStatus, string> = language === 'de' ? {
    experimental: 'Experimentell', machine_qa: 'Maschinelle QS',
    human_trial_in_progress: 'Menschliche QS läuft', human_trial_completed: 'Menschlich erprobt',
  } : {
    experimental: 'Experimental', machine_qa: 'Automated QA',
    human_trial_in_progress: 'Human QA in progress', human_trial_completed: 'Human-tested',
  }
  const unknownLabel = maturityCopy[language].unknown
  return {
    label: language === 'de' ? 'QS-Status' : 'QA status', statusLabels,
    // The filter is a minimum, not a category: it keeps the chosen step and every later one.
    filterLabel: language === 'de' ? 'QS-Status mindestens' : 'QA status at least',
    filterOptions: { ...statusLabels, all: language === 'de' ? 'Alle' : 'All' } as Record<CurriculumQualityFilter, string>,
    unknownLabel,
    statusTitle: (status: CurriculumQualityStatus | null) => status == null ? unknownLabel
      : `${language === 'de' ? 'QS-Status' : 'QA status'}: ${statusLabels[status]}`,
    trialExplanation: language === 'de'
      ? 'Der Grünton zeigt die Stufe. Die Erprobung durch Menschen wird separat belegt und garantiert keine Fehlerfreiheit.'
      : 'The shade of green indicates the level. Human testing is documented separately and cannot guarantee an error-free course.',
    partialScope: language === 'de' ? 'Teilumfang' : 'Partial scope',
  }
}
