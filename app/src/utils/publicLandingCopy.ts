import { chatGptDirectoryUrl } from '../coachVariants/openAiMcp/directory'
import type { LabelLanguage } from './filterLabels'

export interface PublicLandingCopy {
  sectionLabel: string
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
    quickstartAction: string
    faqAction: string
    /** What a learner needs, in one sentence. What is still being tried out stands in the comparison. */
    access: { text: string; compareAction: string }
  }
  courses: {
    title: string
    allAction: string
  }
  teaching: {
    title: string
    description: string
    /** An edition without the public comics and books only plans courses. */
    planningDescription: string
    comicsAction: string
    goalBookAction: string
    planningAction: string
    license: string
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
    learning: {
      title: 'Dein Lernen.\nDein Tempo.',
      eyebrow: 'Du hast immer einen nächsten Schritt.',
      imageCaption: 'KI-generiert',
      story: {
        label: 'So lernst du mit SkillPilot, in fünf Bildern',
        pause: 'Geschichte anhalten',
        play: 'Geschichte abspielen',
        nextStep: 'Dein nächster Schritt',
        scenes: [
          { name: 'Karte', title: 'Dein Lernen.\nDein Tempo.', action: 'Lernkarte erkunden',
            description: 'SkillPilot ist deine Lernkarte mit KI\u2011Coach: Du wählst ein Ziel und kommst Schritt für Schritt dorthin.' },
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
      quickstartAction: '5-Minuten-Quickstart',
      faqAction: 'FAQ',
      access: {
        text: chatGptDirectoryUrl
          ? 'SkillPilot ist kostenlos und in der Beta. Zum Lernen brauchst du Claude Pro (Abo, ab 18 Jahren) oder ChatGPT mit dem Plugin SkillPilot Coach.'
          : 'SkillPilot ist kostenlos und in der Beta. Zum Lernen brauchst du Claude Pro (Abo, ab 18 Jahren) oder ChatGPT Desktop (Windows).',
        compareAction: 'Zugänge vergleichen',
      },
    },
    courses: {
      title: 'Was möchtest du lernen?',
      allAction: 'Alle Kurse ansehen',
    },
    teaching: {
      title: 'Für den Unterricht',
      description: 'Ideen-Comics und Lernzielbücher zum Lesen und Ausdrucken, dazu Lernpläne für deine Kurse. Comics und Bücher öffnest du ohne Anmeldung.',
      planningDescription: 'Organisiere lokale Kurse und Lernpläne für deine Lernenden.',
      comicsAction: 'Ideen-Comics',
      goalBookAction: 'Lernzielbücher',
      planningAction: 'Kurse planen',
      license: 'Offene Bildungsressourcen (OER) unter CC BY 4.0',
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
    learning: {
      title: 'Your learning.\nYour pace.',
      eyebrow: 'Every learner has a next step.',
      imageCaption: 'AI-generated',
      story: {
        label: 'Learning with SkillPilot in five pictures',
        pause: 'Pause the story',
        play: 'Play the story',
        nextStep: 'Your next step',
        bubble: 'Sure, let’s\nlook at this\ntogether!',
        scenes: [
          { name: 'Map', title: 'Your learning.\nYour pace.', action: 'Explore the learning map',
            description: 'SkillPilot is your learning map with an AI coach: you pick a goal and get there step by step.' },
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
      quickstartAction: '5-minute quickstart',
      faqAction: 'FAQ',
      access: {
        text: chatGptDirectoryUrl
          ? 'SkillPilot is free and in beta. To learn, you need Claude Pro (subscription, 18 and over) or ChatGPT with the SkillPilot Coach plugin.'
          : 'SkillPilot is free and in beta. To learn, you need Claude Pro (subscription, 18 and over) or ChatGPT Desktop (Windows).',
        compareAction: 'Compare access options',
      },
    },
    courses: {
      title: 'What would you like to learn?',
      allAction: 'See all courses',
    },
    teaching: {
      title: 'For teaching',
      description: 'Idea comics and learning goal books to read and to print, and learning plans for your courses. Comics and books open without an account.',
      planningDescription: 'Organize local courses and learning plans for your learners.',
      comicsAction: 'Idea comics',
      goalBookAction: 'Learning goal books',
      planningAction: 'Plan courses',
      license: 'Open educational resources (OER) under CC BY 4.0',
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
