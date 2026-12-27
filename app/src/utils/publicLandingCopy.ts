import type { LabelLanguage } from './filterLabels'

export interface PublicLandingCopy {
  sectionLabel: string
  opensInNewTab: string
  learning: {
    title: string
    eyebrow: string
    imageCaption: string
    scenes: {
      label: string
      writing: string
      voice: string
      loading: string
      unavailable: string
    }
    description: string
    primaryAction: string
    coachingVideoAction: string
    quickstartAction: string
    faqAction: string
    accessSummary: string
  }
  teaching: {
    title: string
    description: string
    primaryAction: string
  }
  curricula: {
    title: string
    description: string
    mapVideoAction: string
    explorerAction: string
    goalPathAction: string
    goalBookAction: string
    comicsAction: string
    championsAction: string
  }
  oer: {
    logoAlt: string
    licensingAction: string
  }
  footer: {
    statistics: string
    terms: string
    privacy: string
    imprint: string
  }
}

const COPY: Record<LabelLanguage, PublicLandingCopy> = {
  de: {
    sectionLabel: 'Einstiege nach Anliegen',
    opensInNewTab: 'Öffnet in einem neuen Tab',
    learning: {
      title: 'Dein Lernen.\nDein Tempo.',
      eyebrow: 'Verstehen. Üben. Weiterkommen.',
      imageCaption: 'KI-generiert',
      scenes: {
        label: 'Zwei Einblicke ins Lernen',
        writing: 'Mit Stift & Papier',
        voice: 'Im Gespräch',
        loading: 'Das Gesprächsmotiv wird geladen.',
        unavailable: 'Das Bild konnte nicht geladen werden. Bitte erneut auswählen.',
      },
      description: 'Wähle dein Curriculum und deinen Lerncoach für die Beta. Entdecke, was du kannst – und freu dich über jeden Erfolg.',
      primaryAction: 'Jetzt lernen',
      coachingVideoAction: 'So lernst du mit dem Coach · 7 Min.',
      quickstartAction: '5-Minuten-Quickstart',
      faqAction: 'FAQ',
      accessSummary: 'Mit Claude lernen – auch in der App und mit Voice-Mode. ChatGPT Desktop ist als Beta verfügbar. Gemini wird in einem kontrollierten Betatest erprobt; ein öffentlicher Zugang ist noch nicht eingerichtet.',
    },
    teaching: {
      title: 'Kurse planen',
      description: 'Organisiere lokale Kurse und Lernpläne für deine Lernenden.',
      primaryAction: 'Kursorganisation öffnen',
    },
    curricula: {
      title: 'Curricula & Lernziele',
      description: 'Erkunde Lernkarten und Lernzielbücher oder hilf mit, Curricula praxistauglich zu machen.',
      mapVideoAction: 'Physik-Lernkarte ansehen · 1 Min.',
      explorerAction: 'Lernkarte erkunden',
      goalPathAction: 'Ganzer Weg zum',
      goalBookAction: 'Lernzielbuch',
      comicsAction: 'Ideen-Comics',
      championsAction: 'Curriculum-Champion werden',
    },
    oer: {
      logoAlt: 'Globales Logo für Open Educational Resources (OER)',
      licensingAction: 'Logo & Lizenz',
    },
    footer: {
      statistics: 'Statistiken',
      terms: 'Nutzungsbedingungen',
      privacy: 'Datenschutz',
      imprint: 'Impressum',
    },
  },
  en: {
    sectionLabel: 'Entry points by need',
    opensInNewTab: 'Opens in a new tab',
    learning: {
      title: 'Your learning.\nYour pace.',
      eyebrow: 'Understand. Practise. Progress.',
      imageCaption: 'AI-generated',
      scenes: {
        label: 'Two glimpses of learning',
        writing: 'With pen & paper',
        voice: 'In conversation',
        loading: 'Loading the conversation illustration.',
        unavailable: 'The image could not be loaded. Select it again to retry.',
      },
      description: 'Choose your curriculum and your learning coach for the beta. Discover what you can do – and celebrate every success.',
      primaryAction: 'Learn now',
      coachingVideoAction: 'Watch a coaching session · 6 min',
      quickstartAction: '5-minute quickstart',
      faqAction: 'FAQ',
      accessSummary: 'Learn with Claude – including the app and voice mode. ChatGPT Desktop is available as a beta. Gemini is being tried in a controlled beta test; public access is not yet set up.',
    },
    teaching: {
      title: 'Plan courses',
      description: 'Organize local courses and learning plans for your learners.',
      primaryAction: 'Open course organization',
    },
    curricula: {
      title: 'Curricula & learning goals',
      description: 'Explore learning maps and learning goal books, or help make curricula work in practice.',
      mapVideoAction: 'Watch the physics map tour · 1 min',
      explorerAction: 'Explore the learning map',
      goalPathAction: 'Whole path to the',
      goalBookAction: 'Learning goal book',
      comicsAction: 'Idea comics',
      championsAction: 'Become a Curriculum Champion',
    },
    oer: {
      logoAlt: 'Global Open Educational Resources (OER) logo',
      licensingAction: 'Logo & license',
    },
    footer: {
      statistics: 'Statistics',
      terms: 'Terms of Use',
      privacy: 'Privacy',
      imprint: 'Imprint',
    },
  },
}

export const getPublicLandingCopy = (language: LabelLanguage): PublicLandingCopy => COPY[language]
