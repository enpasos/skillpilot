import { chatGptDirectoryUrl } from '../coachVariants/openAiMcp/directory'
import type { LabelLanguage } from './filterLabels'

/** What a learner wants to know about each coach, in this order. */
export const COACH_ROWS = ['account', 'age', 'cost', 'devices', 'setup', 'learning', 'photos', 'voice'] as const
export type CoachRow = (typeof COACH_ROWS)[number]

interface Coach {
  name: string
  /** How far this way is. */
  state: string
  /** The question whose answer leads on to the guide. */
  guide: { label: string; to: string }
  /** The rules on the pages of the provider. */
  sources: { label: string; links: readonly { label: string; href: string }[] }
}
export interface CoachAccess extends Coach { id: 'claude' | 'chatgpt'; answers: Readonly<Record<CoachRow, string>> }

export interface CoachProviderMatrixCopy {
  lead: string
  /** The day on which the answers were last compared with the pages of the providers. */
  asOf: string
  /** What decides first: the age of the learner. */
  advice: readonly { question: string; answer: string }[]
  rows: Readonly<Record<CoachRow, string>>
  /** The ways that are open. */
  coaches: readonly CoachAccess[]
  /** The way that is only being tried out. */
  trial: Coach & { text: string }
}

const ADDRESS = {
  claudePlugins: 'https://support.claude.com/en/articles/13837440-use-plugins-in-claude',
  claudeVoice: 'https://support.claude.com/en/articles/11101966-use-voice-mode',
  claudeAge: 'https://support.claude.com/en/articles/13117299-minimum-age-requirement-access-restriction',
  chatGptPlugins: 'https://help.openai.com/en/articles/20001256',
  chatGptTerms: 'https://openai.com/policies/terms-of-use/',
  geminiApps: 'https://support.google.com/gemini/answer/17209137?hl=en-12',
  geminiSkills: 'https://support.google.com/gemini/answer/17094296?hl=en',
} as const

const chatGptName = chatGptDirectoryUrl ? 'ChatGPT' : 'ChatGPT Desktop'

const germanCopy: CoachProviderMatrixCopy = {
  lead: 'SkillPilot ist kostenlos, und dein Lernstand bleibt bei uns. Du kannst den Coach also später wechseln, ohne etwas zu verlieren.',
  asOf: 'Stand: 2. Januar 2027',
  advice: [
    { question: 'Ich bin 18 oder älter.', answer: 'Dann nimm Claude. Diesen Weg haben wir am besten erprobt.' },
    { question: 'Ich bin 13 bis 17.', answer: `Dann nimm ${chatGptName}, mit Zustimmung deiner Eltern.` },
  ],
  rows: { account: 'Konto', age: 'Alter', cost: 'Kosten', devices: 'Geräte', setup: 'Einrichten', learning: 'Lernen', photos: 'Fotos', voice: 'Sprechen' },
  coaches: [
    {
      id: 'claude',
      name: 'Claude',
      state: 'Beta, am besten erprobt',
      answers: {
        account: 'Claude Pro. Andere Claude-Konten haben wir noch nicht geprüft.',
        age: 'Ab 18 Jahren.',
        cost: 'Das Abo Claude Pro.',
        devices: 'Browser und Claude-App, auch am Handy.',
        setup: 'Einmal das Plugin im Browser installieren. Über den Marketplace kommen neue Versionen von selbst.',
        learning: 'Aufgaben, Bilder, Karteikarten und Prüfungen im Chat.',
        photos: 'Ja, in der App auch direkt mit der Kamera.',
        voice: 'Ja, mit Voice Mode.',
      },
      guide: { label: 'Claude einrichten', to: '/faq#claude' },
      sources: { label: 'Regeln von Anthropic', links: [{ label: 'Plugins', href: ADDRESS.claudePlugins }, { label: 'Mindestalter', href: ADDRESS.claudeAge }, { label: 'Voice Mode', href: ADDRESS.claudeVoice }] },
    },
    {
      id: 'chatgpt',
      name: chatGptName,
      state: chatGptDirectoryUrl ? 'Beta' : 'Beta für Windows',
      answers: {
        account: chatGptDirectoryUrl
          ? 'Ein Konto, in dem es das Plugin SkillPilot Coach gibt. Ein Konto deiner Schule oder Firma braucht dafür vielleicht eine Freigabe.'
          : 'Ein Konto, in dem du unter „Plugins“ einen Marketplace hinzufügen kannst. Ein Konto deiner Schule oder Firma braucht dafür vielleicht eine Freigabe.',
        age: 'Ab 13 Jahren, in manchen Ländern erst später. Unter 18 mit Zustimmung deiner Eltern oder Sorgeberechtigten.',
        cost: 'Hängt von deinem Konto ab.',
        devices: chatGptDirectoryUrl ? 'Browser und ChatGPT-App.' : 'Die ChatGPT-App für Windows. Browser und Handy-App gehen noch nicht.',
        setup: chatGptDirectoryUrl ? 'Einmal SkillPilot Coach in ChatGPT installieren und verbinden.' : 'Einmal das Plugin in der App installieren. Neue Versionen holst du selbst.',
        learning: 'Aufgaben, Bilder, Karteikarten und Prüfungen im Chat. Einiges davon erproben wir noch.',
        photos: 'Ja, wenn dein Konto das Hochladen anbietet.',
        voice: chatGptDirectoryUrl ? 'Ja, nach der ersten Antwort des Coachs. Ob es geht, hängt von deinem Konto und deinem Gerät ab.' : 'Erst ausprobiert. Am besten lernst du im Textchat.',
      },
      guide: { label: `${chatGptName} einrichten`, to: '/faq#chatgpt' },
      sources: { label: 'Regeln von OpenAI', links: [{ label: 'Plugins', href: ADDRESS.chatGptPlugins }, { label: 'Nutzungsbedingungen', href: ADDRESS.chatGptTerms }] },
    },
  ],
  trial: {
    name: 'Gemini',
    state: 'Nur mit Testzugang',
    text: 'Gemini haben wir bisher mit einem einzigen Testkonto im Browser erprobt. Lernen und Speichern haben dort geklappt. Fotos, Sprechen, Karteikarten und Prüfungen sind noch nicht geprüft. Google verlangt für Custom Apps zurzeit ein persönliches Konto ab 18 Jahren mit eingeschaltetem Verlauf, Zugang aus den USA und Englisch als Sprache.',
    guide: { label: 'Mehr zum Test', to: '/faq#gemini' },
    sources: { label: 'Regeln von Google', links: [{ label: 'Custom Apps', href: ADDRESS.geminiApps }, { label: 'Skills', href: ADDRESS.geminiSkills }] },
  },
}

const englishCopy: CoachProviderMatrixCopy = {
  lead: 'SkillPilot is free, and your learning record stays with us. So you can change the coach later without losing anything.',
  asOf: 'As of January 2, 2027',
  advice: [
    { question: 'I am 18 or older.', answer: 'Then take Claude. It is the way we have tested most.' },
    { question: 'I am 13 to 17.', answer: `Then take ${chatGptName}, with your parents’ permission.` },
  ],
  rows: { account: 'Account', age: 'Age', cost: 'Cost', devices: 'Devices', setup: 'Setup', learning: 'Learning', photos: 'Photos', voice: 'Speaking' },
  coaches: [
    {
      id: 'claude',
      name: 'Claude',
      state: 'Beta, tested most',
      answers: {
        account: 'Claude Pro. We have not checked other Claude accounts yet.',
        age: 'From the age of 18.',
        cost: 'The Claude Pro subscription.',
        devices: 'Browser and Claude app, also on your phone.',
        setup: 'Install the plugin once in the browser. Through the marketplace, new versions come by themselves.',
        learning: 'Problems, pictures, flashcards and exams in the chat.',
        photos: 'Yes, in the app also directly with the camera.',
        voice: 'Yes, with voice mode.',
      },
      guide: { label: 'Set up Claude', to: '/faq#claude' },
      sources: { label: 'Rules of Anthropic', links: [{ label: 'Plugins', href: ADDRESS.claudePlugins }, { label: 'Minimum age', href: ADDRESS.claudeAge }, { label: 'Voice mode', href: ADDRESS.claudeVoice }] },
    },
    {
      id: 'chatgpt',
      name: chatGptName,
      state: chatGptDirectoryUrl ? 'Beta' : 'Beta for Windows',
      answers: {
        account: chatGptDirectoryUrl
          ? 'An account that offers the SkillPilot Coach plugin. An account of your school or company may need an approval for it.'
          : 'An account that lets you add a marketplace under “Plugins”. An account of your school or company may need an approval for it.',
        age: 'From the age of 13, in some countries only later. Under 18 with the permission of your parents or guardians.',
        cost: 'Depends on your account.',
        devices: chatGptDirectoryUrl ? 'Browser and ChatGPT app.' : 'The ChatGPT app for Windows. Browser and phone app do not work yet.',
        setup: chatGptDirectoryUrl ? 'Install and connect SkillPilot Coach once in ChatGPT.' : 'Install the plugin once in the app. You get new versions yourself.',
        learning: 'Problems, pictures, flashcards and exams in the chat. We are still testing some of it.',
        photos: 'Yes, if your account offers uploads.',
        voice: chatGptDirectoryUrl ? 'Yes, after the coach’s first answer. Whether it works depends on your account and your device.' : 'Only tried out so far. It is best to learn in the text chat.',
      },
      guide: { label: `Set up ${chatGptName}`, to: '/faq#chatgpt' },
      sources: { label: 'Rules of OpenAI', links: [{ label: 'Plugins', href: ADDRESS.chatGptPlugins }, { label: 'Terms of use', href: ADDRESS.chatGptTerms }] },
    },
  ],
  trial: {
    name: 'Gemini',
    state: 'Test access only',
    text: 'So far we have tried out Gemini with a single test account in the browser. Learning and saving worked there. Photos, speaking, flashcards and exams have not been tested yet. For custom apps, Google currently asks for a personal account from the age of 18 with history switched on, access from the US, and English as the language.',
    guide: { label: 'More about the test', to: '/faq#gemini' },
    sources: { label: 'Rules of Google', links: [{ label: 'Custom apps', href: ADDRESS.geminiApps }, { label: 'Skills', href: ADDRESS.geminiSkills }] },
  },
}

export const getCoachProviderMatrixCopy = (language: LabelLanguage): CoachProviderMatrixCopy => language === 'en' ? englishCopy : germanCopy
