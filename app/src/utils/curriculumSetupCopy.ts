import type { LabelLanguage } from './filterLabels'

interface SharedCurriculumSetupCopy {
  rootFilterLabel: string
  stageLabel: string
  durationModelLabel: string
  durationModelHint: string
}

interface CompatibilitySetupCopy {
  title: string
  subtitle: string
  hiddenSummary: (count: number) => string
  showAction: string
  hideAction: string
  suffix: string
}

export interface PersonalCurriculumSetupCopy extends SharedCurriculumSetupCopy {
  title: string
  subtitle: string
  preferencesTitle: string
  randomStrategy: string
  sequentialStrategy: string
  autoPilotTitle: string
  autoPilotDescription: string
  autoPilotPausedByPlan: string
  followLearningPlansTitle: string
  followLearningPlansDescription: string
  periodBasisTitle: string
  periodBasisDescription: string
  periodBasisDay: string
  periodBasisWeek: string
  countOnlyExplicitGoalsTitle: string
  countOnlyExplicitGoalsDescription: string
  strictModeTitle: string
  strictModeDescription: string
  showGoalVisualizationsInChatTitle: string
  showGoalVisualizationsInChatDescription: string
  savePending: string
  saveFailed: string
  saveCommittedReloadFailed: string
  doneAction: string
  compatibility: CompatibilitySetupCopy
}

const getSharedCurriculumSetupCopy = (language: LabelLanguage): SharedCurriculumSetupCopy => (
  language === 'de'
    ? {
        rootFilterLabel: 'Sicht / Bundesland',
        stageLabel: 'Sekundarstufe',
        durationModelLabel: 'Gymnasialdauer',
        durationModelHint: 'Aus den Lehrplan-Daten für dieses Fach und Bundesland abgeleitet.',
      }
    : {
        rootFilterLabel: 'View / Jurisdiction',
        stageLabel: 'Secondary stage',
        durationModelLabel: 'Gymnasium duration',
        durationModelHint: 'Derived from the curriculum data for this subject and jurisdiction.',
      }
)

export const getPersonalCurriculumSetupCopy = (
  language: LabelLanguage,
): PersonalCurriculumSetupCopy => ({
  ...getSharedCurriculumSetupCopy(language),
  ...(language === 'de'
    ? {
        title: 'Mein Lehrplan',
        subtitle: 'Wähle Bundesland, Sekundarstufen und Fächer. Die Gymnasialdauer wird fachbezogen aus den Lehrplan-Daten angeboten.',
        preferencesTitle: 'Lerneinstellungen',
        randomStrategy: 'Zufällig (Abwechslung)',
        sequentialStrategy: 'Schritt für Schritt',
        autoPilotTitle: 'Autopilot aktivieren',
        autoPilotDescription: 'Wählt nach deinem bestätigten Abschluss das nächste passende Lernziel. Du entscheidest, wann es weitergeht.',
        autoPilotPausedByPlan: 'Im Planmodus pausiert. Deine Autopilot-Einstellung bleibt gespeichert und gilt wieder, sobald du „Nach Plan lernen“ ausschaltest.',
        followLearningPlansTitle: 'Nach Plan lernen',
        followLearningPlansDescription: 'Nutzt deine persönlichen Fachpläne. SkillPilot wählt das erste fällige Ziel automatisch, führt dich danach weiter und lässt dich jederzeit mit einem Klick das Fach wechseln.',
        periodBasisTitle: 'Zeitraum deiner Ziele',
        periodBasisDescription: 'Legt fest, ob dein Pensum pro Tag oder pro Woche gilt. Im Wochenmodus kannst du die ganze Woche frei einteilen. Plantermine und Lernstand ändern sich dadurch nicht.',
        periodBasisDay: '1 Tag',
        periodBasisWeek: '1 Woche',
        countOnlyExplicitGoalsTitle: 'Angerechnete Lernziele weiter einplanen',
        countOnlyExplicitGoalsDescription: 'Dein Lernplan schlägt dir angerechnete Ziele weiter vor, bis du sie einzeln nachgewiesen hast. Du kannst diese Ziele jederzeit selbst auswählen.',
        strictModeTitle: 'Strict Mode aktivieren',
        strictModeDescription: 'Prüft alle Voraussetzungen global, auch außerhalb deines aktuellen Fokus.',
        showGoalVisualizationsInChatTitle: 'Lernzielbilder im Chat anzeigen',
        showGoalVisualizationsInChatDescription: 'Zeigt verfügbare Bilder zu atomaren Lernzielen direkt im Chat.',
        savePending: 'Speichert...',
        saveFailed: 'Deine Einstellungen konnten nicht gespeichert werden. Bitte versuche es erneut.',
        saveCommittedReloadFailed: 'Deine Einstellungen wurden gespeichert. Die aktuelle Ansicht konnte nicht vollständig geladen werden. Mit „Fertig“ kannst du das Laden erneut versuchen.',
        doneAction: 'Fertig',
        compatibility: {
          title: 'Kompatibilitätsansichten',
          subtitle: 'Diese eingefrorenen Legacy-Ansichten bleiben nur für Vergleich und Audit verfügbar.',
          hiddenSummary: (count: number) => `${count} Ansicht${count === 1 ? '' : 'en'} ausgeblendet.`,
          showAction: 'Einblenden',
          hideAction: 'Ausblenden',
          suffix: 'Kompatibilitätsansicht',
        },
      }
    : {
        title: 'My Curriculum',
        subtitle: 'Choose jurisdiction, secondary stages, and subjects. Gymnasium duration is offered per subject from curriculum data.',
        preferencesTitle: 'Learning settings',
        randomStrategy: 'Random (variety)',
        sequentialStrategy: 'Step by step',
        autoPilotTitle: 'Enable autopilot',
        autoPilotDescription: 'Selects the next suitable goal after you confirm completion. You decide when to continue.',
        autoPilotPausedByPlan: 'Paused while plan mode is active. Your autopilot setting stays saved and applies again after you turn off “Learn by plan”.',
        followLearningPlansTitle: 'Learn by plan',
        followLearningPlansDescription: 'Uses your personal subject plans. SkillPilot selects the first due goal automatically, guides you onward, and lets you switch subjects with one click at any time.',
        periodBasisTitle: 'Period for your targets',
        periodBasisDescription: 'Sets whether your workload counts per day or per week. In weekly mode you can spread the week freely. Scheduled dates and learning progress stay unchanged.',
        periodBasisDay: '1 day',
        periodBasisWeek: '1 week',
        countOnlyExplicitGoalsTitle: 'Keep credited goals in my plan',
        countOnlyExplicitGoalsDescription: 'Your plan keeps suggesting credited goals until you demonstrate each one individually. You can choose these goals yourself at any time.',
        strictModeTitle: 'Enable strict mode',
        strictModeDescription: 'Checks all prerequisites globally, even outside your current focus.',
        showGoalVisualizationsInChatTitle: 'Show learning-goal images in chat',
        showGoalVisualizationsInChatDescription: 'Displays available images for atomic learning goals directly in chat.',
        savePending: 'Saving...',
        saveFailed: 'Your settings could not be saved. Please try again.',
        saveCommittedReloadFailed: 'Your settings were saved. The current view could not be fully reloaded. Select “Done” to retry loading.',
        doneAction: 'Done',
        compatibility: {
          title: 'Compatibility Views',
          subtitle: 'These frozen legacy views remain available only for comparison and audit.',
          hiddenSummary: (count: number) => `${count} view${count === 1 ? '' : 's'} hidden.`,
          showAction: 'Show',
          hideAction: 'Hide',
          suffix: 'Compatibility view',
        },
      }),
})
