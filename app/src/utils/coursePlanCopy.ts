import type { LabelLanguage } from './filterLabels'

export interface CoursePlanCopy {
  workspaceLabel: string
  goalsTab: string
  planTab: string
  title: string
  subtitle: string
  localPreviewTitle: string
  localPreviewBody: string
  localPreviewBadge: string
  teacherLeadsTitle: string
  teacherLeadsBody: string
  addFirstBlock: string
  addBlock: string
  emptyTitle: string
  emptyBody: string
  emptySteps: readonly [string, string, string]
  schoolYearLabel: string
  schoolYearPlaceholder: string
  savePlanLabel: string
  revisionLabel: (revision: number) => string
  undoLastChange: string
  undoUnavailable: string
  savedLocally: string
  applyChangesHint: string
  milestoneScopeWithoutSchedule: string
  unsavedLocally: string
  saveFailed: string
  formTitleNew: string
  formTitleEdit: string
  kindLabel: string
  kindLearning: string
  kindBuffer: string
  kindMilestone: string
  kindFocus: string
  kindDate: string
  focusLabel: string
  focusEmpty: string
  chooseFocus: string
  closeFocusSelection: string
  setFocus: string
  focusDefaultTitle: string
  focusGoalCount: (goals: number, tasks: number) => string
  milestonePlanningHint: string
  goalLabel: string
  goalPlaceholder: string
  chooseTopic: string
  changeTopic: string
  closeTopicSelection: string
  customTitleLabel: string
  customTitlePlaceholder: string
  startDateLabel: string
  endDateLabel: string
  dueDateLabel: string
  saveBlock: string
  cancel: string
  edit: string
  remove: string
  removeConfirm: string
  invalidDateRange: string
  missingGoal: string
  missingTitle: string
  noPlannableGoals: string
  planningScopeOnSave: string
  planningScopeLoadError: string
  planChangedDuringSave: string
  retryPlanningScope: string
  learningGoalCount: (count: number) => string
  openLearningGoalCount: (open: number, total: number) => string
  storedPlanLoading: string
  storedPlanTitle: string
  storedPlanBody: string
  storedPlanOutdated: string
  storedPlanReadOnly: string
  storedPlanEdit: string
  storedPlanHasUnitAssignment: string
  storedPlanNewPlanHint: string
  storedPlanImportFailed: string
  storedPlanLoadFailed: string
  storedPlanRemove: string
  storedPlanRemoveQuestion: string
  storedPlanRemoveBody: string
  storedPlanRemoveUnitAssignment: string
  storedPlanRemoveConfirm: string
  storedPlanRemoved: string
  storedPlanRemoveConflict: string
  storedPlanRemoveFailed: string
  duplicatedGoalCount: (count: number) => string
  timelineTitle: string
  timelineHint: string
  noBlocks: string
  periodLabel: string
  expectedLabel: string
  weeklyQuotaLabel: string
  bufferDaysLabel: string
  nextMilestoneLabel: string
  noMilestone: string
  today: string
  future: string
  complete: string
  expectedValue: (expected: number, total: number) => string
  goalsDetails: string
  planStatusUnavailable: string
  calculationUnavailableTitle: string
  calculationUnavailableBody: string
  notCalculable: string
  blockNotCalculable: string
  planningBasis: string
  planningBasisHint: string
  studentPrivacyHint: string
  exportPlan: string
  exportHint: string
  exportSuccess: string
  publishPlan: string
  publishPlanLoading: string
  publishPlanSaving: string
  publishConfirmTitle: string
  publishIndependentCopyBody: string
  publishNewBody: string
  publishReplaceBody: (revision: number) => string
  publishConfirmNew: string
  publishConfirmReplace: string
  publishUnavailable: string
  publishDisabledUnsaved: string
  publishDisabledNotCalculable: string
  publishDisabledNoLearningGoals: string
  publishNoOpenGoals: string
  publishConflict: string
  publishFailed: string
  publishSuccess: (revision: number) => string
  publishGoalCount: (count: number) => string
  importNotIncluded: string
}

const de: CoursePlanCopy = {
  workspaceLabel: 'Arbeitsbereich',
  goalsTab: 'Lernziele',
  planTab: 'Planung',
  title: 'Plan & Lage',
  subtitle: 'Jahrgangsstoff terminieren, Puffer schützen und den heutigen Stand nachvollziehbar machen.',
  localPreviewTitle: 'Lokale Vorschau',
  localPreviewBody: 'Der Kursplan liegt nur in diesem Browser. Der Lernfortschritt wird aus den gespeicherten Lernzielergebnissen geladen.',
  localPreviewBadge: 'nur auf diesem Gerät',
  teacherLeadsTitle: 'Die Lehrkraft führt',
  teacherLeadsBody: 'Du planst Ziele und Termine. SkillPilot zeigt dazu die gespeicherten Lernzielergebnisse; über Planänderungen entscheidest du.',
  addFirstBlock: 'Ersten Abschnitt planen',
  addBlock: 'Abschnitt hinzufügen',
  emptyTitle: 'Dein erster Planabschnitt',
  emptyBody: 'Beginne mit einem überschaubaren Abschnitt, oder setze mit „Lernfokus setzen“ einen Fokus auf frei gewählte Lernziele. Weitere Lernphasen, Puffer und Termine kannst du danach ergänzen.',
  emptySteps: [
    'Thema im Curriculum auswählen und Von-bis-Zeitraum festlegen',
    'Abschnitt speichern; weitere Themen, Puffer oder Termine ergänzen',
    'Plan prüfen; bei verknüpften Schülern die gemeinsame Vorschau öffnen',
  ],
  schoolYearLabel: 'Schuljahr / Planbezeichnung',
  schoolYearPlaceholder: 'z. B. 2026/27 · Physik LK',
  savePlanLabel: 'Bezeichnung speichern',
  revisionLabel: (revision) => `Entwurf · Revision ${revision}`,
  undoLastChange: 'Letzte Planänderung rückgängig machen',
  undoUnavailable: 'Noch keine Planänderung zum Rückgängigmachen',
  savedLocally: 'Entwurf auf diesem Gerät gespeichert',
  applyChangesHint: 'Für den Schüler gilt er erst nach „Änderungen übernehmen“ oder „Für Schüler aktivieren“.',
  milestoneScopeWithoutSchedule: 'Lernfokus gesetzt · kein Tages- oder Wochenziel',
  unsavedLocally: 'Nicht gespeicherte Änderungen',
  saveFailed: 'Der Kursplan konnte in diesem Browser nicht gespeichert werden.',
  formTitleNew: 'Neuen Planabschnitt anlegen',
  formTitleEdit: 'Planabschnitt bearbeiten',
  kindLabel: 'Art des Abschnitts',
  kindLearning: 'Lernabschnitt',
  kindBuffer: 'Puffer',
  kindMilestone: 'Lernfokus / Termin',
  kindFocus: 'Lernfokus',
  kindDate: 'Termin',
  focusLabel: 'Lernfokus',
  focusEmpty: 'Noch keine Lernziele ausgewählt. Ohne Auswahl ist dies ein reiner Termin.',
  chooseFocus: 'Lernziele auswählen',
  closeFocusSelection: 'Auswahl schließen',
  setFocus: 'Lernfokus setzen',
  focusDefaultTitle: 'Lernfokus',
  focusGoalCount: (goals, tasks) => `${goals} Lernziel${goals === 1 ? '' : 'e'}${tasks > 0 ? ` · ${tasks} Aufgabe${tasks === 1 ? '' : 'n'}` : ''}`,
  milestonePlanningHint: 'Der Schüler arbeitet an den ausgewählten Lernzielen; Voraussetzungen innerhalb der Auswahl kommen zuerst. Der Fokus gilt, bis du ihn pausierst oder entfernst; der Termin zeigt, bis wann er gedacht ist. Tages- oder Wochenziele entstehen nur durch Lernabschnitte.',
  goalLabel: 'Thema',
  goalPlaceholder: 'Noch kein Thema ausgewählt',
  chooseTopic: 'Thema auswählen',
  changeTopic: 'Thema ändern',
  closeTopicSelection: 'Themenauswahl schließen',
  customTitleLabel: 'Bezeichnung',
  customTitlePlaceholder: 'z. B. Reserve oder Wiederholung',
  startDateLabel: 'Von',
  endDateLabel: 'Bis einschließlich',
  dueDateLabel: 'Termin',
  saveBlock: 'Abschnitt speichern',
  cancel: 'Abbrechen',
  edit: 'Bearbeiten',
  remove: 'Entfernen',
  removeConfirm: 'Wirklich entfernen',
  invalidDateRange: 'Das Enddatum darf nicht vor dem Startdatum liegen.',
  missingGoal: 'Bitte wähle ein Thema aus.',
  missingTitle: 'Bitte gib eine verständliche Bezeichnung ein.',
  noPlannableGoals: 'Diese Auswahl enthält keine offenen Lernziele.',
  planningScopeOnSave: 'Offene Lernziele werden ermittelt …',
  planningScopeLoadError: 'Die offenen Lernziele konnten nicht ermittelt werden. Der Abschnitt wurde nicht gespeichert.',
  planChangedDuringSave: 'Der Plan wurde während des Ladens geändert. Bitte speichere den Abschnitt erneut.',
  retryPlanningScope: 'Erneut laden',
  learningGoalCount: (count) => `${count} Lernziel${count === 1 ? '' : 'e'}`,
  openLearningGoalCount: (open, total) => `${open} von ${total} Zielen bei Planerstellung offen`,
  storedPlanLoading: 'Plan des Schülers wird geladen …',
  storedPlanTitle: 'Aktueller Plan des Schülers',
  storedPlanBody: 'Dieser Plan gilt beim Schüler. Zum Ändern wird er als Entwurf auf dieses Gerät geholt; für den Schüler ändert sich erst etwas, wenn du die Änderungen übernimmst.',
  storedPlanOutdated: 'Dieser Plan ist beim Schüler gespeichert, passt aber nicht mehr zum aktuellen Curriculum.',
  storedPlanReadOnly: 'Dieser Plan gilt beim Schüler.',
  storedPlanEdit: 'Diesen Plan bearbeiten',
  storedPlanHasUnitAssignment: 'Der Plan enthält eine Lerneinheit mit Prüfungsteilen und kann hier nicht bearbeitet werden. Ein neuer Plan, den du hier anlegst und übernimmst, ersetzt ihn.',
  storedPlanNewPlanHint: 'Mindestens ein Abschnitt nennt ein Thema, das es im aktuellen Curriculum nicht mehr gibt. Lege den Plan mit „Abschnitt hinzufügen“ neu an; er ersetzt diesen Plan, sobald du ihn übernimmst. Oder entferne den Plan beim Schüler.',
  storedPlanImportFailed: 'Der Plan des Schülers konnte nicht zum Bearbeiten geholt werden. Bitte versuche es erneut.',
  storedPlanLoadFailed: 'Ob der Schüler in diesem Fach schon einen Plan hat, konnte nicht geprüft werden.',
  storedPlanRemove: 'Beim Schüler entfernen',
  storedPlanRemoveQuestion: 'Plan beim Schüler entfernen?',
  storedPlanRemoveBody: 'Der Plan dieses Fachs wird beim Schüler gelöscht. Lernergebnisse und die Pläne anderer Fächer bleiben unverändert. Das lässt sich nicht rückgängig machen.',
  storedPlanRemoveUnitAssignment: 'Die Lerneinheit mit Prüfungsteilen in diesem Plan wird mit entfernt; bestandene Prüfungsteile bleiben als Lernergebnisse erhalten.',
  storedPlanRemoveConfirm: 'Ja, Plan entfernen',
  storedPlanRemoved: 'Der Plan wurde beim Schüler entfernt.',
  storedPlanRemoveConflict: 'Der Plan des Schülers wurde inzwischen geändert und deshalb nicht entfernt. Er wurde neu geladen.',
  storedPlanRemoveFailed: 'Der Plan konnte nicht entfernt werden. Es wurde nichts geändert. Bitte versuche es erneut.',
  duplicatedGoalCount: (count) => `${count} Lernziel${count === 1 ? '' : 'e'} bereits in einem früheren Abschnitt eingeplant`,
  timelineTitle: 'Textueller Kursplan',
  timelineHint: 'Chronologisch sortiert. Ein Lernziel zählt beim ersten eingeplanten Auftreten zum Soll.',
  noBlocks: 'Noch keine Abschnitte geplant.',
  periodLabel: 'Zeitraum',
  expectedLabel: 'Lernziele bis heute geplant',
  weeklyQuotaLabel: 'Wochenkontingent',
  bufferDaysLabel: 'Puffer',
  nextMilestoneLabel: 'Nächster Termin',
  noMilestone: 'Kein Termin geplant',
  today: 'heute',
  future: 'noch nicht fällig',
  complete: 'vollständig fällig',
  expectedValue: (expected, total) => `${expected} von ${total} fällig`,
  goalsDetails: 'Enthaltene Lernziele',
  planStatusUnavailable: 'Noch nicht bewertbar',
  calculationUnavailableTitle: 'Plan kann nicht ausgewertet werden',
  calculationUnavailableBody: 'Mindestens ein Abschnitt nennt ein Thema, das es im aktuellen Curriculum des Kurses nicht mehr gibt. Bearbeite oder entferne den betroffenen Abschnitt.',
  notCalculable: 'Nicht auswertbar',
  blockNotCalculable: 'Dieser Abschnitt kann mit dem aktuellen Curriculum nicht ausgewertet werden.',
  planningBasis: 'Planungsgrundlage',
  planningBasisHint: 'Die Vorschau verteilt Lernziele gleichmäßig auf Werktage (Mo–Fr). Ferien, Feiertage, Ausfälle und echte Unterrichtsstunden sind in diesem Pilot noch nicht eingerechnet.',
  studentPrivacyHint: 'Keine Rangliste und kein Export der lernstandsbezogenen Planungsgrundlage. Eigene Freitexte können personenbezogene Angaben enthalten.',
  exportPlan: 'Plan exportieren',
  exportHint: 'Der Export entfernt Klassen-ID und lernstandsbezogene Planungsgrundlage. Eigene Freitexte werden unverändert übernommen – bitte keine personenbezogenen Angaben eintragen.',
  exportSuccess: 'Kursplan exportiert – Freitexte bitte vor Weitergabe prüfen.',
  publishPlan: 'Im Cockpit bereitstellen',
  publishPlanLoading: 'Cockpit-Stand wird geprüft …',
  publishPlanSaving: 'Wird im Cockpit bereitgestellt …',
  publishConfirmTitle: 'Plan als unabhängige Kopie bereitstellen?',
  publishIndependentCopyBody: 'Der lokale Lehrerplan bleibt unverändert. SkillPilot kopiert nur Bezeichnung, Zeitblöcke und die darin enthaltenen kanonischen Lernziele in den Fachplan des Lernenden. Der gespeicherte Lernstand bleibt unverändert. Klassenbezug und lokale Altdokumentation werden nicht übertragen. Spätere Planänderungen werden nicht automatisch synchronisiert.',
  publishNewBody: 'Für dieses Fach besteht im Cockpit noch kein Plan.',
  publishReplaceBody: (revision) => `Im Cockpit besteht bereits ein Fachplan (Revision ${revision}). Beim Bestätigen wird er durch eine neue Revision ersetzt.`,
  publishConfirmNew: 'Unabhängige Kopie bereitstellen',
  publishConfirmReplace: 'Fachplan ersetzen',
  publishUnavailable: 'Der Plan kann nicht bereitgestellt werden, weil ein Abschnitt keine Lernziele des aktuellen Curriculums enthält.',
  publishDisabledUnsaved: 'Speichere oder verwirf zuerst die noch offenen Änderungen.',
  publishDisabledNotCalculable: 'Der Plan muss vollständig auswertbar sein, bevor er bereitgestellt werden kann.',
  publishDisabledNoLearningGoals: 'Setze einen Lernfokus oder ergänze einen Lernabschnitt mit offenen Lernzielen.',
  publishNoOpenGoals: 'Der Plan enthält für dieses Fach keine offenen Lernziele mehr.',
  publishConflict: 'Der Fachplan im Cockpit wurde inzwischen geändert. Nichts wurde überschrieben. Bitte prüfe den aktuellen Stand erneut.',
  publishFailed: 'Der Plan konnte nicht im Cockpit bereitgestellt werden.',
  publishSuccess: (revision) => `Als unabhängige Kopie im Cockpit bereitgestellt · Revision ${revision}`,
  publishGoalCount: (count) => `${count} Lernziel${count === 1 ? '' : 'e'} ${count === 1 ? 'wird' : 'werden'} geprüft. Gespeichert werden daraus nur aktuell offene sowie bereits in diesem persönlichen Fachplan erfasste Ziele.`,
  importNotIncluded: 'Ein Import folgt nach dem sicheren Server- und Berechtigungskonzept.',
}

const en: CoursePlanCopy = {
  workspaceLabel: 'Workspace',
  goalsTab: 'Learning goals',
  planTab: 'Planning',
  title: 'Plan & status',
  subtitle: 'Schedule the curriculum, protect buffer time, and make today’s status understandable.',
  localPreviewTitle: 'Local preview',
  localPreviewBody: 'The course plan is stored only in this browser. Learning progress is loaded from stored learning-goal results.',
  localPreviewBadge: 'this device only',
  teacherLeadsTitle: 'The teacher leads',
  teacherLeadsBody: 'You plan goals and dates. SkillPilot shows the stored learning-goal results; you decide on plan changes.',
  addFirstBlock: 'Plan the first section',
  addBlock: 'Add section',
  emptyTitle: 'Your first plan section',
  emptyBody: 'Start with one manageable section, or use “Set a learning focus” to focus on freely chosen learning goals. Add learning phases, buffers, and dates afterwards.',
  emptySteps: [
    'Choose a topic in the curriculum and set its date range',
    'Save the section; add topics, buffer time or milestones',
    'Review the plan; open the joint preview for linked learners',
  ],
  schoolYearLabel: 'School year / plan label',
  schoolYearPlaceholder: 'e.g. 2026/27 · Advanced physics',
  savePlanLabel: 'Save label',
  revisionLabel: (revision) => `Draft · revision ${revision}`,
  undoLastChange: 'Undo the last plan change',
  undoUnavailable: 'No plan change to undo yet',
  savedLocally: 'Draft saved on this device',
  applyChangesHint: 'It applies to the learner only after “Apply changes” or “Activate for learner”.',
  milestoneScopeWithoutSchedule: 'Learning focus set · no daily or weekly target',
  unsavedLocally: 'Unsaved changes',
  saveFailed: 'The course plan could not be saved in this browser.',
  formTitleNew: 'Add a plan section',
  formTitleEdit: 'Edit plan section',
  kindLabel: 'Section type',
  kindLearning: 'Learning section',
  kindBuffer: 'Buffer',
  kindMilestone: 'Learning focus / date',
  kindFocus: 'Learning focus',
  kindDate: 'Date',
  focusLabel: 'Learning focus',
  focusEmpty: 'No learning goals selected yet. Without a selection this is a date only.',
  chooseFocus: 'Select learning goals',
  closeFocusSelection: 'Close selection',
  setFocus: 'Set a learning focus',
  focusDefaultTitle: 'Learning focus',
  focusGoalCount: (goals, tasks) => `${goals} learning goal${goals === 1 ? '' : 's'}${tasks > 0 ? ` · ${tasks} task${tasks === 1 ? '' : 's'}` : ''}`,
  milestonePlanningHint: 'The learner works on the selected learning goals; prerequisites within the selection come first. The focus applies until you pause or remove it; the date shows by when it is meant. Daily or weekly targets come only from learning sections.',
  goalLabel: 'Topic',
  goalPlaceholder: 'No topic selected yet',
  chooseTopic: 'Select topic',
  changeTopic: 'Change topic',
  closeTopicSelection: 'Close topic selection',
  customTitleLabel: 'Label',
  customTitlePlaceholder: 'e.g. Reserve or revision',
  startDateLabel: 'From',
  endDateLabel: 'Through',
  dueDateLabel: 'Date',
  saveBlock: 'Save section',
  cancel: 'Cancel',
  edit: 'Edit',
  remove: 'Remove',
  removeConfirm: 'Really remove',
  invalidDateRange: 'The end date cannot be before the start date.',
  missingGoal: 'Please select a topic.',
  missingTitle: 'Please enter a clear label.',
  noPlannableGoals: 'This selection contains no open learning goals.',
  planningScopeOnSave: 'Determining the open learning goals …',
  planningScopeLoadError: 'The open learning goals could not be determined. The section was not saved.',
  planChangedDuringSave: 'The plan changed while the goals were loading. Please save the section again.',
  retryPlanningScope: 'Try again',
  learningGoalCount: (count) => `${count} learning goal${count === 1 ? '' : 's'}`,
  openLearningGoalCount: (open, total) => `${open} of ${total} goals open when the plan was created`,
  storedPlanLoading: 'Loading the learner’s plan …',
  storedPlanTitle: 'The learner’s current plan',
  storedPlanBody: 'This plan applies to the learner. To change it, it is fetched to this device as a draft; nothing changes for the learner until you apply the changes.',
  storedPlanOutdated: 'This plan is stored for the learner but no longer fits the current curriculum.',
  storedPlanReadOnly: 'This plan applies to the learner.',
  storedPlanEdit: 'Edit this plan',
  storedPlanHasUnitAssignment: 'The plan contains a learning unit with exam parts and cannot be edited here. A new plan that you set up and apply here replaces it.',
  storedPlanNewPlanHint: 'At least one section names a topic the current curriculum no longer holds. Set the plan up anew with “Add section”; it replaces this plan once you apply it. Or remove the plan from the learner.',
  storedPlanImportFailed: 'The learner’s plan could not be fetched for editing. Try again.',
  storedPlanLoadFailed: 'It could not be checked whether the learner already has a plan in this subject.',
  storedPlanRemove: 'Remove from the learner',
  storedPlanRemoveQuestion: 'Remove the plan from the learner?',
  storedPlanRemoveBody: 'The plan of this subject is deleted for the learner. Learning results and the plans of other subjects stay unchanged. This cannot be undone.',
  storedPlanRemoveUnitAssignment: 'The learning unit with exam parts in this plan is removed with it; passed exam parts stay as learning results.',
  storedPlanRemoveConfirm: 'Yes, remove the plan',
  storedPlanRemoved: 'The plan was removed from the learner.',
  storedPlanRemoveConflict: 'The learner’s plan was changed in the meantime and therefore not removed. It was loaded again.',
  storedPlanRemoveFailed: 'The plan could not be removed. Nothing was changed. Try again.',
  duplicatedGoalCount: (count) => `${count} goal${count === 1 ? '' : 's'} already scheduled in an earlier section`,
  timelineTitle: 'Text course plan',
  timelineHint: 'Sorted chronologically. A goal counts toward the target when it first appears in the plan.',
  noBlocks: 'No sections planned yet.',
  periodLabel: 'Period',
  expectedLabel: 'Learning goals planned through today',
  weeklyQuotaLabel: 'Weekly quota',
  bufferDaysLabel: 'Buffer',
  nextMilestoneLabel: 'Next milestone',
  noMilestone: 'No milestone planned',
  today: 'today',
  future: 'not due yet',
  complete: 'fully due',
  expectedValue: (expected, total) => `${expected} of ${total} due`,
  goalsDetails: 'Included learning goals',
  planStatusUnavailable: 'Not assessable yet',
  calculationUnavailableTitle: 'The plan cannot be evaluated',
  calculationUnavailableBody: 'At least one section names a topic the course’s current curriculum no longer holds. Edit or remove the affected section.',
  notCalculable: 'Cannot be evaluated',
  blockNotCalculable: 'This section cannot be evaluated with the current curriculum.',
  planningBasis: 'Planning basis',
  planningBasisHint: 'This preview spreads goals evenly across weekdays (Mon–Fri). Holidays, cancellations, and actual lesson periods are not included in this pilot yet.',
  studentPrivacyHint: 'No ranking and no export of the learner-derived planning basis. Your free text may contain personal data.',
  exportPlan: 'Export plan',
  exportHint: 'The export removes the class ID and learner-derived planning basis. Your free text is kept unchanged—do not enter personal data.',
  exportSuccess: 'Course plan exported—check free text before sharing.',
  publishPlan: 'Make available in cockpit',
  publishPlanLoading: 'Checking the cockpit plan …',
  publishPlanSaving: 'Making available in the cockpit …',
  publishConfirmTitle: 'Make this plan available as an independent copy?',
  publishIndependentCopyBody: 'The local teacher plan remains unchanged. SkillPilot copies only the label, time blocks, and their canonical learning goals into the learner’s subject plan. Stored learning results remain unchanged. Class references and legacy local documentation are not transferred. Later plan changes are not synchronized automatically.',
  publishNewBody: 'There is no cockpit plan for this subject yet.',
  publishReplaceBody: (revision) => `A subject plan already exists in the cockpit (revision ${revision}). Confirming replaces it with a new revision.`,
  publishConfirmNew: 'Make independent copy available',
  publishConfirmReplace: 'Replace subject plan',
  publishUnavailable: 'The plan cannot be made available because a section contains no learning goals of the current curriculum.',
  publishDisabledUnsaved: 'Save or discard the pending changes first.',
  publishDisabledNotCalculable: 'The plan must be fully evaluable before it can be made available.',
  publishDisabledNoLearningGoals: 'Set a learning focus or add a learning section with open learning goals.',
  publishNoOpenGoals: 'The plan contains no remaining open learning goals for this subject.',
  publishConflict: 'The cockpit subject plan has changed in the meantime. Nothing was overwritten. Please check the current version again.',
  publishFailed: 'The plan could not be made available in the cockpit.',
  publishSuccess: (revision) => `Independent copy made available in the cockpit · revision ${revision}`,
  publishGoalCount: (count) => `${count} learning goal${count === 1 ? '' : 's'} will be checked. Only goals that are currently open or already captured in this personal subject plan will be stored.`,
  importNotIncluded: 'Import follows after the secure server and authorization design.',
}

export const getCoursePlanCopy = (language: LabelLanguage): CoursePlanCopy => (
  language === 'de' ? de : en
)
