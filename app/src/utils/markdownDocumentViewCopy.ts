import type { LabelLanguage } from './filterLabels'

export interface MarkdownDocumentViewCopy {
  switchLabel: string
  loading: string
  error: string
  videoEyebrow: string
  videoTitle: string
  videoDescription: string
  videoOpen: string
}

/** The labels around the whitepaper. */
export const getMarkdownDocumentViewCopy = (language: LabelLanguage): MarkdownDocumentViewCopy => language === 'en'
  ? {
      switchLabel: 'Deutsch',
      loading: 'Loading whitepaper...',
      error: 'whitepaper could not be loaded.',
      videoEyebrow: 'Watch the concept',
      videoTitle: 'SkillPilot in a nutshell',
      videoDescription: 'A short introduction to the ideas behind SkillPilot and its skill-graph approach.',
      videoOpen: 'Open video in a new tab',
    }
  : {
      switchLabel: 'English',
      loading: 'Whitepaper wird geladen...',
      error: 'Whitepaper konnte nicht geladen werden.',
      videoEyebrow: 'Konzeptvideo',
      videoTitle: 'SkillPilot kurz erklärt',
      videoDescription: 'Eine kurze Einführung in die Idee hinter SkillPilot und den Ansatz mit dem Skill-Graph.',
      videoOpen: 'Video in neuem Tab öffnen',
    }
