import type { LabelLanguage } from './filterLabels'
import { getFlashcardDrillCopy } from './flashcardDrillCopy'

export interface LearnerViewCopy {
  activeGoalNotAllowedTitle: string
  activeGoalNotInFrontierMessage: string
  importValidationFailedTitle: string
  importFailedTitle: string
  importErrorTitle: string
  importSystemMessage: string
  revealMarkedScopeTitle: string
  revealActiveGoalTitle: string
  selectedGoalHeading: string
  learningProgressHeading: string
  openGoalMenuLabel: string
  closeGoalMenuLabel: string
  showGoalSidebarLabel: string
  hideGoalSidebarLabel: string
  /** The Cockpit without signing in. */
  guestHeading: string
  guestShowSidebarLabel: string
  guestHideSidebarLabel: string
  guestNote: string
  otherCurricula: string
  startPage: string
  memoryGoalModeTitle: string
  memoryGoalModeBody: string
  memoryModeLabel: string
  memoryPracticeMode: string
  memoryVerifyMode: string
  memoryPracticeAction: string
  memoryPracticeBody: string
  memoryVerifiedRecallAction: string
  memoryVerifiedRecallBody: string
  memoryVerifiedRecallBatchLabel: string
  memoryPracticeStatusLabel: string
  memoryVerificationStatusLabel: string
  memoryPracticeDueStatus: string
  memoryVerificationPassedStatus: string
  memoryVerificationEligibleStatus: string
  memoryVerificationBlockedStatus: string
  memoryVerificationCompleteStatus: string
  memoryVerificationWaitingStatus: string
  /** No card of the box is testable, and none was tested today: the remaining cards are not released yet. */
  memoryVerificationNotYetStatus: string
  memoryLockedCardsHint: (count: number) => string
  memoryPracticeBackAction: string
  memoryVerifiedRecallLaunchFailed: string
}

export const getLearnerViewCopy = (language: LabelLanguage): LearnerViewCopy => (
  language === 'de'
    ? {
        activeGoalNotAllowedTitle: 'Aktion nicht möglich',
        activeGoalNotInFrontierMessage: 'Dieses Ziel ist nicht im aktuellen Frontier.',
        importValidationFailedTitle: 'Import-Validierung fehlgeschlagen',
        importFailedTitle: 'Import fehlgeschlagen',
        importErrorTitle: 'Import-Fehler',
        importSystemMessage: 'Ein Netzwerk- oder Systemfehler ist während des Imports aufgetreten.',
        revealMarkedScopeTitle: 'Gehe zum markierten Scope',
        revealActiveGoalTitle: 'Gehe zum aktiven Ziel',
        selectedGoalHeading: 'Ausgewählt',
        learningProgressHeading: 'Dein Lernstand',
        openGoalMenuLabel: 'Lernzielmenü öffnen',
        closeGoalMenuLabel: 'Lernzielmenü schließen',
        showGoalSidebarLabel: 'Lernziele anzeigen',
        hideGoalSidebarLabel: 'Lernziele ausblenden',
        // The tree is the outline of the course; the learning map is the other way to look at it.
        guestHeading: 'Gliederung',
        guestShowSidebarLabel: 'Gliederung anzeigen',
        guestHideSidebarLabel: 'Gliederung ausblenden',
        guestNote: 'Ansehen ohne Anmeldung',
        otherCurricula: 'Andere Curricula',
        startPage: 'Startseite',
        memoryGoalModeTitle: 'Karteikarten lernen',
        memoryGoalModeBody: 'Lerne hier mit Karteikarten oder starte die harte Prüfung mit dem Lerncoach. Dabei wird die Antwort ohne Kartenhilfe abgefragt und anschließend gespeichert.',
        memoryModeLabel: 'Modus',
        memoryPracticeMode: 'Üben',
        memoryVerifyMode: 'Prüfen',
        memoryPracticeAction: 'Karteikarten lernen',
        memoryPracticeBody: 'Wiederhole die heute fälligen Karteikarten.',
        memoryVerifiedRecallAction: 'Mit Lerncoach prüfen',
        memoryVerifiedRecallBody: 'Starte die harte Abfrage für dieses aktive Lernziel.',
        memoryVerifiedRecallBatchLabel: 'Batchgröße',
        memoryPracticeStatusLabel: 'Üben',
        memoryVerificationStatusLabel: 'Prüfung',
        memoryPracticeDueStatus: '{0}/{1} fällig',
        memoryVerificationPassedStatus: '{0}/{1} bestanden',
        memoryVerificationEligibleStatus: '{0} heute prüfbar',
        memoryVerificationBlockedStatus: '{0} heute gesperrt',
        memoryVerificationCompleteStatus: 'Prüfung bestanden',
        memoryVerificationWaitingStatus: 'Heute keine Karte prüfbar',
        memoryVerificationNotYetStatus: 'Noch keine Karte prüfbar',
        memoryLockedCardsHint: getFlashcardDrillCopy('de').lockedCards,
        memoryPracticeBackAction: 'Zur Auswahl',
        memoryVerifiedRecallLaunchFailed: 'Der Lerncoach konnte nicht geöffnet werden. Bitte versuche es erneut.',
      }
    : {
        activeGoalNotAllowedTitle: 'Action not allowed',
        activeGoalNotInFrontierMessage: 'This goal is not in the current frontier.',
        importValidationFailedTitle: 'Import Validation Failed',
        importFailedTitle: 'Import Failed',
        importErrorTitle: 'Import Error',
        importSystemMessage: 'A network or system error occurred during import.',
        revealMarkedScopeTitle: 'Go to marked scope',
        revealActiveGoalTitle: 'Go to active goal',
        selectedGoalHeading: 'Selected',
        learningProgressHeading: 'Your learning progress',
        openGoalMenuLabel: 'Open learning-goal menu',
        closeGoalMenuLabel: 'Close learning-goal menu',
        showGoalSidebarLabel: 'Show learning goals',
        hideGoalSidebarLabel: 'Hide learning goals',
        guestHeading: 'Outline',
        guestShowSidebarLabel: 'Show outline',
        guestHideSidebarLabel: 'Hide outline',
        guestNote: 'Looking around without signing in',
        otherCurricula: 'Other curricula',
        startPage: 'Start page',
        memoryGoalModeTitle: 'Learn with flashcards',
        memoryGoalModeBody: 'Learn here with flashcards or start strict verification with the Learning Coach. The answer is recalled without card help and then saved.',
        memoryModeLabel: 'Mode',
        memoryPracticeMode: 'Practice',
        memoryVerifyMode: 'Check',
        memoryPracticeAction: 'Learn with flashcards',
        memoryPracticeBody: 'Review the flashcards that are due today.',
        memoryVerifiedRecallAction: 'Verify with Learning Coach',
        memoryVerifiedRecallBody: 'Start hard recall for this active goal.',
        memoryVerifiedRecallBatchLabel: 'Batch size',
        memoryPracticeStatusLabel: 'Practice',
        memoryVerificationStatusLabel: 'Verification',
        memoryPracticeDueStatus: '{0}/{1} due',
        memoryVerificationPassedStatus: '{0}/{1} passed',
        memoryVerificationEligibleStatus: '{0} testable today',
        memoryVerificationBlockedStatus: '{0} locked today',
        memoryVerificationCompleteStatus: 'Verification complete',
        memoryVerificationWaitingStatus: 'No card testable today',
        memoryVerificationNotYetStatus: 'No card testable yet',
        memoryLockedCardsHint: getFlashcardDrillCopy('en').lockedCards,
        memoryPracticeBackAction: 'Back to choices',
        memoryVerifiedRecallLaunchFailed: 'The Learning Coach could not be opened. Please try again.',
      }
)
