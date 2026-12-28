import type { LabelLanguage } from './filterLabels'

export interface PublicLandingCopy {
  sectionLabel: string
  opensInNewTab: string
  learning: {
    title: string
    eyebrow: string
    imageCaption: string
    /** The story of the start page: five scenes, told again and again. */
    story: {
      label: string
      pause: string
      play: string
      nextStep: string
      /** What the coach of the photo says, where the photo itself speaks another language. */
      bubble?: string
      scenes: readonly { name: string; title: string; description: string; action?: string }[]
    }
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
      story: {
        label: 'So lernst du mit SkillPilot, in fünf Bildern',
        pause: 'Geschichte anhalten',
        play: 'Geschichte abspielen',
        nextStep: 'Dein nächster Schritt',
        scenes: [
          { name: 'Karte', title: 'Dein Lernen.\nDein Tempo.', action: 'Lernkarte erkunden',
            description: 'Mathematik, Physik, Chemie, Biologie: Auf der Lernkarte hat jedes Ziel seinen Platz. Du entscheidest, wohin die Reise geht.' },
          { name: 'Weg', title: 'Dein Ziel.\nDein Weg.', action: 'Diesen Weg ansehen',
            description: 'Jeder Schritt baut auf dem auf, was du schon kannst. So siehst du immer, was als Nächstes kommt.' },
          { name: 'Papier', title: 'Dein Stift.\nDein Papier.',
            description: 'Du rechnest selbst und in Ruhe auf Papier. Ein Foto davon genügt deinem Coach.' },
          { name: 'Coach', title: 'Deine Fragen.\nDein Coach.',
            description: 'Im Gespräch oder im Chat: Dein Coach sieht sich deine Lösung an und hilft genau dort, wo du hängst.' },
          { name: 'Geschafft', title: 'Geschafft!\nUnd weiter.', action: 'Lernkarte erkunden',
            description: 'Was du kannst, wird auf deiner Karte grün. Und der nächste Schritt leuchtet schon auf.' },
        ],
      },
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
      story: {
        label: 'Learning with SkillPilot in five pictures',
        pause: 'Pause the story',
        play: 'Play the story',
        nextStep: 'Your next step',
        bubble: 'Sure, let’s\nlook at this\ntogether!',
        scenes: [
          { name: 'Map', title: 'Your learning.\nYour pace.', action: 'Explore the learning map',
            description: 'Mathematics, physics, chemistry, biology: every goal has its place on the learning map. You decide where to go.' },
          { name: 'Path', title: 'Your goal.\nYour path.', action: 'See this path',
            description: 'Every step builds on what you can already do. So you always see what comes next.' },
          { name: 'Paper', title: 'Your pen.\nYour paper.',
            description: 'You work it out yourself, on paper and without a rush. A photo of it is all your coach needs.' },
          { name: 'Coach', title: 'Your questions.\nYour coach.',
            description: 'Talking or typing: your coach looks at your solution and helps exactly where you are stuck.' },
          { name: 'Done', title: 'You did it!\nWhat’s next?', action: 'Explore the learning map',
            description: 'What you can do turns green on your map. And the next step is already lighting up.' },
        ],
      },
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
