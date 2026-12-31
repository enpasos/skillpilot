import type { LabelLanguage } from './filterLabels'
import { CURRENT_TERMS_VERSION } from './legalTermsVersion'

/** What a point is about. The page draws the matching sign beside it. */
export type LegalTermsTopic = 'id' | 'deletion' | 'coach' | 'mistakes'

export interface LegalTermsCopy {
  title: string
  intro: string
  /** Only what could surprise a learner. Everything else stands in the full Terms, which are what one accepts. */
  points: Array<{ topic: LegalTermsTopic; lead: string; text: string }>
  /** Shown only to somebody who accepted an earlier version in this browser. */
  changeNote: string
  acceptancePrefix: string
  termsLinkLabel: string
  acceptanceSuffix: string
  /** The whole sentence beside the checkbox, as a screen reader reads it. */
  acceptanceLabel: string
  confirmButton: string
  storageError: string
  version: string
  privacyLinkLabel: string
}

type LegalTermsText = Omit<LegalTermsCopy, 'acceptanceLabel'>

const TERMS_DE: LegalTermsText = {
  title: 'Bevor du startest',
  intro: 'SkillPilot ist kostenlos und in der Beta.',
  points: [
    {
      topic: 'id',
      lead: 'Bewahre deine SkillPilot-ID gut auf.',
      text: ' Ohne sie können wir deinen Lernstand nicht wiederherstellen.',
    },
    {
      topic: 'deletion',
      lead: 'Nach 365 Tagen ohne Nutzung löschen wir deinen Lernstand.',
      text: ' Selbst löschen kannst du ihn jederzeit.',
    },
    {
      topic: 'coach',
      lead: 'Der Coach läuft bei deinem KI-Anbieter.',
      text: ' Dort gelten dessen Regeln und Preise. Claude ist erst ab 18, selbst wenn deine Eltern zustimmen. Deine Chats sehen wir nicht.',
    },
    {
      topic: 'mistakes',
      lead: 'KI macht Fehler.',
      text: ' Eine Bewertung in SkillPilot ist kein Zeugnis.',
    },
  ],
  changeNote: 'Neu in dieser Fassung: Hinweise zum Zugang über Claude und ChatGPT Desktop. Bitte stimme deshalb noch einmal zu.',
  acceptancePrefix: 'Ich akzeptiere die ',
  termsLinkLabel: 'Nutzungsbedingungen',
  acceptanceSuffix: '. Ich bin volljährig oder habe die Zustimmung meiner gesetzlichen Vertretung.',
  confirmButton: 'Akzeptieren & Fortfahren',
  storageError: 'Dein Browser konnte die Zustimmung nicht speichern. Erlaube lokalen Speicher für skillpilot.com und versuche es erneut.',
  version: `Version ${CURRENT_TERMS_VERSION} · 5. Oktober 2026`,
  privacyLinkLabel: 'Datenschutz',
}

const TERMS_EN: LegalTermsText = {
  title: 'Before you start',
  intro: 'SkillPilot is free of charge and in beta.',
  points: [
    {
      topic: 'id',
      lead: 'Keep your SkillPilot ID safe.',
      text: ' Without it, we cannot restore your learning state.',
    },
    {
      topic: 'deletion',
      lead: 'After 365 days without use, we delete your learning state.',
      text: ' You can delete it yourself at any time.',
    },
    {
      topic: 'coach',
      lead: 'The coach runs with your AI provider.',
      text: ' Its rules and prices apply there. For Claude you must be 18, even if your parents agree. We do not see your chats.',
    },
    {
      topic: 'mistakes',
      lead: 'AI makes mistakes.',
      text: ' An assessment in SkillPilot is not a certificate.',
    },
  ],
  changeNote: 'New in this version: information on access through Claude and ChatGPT Desktop. Please accept once more.',
  acceptancePrefix: 'I accept the ',
  termsLinkLabel: 'Terms of Use',
  acceptanceSuffix: '. I am of legal age or have consent from my legal representative.',
  confirmButton: 'Accept & Continue',
  storageError: 'Your browser could not save the acceptance. Enable local storage for skillpilot.com and try again.',
  version: `Version ${CURRENT_TERMS_VERSION} · October 5, 2026`,
  privacyLinkLabel: 'Privacy',
}

export const getLegalTermsCopy = (language: LabelLanguage): LegalTermsCopy => {
  const text = language === 'en' ? TERMS_EN : TERMS_DE
  return { ...text, acceptanceLabel: `${text.acceptancePrefix}${text.termsLinkLabel}${text.acceptanceSuffix}` }
}
