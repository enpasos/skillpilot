import type { LabelLanguage } from '../../utils/filterLabels'
import type { FilmCopy, FilmLine } from '../coachFilm/filmReel'
import { FILM_COPY } from '../coachFilm/filmScript'
import { SHOTS, TAKEN } from './quickstartShots'
import { VOICE_SECONDS } from './quickstartVoices'

/** A picture and the place in it that the film points at. The film presses the place, only rings it, or only looks at it. */
type Showing = readonly [shot: string, place: string, how: 'press' | 'ring' | 'look']
interface ScriptLine { step: number; de?: string; en?: string; shows: readonly Showing[] }

/** The four steps of the written quickstart. A line without a text belongs to the other language: a course outside the school has no further questions. */
const SCRIPT: Readonly<Record<string, ScriptLine>> = {
  opening: { step: 0, shows: [], de: 'In fünf Minuten zur ersten Aufgabe: Das sind deine vier Schritte.', en: 'Your first problem is just five minutes away. Here are your four steps.' },
  home: { step: 0, shows: [['home', 'learn', 'press']], de: 'Auf der Startseite klickst du auf „Jetzt lernen“.', en: 'On the home page, select “Learn now”.' },
  terms: { step: 0, shows: [['terms', 'agree', 'press'], ['agreed', 'accept', 'press']], de: 'Beim ersten Mal setzt du ein Häkchen und akzeptierst die Nutzungsbedingungen.', en: 'The first time, you tick the box and accept the terms of use.' },
  course: { step: 1, shows: [['courses', 'course', 'press'], ['chosen', 'next', 'press']], de: 'Was möchtest du lernen? Wir nehmen Mathematik, und dann kommen noch drei kurze Fragen.', en: 'What would you like to learn? We’ll take Linear Algebra and select “Continue”.' },
  questions: { step: 1, shows: [['question-1', 'answer', 'press'], ['question-2', 'answer', 'press'], ['question-3', 'answer', 'press']], de: 'Welcher Kurs passt zu dir? In welchem Bundesland lernst du? G8 oder G9? Fertig ist dein Kurs!' },
  id: { step: 1, shows: [['id', 'save', 'ring'], ['id', 'on', 'press']], de: 'Nur mit deiner SkillPilot-ID geht es später weiter. Bewahre sie gut auf!', en: 'You’ll need your SkillPilot ID to pick up where you left off. Keep it safe!' },
  coach: { step: 2, shows: [['coach', 'setup', 'press']], de: 'Jetzt kommt dein Coach. Das Plugin richtest du nur einmal ein.', en: 'Now for your coach. You only need to set up the plugin once.' },
  marketplace: { step: 2, shows: [['claude-marketplace', 'here', 'press']], de: 'In Claude fügst du den SkillPilot-Marketplace hinzu.', en: 'Open Claude and add the SkillPilot Marketplace.' },
  connector: { step: 2, shows: [['claude-connector', 'here', 'ring']], de: 'Dann fügst du den SkillPilot Coach hinzu und verbindest ihn. „Verbunden“ heißt: Alles ist bereit.', en: 'Then add the SkillPilot Coach and connect it. Once it says “Connected”, you’re all set.' },
  back: { step: 3, shows: [['coach', 'start', 'press']], de: 'Zurück bei SkillPilot startest du das Lernen mit Claude.', en: 'Back in SkillPilot, select “Start learning with Claude”.' },
  message: { step: 3, shows: [['claude-start-message', 'here', 'press']], de: 'Die Startnachricht steht schon im Chat. Du prüfst sie und schickst sie ab.', en: 'Your start message is already in the chat. Check it, then send it.' },
  problem: { step: 3, shows: [['chat-1', 'here', 'look']], de: 'Nach einer kurzen Einführung stellt dir dein Coach die erste Aufgabe.', en: 'After a short introduction, your coach gives you the first problem.' },
  answer: { step: 3, shows: [['chat-2', 'here', 'look']], de: 'Du antwortest mit eigenen Worten. Und wenn du dich mal irrst, erklärt es dir dein Coach.', en: 'Type your answer. A mistake is no problem: your coach explains it.' },
  saved: { step: 3, shows: [['chat-3', 'here', 'look']], de: 'Sobald du es kannst, ist dein Lernziel gespeichert. Und weiter geht’s!', en: 'Once you can do it, your progress is saved. On to the next one!' },
  ending: { step: 3, shows: [], de: 'Und jetzt du!', en: 'Now it’s your turn!' },
}

/** One picture of the film with its moments in seconds. */
export interface Act {
  shot: string; step: number; place: readonly number[]; how: Showing[2]
  /** The picture appears, the camera has arrived at the place, the place is pressed or has been seen, and the camera goes on. */
  shown: number; arrives: number; presses: number; leaves: number
}
/** A line stays as long as it is spoken, and as long as the eye needs for its pictures. After the way to the next step it needs a moment more. */
const LOOKING = 2, LANDING = 1

/** All moments of the film in one language. */
function timelineOf(language: LabelLanguage) {
  const shots: Readonly<Record<string, Readonly<Record<string, readonly number[]>>>> = SHOTS[language]
  const spoken: Readonly<Record<string, number>> = VOICE_SECONDS[language], lines: Record<string, FilmLine> = {}, acts: Act[] = [], scenes = [0]
  let time = .1
  for (const [name, { [language]: text, shows, step }] of Object.entries(SCRIPT)) {
    if (!text) continue
    const before = acts[acts.length - 1], turns = step >= scenes.length
    if (turns) scenes.push(before.leaves)
    const at = time + (turns ? 1 : .5), landing = turns || !before ? LANDING : 0, needed = Math.max(1, shows.length) * LOOKING + landing, until = at + Math.max(spoken[name], needed), pace = (until - at) / needed
    lines[name] = { at, until, who: 'narrator', text }
    let begin = at
    shows.forEach(([shot, place, how], index) => {
      const lands = index ? 0 : landing, span = (LOOKING + lands) * pace, presses = begin + span - (how === 'press' ? .5 : .1)
      acts.push({ shot, step, place: shots[shot][place], how, shown: lands ? 0 : acts[acts.length - 1].leaves, arrives: begin + (lands || Math.min(1.1, span * .4)), presses, leaves: presses + (how === 'press' ? .32 : .1) })
      begin += span
    })
    time = until
  }
  return { lines, acts, scenes, end: time + 1.4 }
}
export const QUICKSTART_TIMELINES = { de: timelineOf('de'), en: timelineOf('en') }

const day = (language: LabelLanguage) => new Date(`${TAKEN[language]}T12:00`).toLocaleDateString(language === 'de' ? 'de-DE' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })
const length = (language: LabelLanguage) => Math.round(QUICKSTART_TIMELINES[language].end / 10) * 10
export const QUICKSTART_COPY: Readonly<Record<LabelLanguage, FilmCopy>> = {
  de: {
    ...FILM_COPY.de, open: `Film ansehen · ${length('de')} Sek.`,
    title: '5-Minuten-Quickstart', origin: `Echte Seiten, Stand ${day('de')} · Chat aus einer Testsitzung, gekürzt · KI-Stimme`,
    scenes: ['Auf der Startseite beginnen', 'Kurs wählen', 'Coach einrichten', 'Erste Aufgabe lösen'], path: 'Zu den Schritten',
  },
  en: {
    ...FILM_COPY.en, open: `Watch the film · ${length('en')} sec`,
    title: '5-minute quickstart', origin: `Real pages, ${day('en')} · Chat from a test session, shortened · AI voice`,
    scenes: ['Start on the home page', 'Choose your course', 'Set up your coach', 'Solve your first problem'], path: 'Go to the steps',
  },
}
