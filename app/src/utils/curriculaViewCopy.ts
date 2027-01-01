import type { LabelLanguage } from './filterLabels'

export interface CurriculaViewCopy {
  pageTitle: string
  pageSubtitle: string
  loadError: string
  retry: string
  /** The way to a feedback, drawn as a path. */
  feedbackSteps: readonly [string, string, string]
  feedbackAccessNote: string
  subjectsTitle: string
  openGoals: string
  comics: string
  evidence: string
  aboutCourse: string
  inProgress: string
  independentCourse: string
  wholeCourse: string
  /** What the bars of the cards say, once for all of them. */
  subjectsDescription: string
  levelsLink: string
  learningProgress: (mastered: number, all: number | undefined) => string
  practiceEvidence: (practiced: number, required: number) => string
  learnerId: (masked: string) => string
  trialScope: string
  partialTrial: string
  trialPaused: string
  otherTitle: string
  otherDescription: string
  otherAction: string
  levelsTitle: string
  levelsDescription: string
  levelsExtent: (goals: string, subjects: number) => string
  humanTrialSign: string
  statusLegend: string
  noLevel: string
  schoolChampions: string
  otherCurricula: (count: number) => string
  otherCurriculaDescription: string
  goals: (count: string) => string
  championTitle: string
  championDescription: string
  championComicAlt: string
  championPanels: readonly { title: string; text: string }[]
}

export const getCurriculaViewCopy = (language: LabelLanguage): CurriculaViewCopy => (
  language === 'en'
    ? {
        pageTitle: 'Improve curricula together',
        pageSubtitle: 'Found an error, a gap or something unclear? Say so right at the learning goal.',
        loadError: 'The curricula could not be loaded. Please try again.',
        retry: 'Retry',
        feedbackSteps: ['Open a subject', 'Choose a learning goal', 'Give feedback'],
        feedbackAccessNote: 'You need neither a GitHub account nor a Champion role.',
        subjectsTitle: 'What do you want to improve?',
        openGoals: 'Open learning goals',
        comics: 'Idea comics',
        evidence: 'Evidence for M1 to M9',
        aboutCourse: 'About the course',
        inProgress: 'In progress',
        independentCourse: 'Course',
        wholeCourse: 'Whole course',
        subjectsDescription: 'The bars show how many building blocks of a course have reached the highest level, M9.',
        levelsLink: 'What the levels mean',
        learningProgress: (mastered, all) => `Learning progress: ${mastered}${all ? ` / ${all}` : ''}`,
        practiceEvidence: (practiced, required) => `Content-bound practice evidence: ${practiced} / ${required}`,
        learnerId: (masked) => `SkillPilot ID: ${masked}`,
        trialScope: 'Trial scope',
        partialTrial: 'limited scope',
        trialPaused: 'Trial paused or needs updating',
        otherTitle: 'Something else?',
        otherDescription: 'Larger ideas, technical problems and all other curricula have their place on GitHub.',
        otherAction: 'Discuss on GitHub',
        levelsTitle: 'How far the subjects have come',
        levelsDescription: 'Every level answers a question. Only then does a subject climb on.',
        levelsExtent: (goals, subjects) => `${goals} learning goals in ${subjects} Gymnasium subjects`,
        humanTrialSign: 'Human QA in progress',
        statusLegend: 'Below M5 a subject is experimental; from M5 on it has passed automated QA.',
        noLevel: 'Quality evidence unavailable',
        schoolChampions: 'Champions of the whole Gymnasium',
        otherCurricula: (count) => count === 1 ? '1 more curriculum' : `${count} more curricula`,
        otherCurriculaDescription: 'Other schools, degree programmes and languages. They stand on no level yet.',
        goals: (count) => `${count} learning goals`,
        championTitle: 'What is a Curriculum Champion?',
        championDescription: 'Champions try out a subject themselves over a longer time and tell where it still falters. You can give feedback on a goal without this role.',
        championComicAlt: 'Curriculum Champion comic',
        championPanels: [
          { title: 'Commit', text: 'Make the curriculum useful in the context you care about.' },
          { title: 'Learn', text: 'Work through learning goals yourself and notice what works.' },
          { title: 'Improve', text: 'Give feedback directly on a learning goal.' },
          { title: 'Connect', text: 'Bring teachers, learners and curriculum owners together.' },
        ],
      }
    : {
        pageTitle: 'Curricula gemeinsam verbessern',
        pageSubtitle: 'Ein Fehler, eine Lücke oder etwas unklar? Sag es direkt am Lernziel.',
        loadError: 'Die Curricula konnten nicht geladen werden. Bitte versuche es erneut.',
        retry: 'Erneut versuchen',
        feedbackSteps: ['Fach öffnen', 'Lernziel wählen', 'Feedback geben'],
        feedbackAccessNote: 'Dafür brauchst du weder ein GitHub-Konto noch eine Champion-Rolle.',
        subjectsTitle: 'Was möchtest du verbessern?',
        openGoals: 'Lernziele öffnen',
        comics: 'Ideen-Comics',
        evidence: 'Nachweise zu M1 bis M9',
        aboutCourse: 'Über den Kurs',
        inProgress: 'In Arbeit',
        independentCourse: 'Kurs',
        wholeCourse: 'Ganzer Kurs',
        subjectsDescription: 'Die Balken zeigen, wie viele Bausteine eines Kurses schon die höchste Stufe M9 haben.',
        levelsLink: 'Was die Stufen bedeuten',
        learningProgress: (mastered, all) => `Lernfortschritt: ${mastered}${all ? ` / ${all}` : ''}`,
        practiceEvidence: (practiced, required) => `Inhaltsgebundene Praxisnachweise: ${practiced} / ${required}`,
        learnerId: (masked) => `SkillPilot-ID: ${masked}`,
        trialScope: 'Erprobungsumfang',
        partialTrial: 'begrenzter Umfang',
        trialPaused: 'Erprobung pausiert oder zu aktualisieren',
        otherTitle: 'Etwas anderes?',
        otherDescription: 'Größere Ideen, technische Probleme und alle weiteren Curricula haben ihren Platz auf GitHub.',
        otherAction: 'Auf GitHub besprechen',
        levelsTitle: 'So weit sind die Fächer',
        levelsDescription: 'Jede Stufe beantwortet eine Frage. Erst dann steigt ein Fach weiter.',
        levelsExtent: (goals, subjects) => `${goals} Lernziele in ${subjects} Fächern des Gymnasiums`,
        humanTrialSign: 'Menschliche QS läuft',
        statusLegend: 'Unter M5 ist ein Fach experimentell, ab M5 hat es die maschinelle QS bestanden.',
        noLevel: 'Prüfstand nicht verfügbar',
        schoolChampions: 'Champions für das ganze Gymnasium',
        otherCurricula: (count) => count === 1 ? '1 weiteres Curriculum' : `${count} weitere Curricula`,
        otherCurriculaDescription: 'Andere Schulformen, Studiengänge und Sprachen. Sie stehen noch auf keiner Stufe.',
        goals: (count) => `${count} Lernziele`,
        championTitle: 'Was ist ein Curriculum-Champion?',
        championDescription: 'Champions probieren ein Fach über längere Zeit selbst aus und sagen, wo es noch hakt. Feedback zu einem Lernziel geht auch ohne diese Rolle.',
        championComicAlt: 'Curriculum-Champion-Comic',
        championPanels: [
          { title: 'Engagement', text: 'Mach das Curriculum in deinem Umfeld praktisch nutzbar.' },
          { title: 'Durchlernen', text: 'Lerne Ziele selbst durch und entdecke, was funktioniert.' },
          { title: 'Verbessern', text: 'Gib Feedback direkt am Lernziel.' },
          { title: 'Vernetzen', text: 'Verbinde Lehrende, Lernende und Curriculum-Verantwortliche.' },
        ],
      }
)
