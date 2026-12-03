import type { LabelLanguage } from './filterLabels'

/** Refusal codes of the Champion role management (backend `ChampionRoleApi`). */
export type ChampionRoleErrorCode =
  | 'CHAMPION_ROLE_EXISTS'
  | 'CHAMPION_LEARNER_HOLDS_ROLE'
  | 'CHAMPION_LEARNER_UNKNOWN'
  | 'CHAMPION_CURRICULUM_UNKNOWN'
  | 'CHAMPION_SCOPE_OUTSIDE_CURRICULUM'
  | 'CHAMPION_ROLE_NOT_FOUND'
  | 'CHAMPION_REQUEST_INCOMPLETE'

export interface CurriculaChampionCopy {
  achievementsTooltip: string
  connectWithGithub: string
  createGithub: string
  rolesTitle: string
  rolesDescription: string
  rolesSignIn: string
  rolesLoading: string
  rolesLoadError: string
  retry: string
  signedInAs: (githubId: string | null) => string
  noRoles: string
  trialHint: string
  entireCurriculum: string
  unknownCurriculum: string
  outdatedBadge: string
  outdatedExplanation: string
  progress: (mastered: number, total: number | undefined) => string
  learnerId: (masked: string) => string
  endRole: string
  endRoleConfirmGroup: string
  endRoleQuestion: (role: string) => string
  endRoleConsequence: string
  endRoleConfirm: string
  cancel: string
  roleEnded: (role: string) => string
  endRoleFailed: string
  roleGone: string
  sessionExpired: string
  addRole: string
  addRoleTitle: string
  curriculumStep: string
  curriculumSearch: string
  curriculumSearchPlaceholder: string
  curriculumListLabel: string
  noCurriculumMatches: string
  rolesHeldHere: (count: number) => string
  scopeStep: string
  scopeHeld: string
  learnerStep: string
  learnerExplanation: string
  learnerOfDevice: (masked: string) => string
  learnerOfRole: (role: string, more: number, masked: string) => string
  learnerOther: string
  learnerOtherLabel: string
  learnerOtherPlaceholder: string
  learnerMissingHint: string
  summary: (role: string) => string
  summaryIncomplete: string
  submit: string
  submitting: string
  roleAdded: (role: string) => string
  errors: Record<ChampionRoleErrorCode, string>
  addRoleFailed: string
}

export const getCurriculaChampionCopy = (language: LabelLanguage): CurriculaChampionCopy => (
  language === 'en'
    ? {
        achievementsTooltip: 'Learning goals completed as a learner',
        connectWithGithub: 'Connect with GitHub',
        createGithub: 'No GitHub account yet? Create one here.',
        rolesTitle: 'My Champion roles',
        rolesDescription: 'As a Champion you test a curriculum by working through it yourself. Here you see your roles, end one or take on a new one. Goal feedback needs no role.',
        rolesSignIn: 'Champion roles belong to a GitHub account. Sign in to see your roles or to take one on.',
        rolesLoading: 'Loading your Champion roles…',
        rolesLoadError: 'Your Champion roles could not be loaded. Please try again.',
        retry: 'Retry',
        signedInAs: (githubId) => githubId ? `Signed in as @${githubId}` : 'Signed in with GitHub',
        noRoles: 'You hold no Champion role yet.',
        trialHint: 'From automated QA onward (M5, or a course built with units), learning progress in your scope counts as a trial already begun; pauses remain in effect. With no progress yet, you can choose “Begin trial”.',
        entireCurriculum: 'Entire curriculum',
        unknownCurriculum: 'Curriculum no longer available',
        outdatedBadge: 'Outdated',
        outdatedExplanation: 'The scope of this role no longer exists in the curriculum, so the role tests nothing any more. You can end it.',
        progress: (mastered, total) => `Learning progress: ${mastered}${total ? ` / ${total}` : ''}`,
        learnerId: (masked) => `SkillPilot ID: ${masked}`,
        endRole: 'End role',
        endRoleConfirmGroup: 'Confirm ending the role',
        endRoleQuestion: (role) => `End the role “${role}”?`,
        endRoleConsequence: 'Your learning record stays as it is. The role leaves the public directory; a confirmed trial remains visible as evidence. Your other roles are not affected.',
        endRoleConfirm: 'Yes, end role',
        cancel: 'Cancel',
        roleEnded: (role) => `The role “${role}” has ended.`,
        endRoleFailed: 'The role could not be ended. Please try again.',
        roleGone: 'This role no longer exists. Your roles were reloaded.',
        sessionExpired: 'Your session has expired. Please connect with GitHub again.',
        addRole: 'Add a role',
        addRoleTitle: 'New Champion role',
        curriculumStep: '1 · Curriculum',
        curriculumSearch: 'Search curricula',
        curriculumSearchPlaceholder: 'Search by title, e.g. “Linear Algebra”',
        curriculumListLabel: 'Curriculum of the new role',
        noCurriculumMatches: 'No curriculum matches. Choose a lower QA status or “All”, or change the search.',
        rolesHeldHere: (count) => count === 1 ? 'you hold 1 role here' : `you hold ${count} roles here`,
        scopeStep: '2 · Scope',
        scopeHeld: 'already your role',
        learnerStep: '3 · Learning record',
        learnerExplanation: 'The progress of this SkillPilot ID in the chosen curriculum counts for the role. Only its first characters are shown publicly.',
        learnerOfDevice: (masked) => `The SkillPilot ID of this device (${masked})`,
        learnerOfRole: (role, more, masked) => `As in my role “${role}”${more > 0 ? ` and ${more} more` : ''} (${masked})`,
        learnerOther: 'Another SkillPilot ID',
        learnerOtherLabel: 'SkillPilot ID',
        learnerOtherPlaceholder: 'Paste the SkillPilot ID',
        learnerMissingHint: 'No learning record yet? Create one on the start page with “Start learning”; it is then offered here.',
        summary: (role) => `You take on: ${role}`,
        summaryIncomplete: 'Choose a curriculum first.',
        submit: 'Take on role',
        submitting: 'Saving…',
        roleAdded: (role) => `You now hold the role “${role}”. Thank you for your commitment!`,
        errors: {
          CHAMPION_ROLE_EXISTS: 'You already hold a role for this scope.',
          CHAMPION_LEARNER_HOLDS_ROLE: 'This learning record already counts for another Champion role in this scope. Choose another learning record.',
          CHAMPION_LEARNER_UNKNOWN: 'This SkillPilot ID does not exist. Please check it.',
          CHAMPION_CURRICULUM_UNKNOWN: 'This curriculum no longer exists. Please reload the page.',
          CHAMPION_SCOPE_OUTSIDE_CURRICULUM: 'This scope does not belong to the curriculum. Please reload the page.',
          CHAMPION_ROLE_NOT_FOUND: 'The role whose learning record was to be used no longer exists. Choose another learning record.',
          CHAMPION_REQUEST_INCOMPLETE: 'Curriculum and learning record are required.',
        },
        addRoleFailed: 'The role could not be saved. Please try again.',
      }
    : {
        achievementsTooltip: 'In der Rolle Lernender Lernziele nachvollzogen',
        connectWithGithub: 'Mit GitHub verbinden',
        createGithub: 'Noch kein GitHub-Konto? Hier erstellen.',
        rolesTitle: 'Meine Champion-Rollen',
        rolesDescription: 'Als Champion erprobst du ein Curriculum, indem du es selbst durcharbeitest. Hier siehst du deine Rollen, beendest eine oder übernimmst eine neue. Für Rückmeldungen zu Lernzielen brauchst du keine Rolle.',
        rolesSignIn: 'Champion-Rollen gehören zu einem GitHub-Konto. Melde dich an, um deine Rollen zu sehen oder eine zu übernehmen.',
        rolesLoading: 'Deine Champion-Rollen werden geladen…',
        rolesLoadError: 'Deine Champion-Rollen konnten nicht geladen werden. Bitte versuche es erneut.',
        retry: 'Erneut laden',
        signedInAs: (githubId) => githubId ? `Angemeldet als @${githubId}` : 'Mit GitHub angemeldet',
        noRoles: 'Du hast noch keine Champion-Rolle.',
        trialHint: 'Ab dem Stand „Maschinelle QS“ (M5 oder ein Kurs mit Lerneinheiten) zählt vorhandener Lernfortschritt in deinem Prüfumfang als begonnene Erprobung; Pausen bleiben wirksam. Ohne bisherigen Fortschritt kannst du „Erprobung beginnen“ wählen.',
        entireCurriculum: 'Gesamtes Curriculum',
        unknownCurriculum: 'Curriculum nicht mehr vorhanden',
        outdatedBadge: 'Veraltet',
        outdatedExplanation: 'Den Bereich dieser Rolle gibt es im Curriculum nicht mehr, die Rolle erprobt also nichts mehr. Du kannst sie beenden.',
        progress: (mastered, total) => `Lernfortschritt: ${mastered}${total ? ` / ${total}` : ''}`,
        learnerId: (masked) => `SkillPilot-ID: ${masked}`,
        endRole: 'Rolle beenden',
        endRoleConfirmGroup: 'Beenden der Rolle bestätigen',
        endRoleQuestion: (role) => `Rolle „${role}“ beenden?`,
        endRoleConsequence: 'Dein Lernstand bleibt unverändert. Die Rolle verschwindet aus dem öffentlichen Verzeichnis; eine bestätigte Erprobung bleibt als Nachweis sichtbar. Deine anderen Rollen sind nicht betroffen.',
        endRoleConfirm: 'Ja, Rolle beenden',
        cancel: 'Abbrechen',
        roleEnded: (role) => `Die Rolle „${role}“ ist beendet.`,
        endRoleFailed: 'Die Rolle konnte nicht beendet werden. Bitte versuche es erneut.',
        roleGone: 'Diese Rolle gibt es nicht mehr. Deine Rollen wurden neu geladen.',
        sessionExpired: 'Deine Sitzung ist abgelaufen. Bitte verbinde dich erneut mit GitHub.',
        addRole: 'Rolle hinzufügen',
        addRoleTitle: 'Neue Champion-Rolle',
        curriculumStep: '1 · Curriculum',
        curriculumSearch: 'Curricula durchsuchen',
        curriculumSearchPlaceholder: 'Nach Titel suchen, z. B. „Lineare Algebra“',
        curriculumListLabel: 'Curriculum der neuen Rolle',
        noCurriculumMatches: 'Kein Curriculum passt. Wähle einen niedrigeren QS-Status oder „Alle“, oder ändere die Suche.',
        rolesHeldHere: (count) => count === 1 ? 'du hast hier 1 Rolle' : `du hast hier ${count} Rollen`,
        scopeStep: '2 · Bereich',
        scopeHeld: 'bereits deine Rolle',
        learnerStep: '3 · Lernstand',
        learnerExplanation: 'Für die Rolle zählt der Lernfortschritt dieser SkillPilot-ID im gewählten Curriculum. Öffentlich sichtbar sind nur ihre ersten Zeichen.',
        learnerOfDevice: (masked) => `Die SkillPilot-ID dieses Geräts (${masked})`,
        learnerOfRole: (role, more, masked) => `Wie in meiner Rolle „${role}“${more > 0 ? ` und ${more} weiteren` : ''} (${masked})`,
        learnerOther: 'Eine andere SkillPilot-ID',
        learnerOtherLabel: 'SkillPilot-ID',
        learnerOtherPlaceholder: 'SkillPilot-ID einfügen',
        learnerMissingHint: 'Noch kein Lernstand? Lege ihn auf der Startseite über „Lernen starten“ an; er wird dann hier angeboten.',
        summary: (role) => `Du übernimmst: ${role}`,
        summaryIncomplete: 'Wähle zuerst ein Curriculum.',
        submit: 'Rolle übernehmen',
        submitting: 'Wird gespeichert…',
        roleAdded: (role) => `Du hast jetzt die Rolle „${role}“. Danke für dein Engagement!`,
        errors: {
          CHAMPION_ROLE_EXISTS: 'Für diesen Bereich hast du bereits eine Rolle.',
          CHAMPION_LEARNER_HOLDS_ROLE: 'Dieser Lernstand zählt in diesem Bereich schon für eine andere Champion-Rolle. Wähle einen anderen Lernstand.',
          CHAMPION_LEARNER_UNKNOWN: 'Diese SkillPilot-ID gibt es nicht. Bitte prüfe die Eingabe.',
          CHAMPION_CURRICULUM_UNKNOWN: 'Dieses Curriculum gibt es nicht mehr. Bitte lade die Seite neu.',
          CHAMPION_SCOPE_OUTSIDE_CURRICULUM: 'Dieser Bereich gehört nicht zum Curriculum. Bitte lade die Seite neu.',
          CHAMPION_ROLE_NOT_FOUND: 'Die Rolle, deren Lernstand übernommen werden sollte, gibt es nicht mehr. Wähle einen anderen Lernstand.',
          CHAMPION_REQUEST_INCOMPLETE: 'Curriculum und Lernstand sind erforderlich.',
        },
        addRoleFailed: 'Die Rolle konnte nicht gespeichert werden. Bitte versuche es erneut.',
      }
)

const championRoleErrorCodes: readonly ChampionRoleErrorCode[] = [
  'CHAMPION_ROLE_EXISTS', 'CHAMPION_LEARNER_HOLDS_ROLE', 'CHAMPION_LEARNER_UNKNOWN',
  'CHAMPION_CURRICULUM_UNKNOWN', 'CHAMPION_SCOPE_OUTSIDE_CURRICULUM', 'CHAMPION_ROLE_NOT_FOUND',
  'CHAMPION_REQUEST_INCOMPLETE',
]

/** Reads the refusal code of a failed role request; an unknown or missing code is no code. */
export const readChampionRoleErrorCode = async (response: Response): Promise<ChampionRoleErrorCode | null> => {
  try {
    const body: unknown = await response.json()
    const code = body && typeof body === 'object' ? (body as { errorCode?: unknown }).errorCode : null
    return championRoleErrorCodes.includes(code as ChampionRoleErrorCode) ? code as ChampionRoleErrorCode : null
  } catch {
    return null
  }
}
