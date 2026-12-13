import type { CurriculumQualityFilter, CurriculumQualityStatus } from './curriculumQualityStatus'
import { courseQualityMaturityLevels } from './curriculumQualityStatus'
export type {
  CurriculumHumanTrial, CurriculumQualityFilter, CurriculumQualityProjection, CurriculumQualityStatus,
} from './curriculumQualityStatus'
export { curriculumQualityStatuses } from './curriculumQualityStatus'

export const maturityOrder = ['M0', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7'] as const
export type MaturityLevel = typeof maturityOrder[number]
export const isMaturityLevel = (value: unknown): value is MaturityLevel =>
  maturityOrder.includes(value as MaturityLevel)

// Fixed grey-to-green styles, with literal classes for Tailwind's scanner.
export const maturityClass: Record<MaturityLevel | 'M8', string> = {
  M0: 'border-[#cbd5d0] bg-[#f1f4f2] text-[#33413a] dark:border-[#57635d] dark:bg-[#242b27] dark:text-[#e2e9e5]',
  M1: 'border-[#bdcec2] bg-[#e8efea] text-[#304539] dark:border-[#526f5e] dark:bg-[#26392e] dark:text-[#e0ece4]',
  M2: 'border-[#a6c3b0] bg-[#dceadf] text-[#294733] dark:border-[#547e63] dark:bg-[#294632] dark:text-[#e5f2e9]',
  M3: 'border-[#87b497] bg-[#c5dfce] text-[#254831] dark:border-[#58916c] dark:bg-[#2b5339] dark:text-[#ebf7ee]',
  M4: 'border-[#65a37a] bg-[#a4ceb2] text-[#203d2a] dark:border-[#6da980] dark:bg-[#2d603e] dark:text-[#f1fbf4]',
  M5: 'border-[#4e8f63] bg-[#7fb58f] text-[#183423] dark:border-[#80bd92] dark:bg-[#2f6b44] dark:text-[#f6fff8]',
  M6: 'border-[#2d7247] bg-[#367d4f] text-[#ffffff] dark:border-[#96d2a6] dark:bg-[#317648] dark:text-[#ffffff]',
  M7: 'border-[#164b2a] bg-[#1d5f35] text-[#ffffff] dark:border-[#b0ebbd] dark:bg-[#227b40] dark:text-[#ffffff]',
  M8: 'border-[#153f29] bg-[#15482d] text-white dark:border-[#c0efd0] dark:bg-[#174c2f] dark:text-white',
}
export const maturityCopy = {
  de: {
    label: 'QS-Reifegrad', routeLabel: 'Routenprüfung', subjectStatusTitle: 'Qualität pro Fach',
    goals: 'Ziele', atomicGoals: 'atomar', warnings: 'Warnungen', failures: 'Fehler',
    legendTitle: 'Was bedeuten M0–M8?', unknown: 'Prüfstand nicht verfügbar',
    planned: 'Geplant',
    legend: {
      M0: 'Noch kein belastbarer QS-Grundstand.',
      M1: 'Quellen und extrahierte Lehrplanziele sind erfasst und rückverfolgbar.',
      M2: 'Quellenabdeckung, Bundesland-Sichten und relevante Kurszuordnungen sind konsistent.',
      M3: 'Die erforderlichen Lernwege sind geschlossen und auf atomarer Ebene sauber modelliert.',
      M4: 'Die erforderlichen Lernwege einschließlich ihrer terminalen Übungs- und Prüfungsziele sind geprüft.',
      M5: 'Schulgeeigneter Kern-QS-Stand: Die verbindlichen Kernprüfungen sind bestanden.',
      M6: 'M5 einschließlich geprüfter Memory-Entscheidungen, Zuordnungen und Sichtbarkeit.',
      M7: 'M6 einschließlich vollständig abgeschlossener vertiefter Curriculum-QS aller aktuellen fachlichen Einzellernziele im ausgewiesenen Umfang.',
      M8: 'M7 mit geprüften Lerneinheiten: Erarbeitung, Vorwissen, Abschlussleistungen und Lernfluss im tatsächlichen Kurs.',
    },
  },
  en: {
    label: 'QA maturity', routeLabel: 'Route checks', subjectStatusTitle: 'Quality by subject',
    goals: 'goals', atomicGoals: 'atomic', warnings: 'warnings', failures: 'failures',
    legendTitle: 'What do M0–M8 mean?', unknown: 'Quality evidence unavailable',
    planned: 'Planned',
    legend: {
      M0: 'No reliable QA baseline yet.',
      M1: 'Sources and extracted curriculum goals are recorded and traceable.',
      M2: 'Source coverage, jurisdiction views and relevant course assignments are consistent.',
      M3: 'The required learning routes are complete and properly modelled at atomic level.',
      M4: 'The required learning routes, including their terminal practice and assessment goals, have been reviewed.',
      M5: 'School-ready core QA: all mandatory core checks have passed.',
      M6: 'M5 including reviewed memory decisions, mappings and visibility.',
      M7: 'M6 including completed in-depth curriculum QA for all current atomic subject-learning goals in the stated scope.',
      M8: 'M7 plus reviewed learning units: instruction, prerequisites, completion evidence and learning flow in the actual course.',
    },
  },
} as const
export const courseMaturityOrder = courseQualityMaturityLevels
export const courseMaturityCopy = {
  de: {
    title: 'Kurs-Meilensteine M1–M8',
    label: 'QS des Kurses',
    verified: 'Belegt', partial: 'Teilweise belegt', notEvidenced: 'Noch nicht belegt',
    planned: 'Geplant', stale: 'Nachweise veraltet', unavailable: 'Prüfstand nicht verfügbar',
    current: 'Aktueller Prüfstand',
    fullScope: 'Ganzer Kurs', partialScope: 'Teilumfang',
    evidence: 'Nachweis', moreEvidence: 'Weitere Nachweise',
    noAward: 'Ein Meilenstein wird erst mit vollständigen, aktuellen Nachweisen erreicht.',
    stages: {
      M1: { title: 'Umfang und Quellen', description: 'Festgelegter Kursumfang und rückverfolgbare Quellen.' },
      M2: { title: 'Ziele und Quellen', description: 'Vollständige Zuordnung der Lernziele zum Kursumfang und seinen Quellen.' },
      M3: { title: 'Vorwissen', description: 'Geschlossene Lernwege und verfügbares Vorwissen vor der ersten Anwendung.' },
      M4: { title: 'Lernwege und Abschlüsse', description: 'Prüfung der Lernwege einschließlich ihrer Übungs- und Prüfungsziele.' },
      M5: { title: 'Fachlicher Kern', description: 'Fachprüfung von Inhalten und Lösungen mit unabhängigem Aufgaben- und Bewertungsreview.' },
      M6: { title: 'Lernkarten', description: 'Begründete Kartenentscheidung je Lernziel, Zuordnung und Sichtbarkeit im Kurs.' },
      M7: { title: 'Vertiefte Zielprüfung', description: 'Prüfung jedes fachlichen Lernziels: Erklärung, Verständnis, Atomizität, Lernkarten und Bilder.' },
      M8: { title: 'Lerneinheiten', description: 'Erarbeitung, Vorwissen, Abschlussleistung und Lernfluss jeder Einheit im Coach-Chat.' },
    },
  },
  en: {
    title: 'Course milestones M1–M8',
    label: 'Course QA',
    verified: 'Evidenced', partial: 'Partly evidenced', notEvidenced: 'Not yet evidenced',
    planned: 'Planned', stale: 'Evidence outdated', unavailable: 'Quality evidence unavailable',
    current: 'Current QA stage',
    fullScope: 'Full course', partialScope: 'Partial scope',
    evidence: 'Evidence', moreEvidence: 'More evidence',
    noAward: 'A milestone requires complete, current evidence.',
    stages: {
      M1: { title: 'Scope and sources', description: 'Defined course scope and traceable sources.' },
      M2: { title: 'Goals and sources', description: 'Complete assignment of learning goals to the course scope and its sources.' },
      M3: { title: 'Prerequisites', description: 'Complete learning routes and prior knowledge available before its first use.' },
      M4: { title: 'Routes and assessments', description: 'Review of learning routes, including their practice and assessment goals.' },
      M5: { title: 'Subject core', description: 'Subject review of content and solutions with independent task and scoring review.' },
      M6: { title: 'Recall cards', description: 'Justified card decisions per goal, assignments and visibility in the course.' },
      M7: { title: 'In-depth goal review', description: 'Review of every subject goal: explanation, understanding, atomicity, recall cards and images.' },
      M8: { title: 'Learning units', description: 'Instruction, prerequisites, completion evidence and learning flow of every unit in coach chat.' },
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
      ? 'Der Reifegrad beschreibt den Prüfstand. Die menschliche Erprobung ist ein eigener Nachweis und kein Fehlerfreiheitssiegel.'
      : 'Maturity describes the QA baseline. Human trial is separate evidence and does not guarantee freedom from errors.',
    partialScope: language === 'de' ? 'Teilumfang' : 'Partial scope',
  }
}
