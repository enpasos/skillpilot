import type { LabelLanguage } from '../../utils/filterLabels'
import { VOICE_SECONDS } from './filmVoices'

export type FilmSpeaker = 'narrator' | 'mia' | 'coach'
interface ScriptLine {
  who: FilmSpeaker; de: string; en: string
  /** Seconds before the line, and how long its picture needs at least. */
  pause: number; least: number
}

/**
 * The film shows a conversation with the real coach, shortened; the words of the learner were written for it. The voices were recorded line by line, and every
 * picture takes its moment from the line that is spoken with it. So each language runs at its own pace.
 */
const SCRIPT = {
  opening: { pause: .7, least: 4, who: 'narrator', de: 'Mia frischt Mathe auf. Ihr nächster Schritt: die Nullstelle einer Geraden.', en: 'Mia is brushing up her maths. Her next step: the zero of a straight line.' },
  tries: { pause: 1, least: 2.4, who: 'mia', de: 'Nullstelle? Also null einsetzen!', en: 'The zero? So I put in zero!' },
  finished: { pause: .3, least: 1.6, who: 'mia', de: 'Minus zwölf. Fertig!', en: 'Minus twelve. Done!' },
  asks: { pause: 1.3, least: .8, who: 'mia', de: 'Stimmt das so?', en: 'Is this right?' },
  notYet: { pause: .9, least: 4.8, who: 'coach', de: 'Noch nicht ganz. Richtig gerechnet hast du! Du hast damit nur eine andere Frage beantwortet.', en: 'Not quite yet. Your calculation is right! You have just answered a different question.' },
  point: { pause: 1.2, least: 4, who: 'coach', de: 'Du hast x gleich null gesetzt. Das ist dieser Punkt, auf der y-Achse.', en: 'You set x equal to zero. That is this point, on the y-axis.' },
  value: { pause: .3, least: 2.8, who: 'coach', de: 'Bei der Nullstelle ist aber der Funktionswert null.', en: 'At the zero, though, the value of the function is zero.' },
  aha: { pause: 1, least: 4.8, who: 'mia', de: 'Ach so! Ich suche die Stelle, wo die Gerade die x-Achse trifft!', en: 'Oh, I see! I’m looking for the place where the line meets the x-axis!' },
  again: { pause: 1, least: 4.7, who: 'mia', de: 'Drei x minus zwölf gleich null. Plus zwölf, durch drei: x ist vier!', en: 'Three x minus twelve equals zero. Plus twelve, divided by three: x is four!' },
  right: { pause: .6, least: 3.6, who: 'coach', de: 'Ja, stimmt! Jetzt fehlt noch eine Aufgabe ohne meine Hilfe.', en: 'Yes, that’s right! Now for one more problem, without my help.' },
  credit: { pause: 1.2, least: 3.6, who: 'coach', de: '27 Euro Guthaben, jede Minute kostet 18 Cent.', en: '27 euros of credit, and every minute costs 18 cents.' },
  alina: { pause: .3, least: 3.8, who: 'coach', de: 'Alina sagt: „Die Nullstelle ist 27.“ Was verwechselt sie?', en: 'Alina says: “The zero is 27.” What is she mixing up?' },
  mistake: { pause: .6, least: 3.4, who: 'mia', de: 'Ha, das ist ja genau mein Fehler! 27 ist der Anfang.', en: 'Ha, that’s exactly my mistake! 27 is the start.' },
  empty: { pause: .3, least: 3, who: 'mia', de: 'Leer ist das Guthaben nach 150 Minuten.', en: 'The credit runs out after 150 minutes.' },
  saved: { pause: 1.2, least: 3.2, who: 'coach', de: 'Alles richtig, und ganz allein gelöst! Das Lernziel ist gespeichert.', en: 'All correct, and all on your own! Your progress is saved.' },
  next: { pause: .3, least: 1.5, who: 'coach', de: 'Weiter geht es mit Schnittpunkten!', en: 'Next up: intersections!' },
  bringItOn: { pause: .5, least: .8, who: 'mia', de: 'Her damit!', en: 'Bring it on!' },
  ending: { pause: 1.1, least: 1.6, who: 'narrator', de: 'Und welcher Schritt ist deiner?', en: 'And which step is yours?' },
} as const satisfies Readonly<Record<string, ScriptLine>>

export type FilmLineName = keyof typeof SCRIPT
export const LINE_NAMES = Object.keys(SCRIPT) as FilmLineName[]
/** These two lines stand in the chat that the film shows. */
export const IN_CHAT: ReadonlySet<FilmLineName> = new Set(['asks', 'notYet'])

export interface FilmLine { at: number; until: number; who: FilmSpeaker; text: string }
/** All moments of the film in one language, in seconds. */
function timelineOf(language: LabelLanguage) {
  let time = 0
  const lines = Object.fromEntries(LINE_NAMES.map(name => {
    const { pause, least, who, [language]: text } = SCRIPT[name], at = time + pause
    time = at + Math.max(least, VOICE_SECONDS[language][name])
    return [name, { at, until: time, who, text }]
  })) as Readonly<Record<FilmLineName, FilmLine>>
  /** The moment at which this part of a line has been spoken. */
  const inside = (name: FilmLineName, part: number) => lines[name].at + (lines[name].until - lines[name].at) * part
  const { tries, finished, notYet, point, value, aha, again, right, mistake, empty } = lines
  return {
    lines,
    /** Where the six scenes begin. */
    scenes: [0, finished.until + .2, notYet.until, again.at - .8, right.until - 1.3, empty.until + .4] as const,
    end: time + .9,
    moments: {
      opens: tries.at - 1.5, shot: finished.until + .3,
      axes: point.at - .5, drawn: point.at + .4, marked: Math.max(point.at + 1.6, inside('point', .5)), side: inside('point', .68),
      crossed: value.at + .6, noted: inside('value', .42), planeComes: value.until - .7, takeOff: aha.at + .5, landing: aha.until - 1.1,
      solved: inside('again', .92), leaving: right.until - 1.3, basket: right.until + 1, rideStart: inside('credit', .45),
      claimed: inside('alina', .35), begins: inside('mistake', .6), ride: mistake.until - .9, rideEnd: empty.until - .8,
    },
  }
}
export type FilmTimeline = ReturnType<typeof timelineOf>
export const TIMELINES: Readonly<Record<LabelLanguage, FilmTimeline>> = { de: timelineOf('de'), en: timelineOf('en') }

interface FilmCopy {
  /** The button that opens the film. */
  open: string
  title: string; origin: string; scenes: readonly string[]
  play: string; pause: string; close: string; soundOn: string; soundOff: string; again: string; start: string; path: string; coach: string
}
export const FILM_COPY: Readonly<Record<LabelLanguage, FilmCopy>> = {
  de: {
    open: 'Lernszene ansehen · 70 Sek.',
    title: 'Ach so!', origin: 'Nach einem Testgespräch mit dem echten Coach, gekürzt · KI-generierte Stimmen',
    scenes: ['Mia rechnet los', 'Ein Foto genügt', 'Ach so!', 'Mia rechnet noch einmal', 'Alinas Fehler', 'Geschafft, und weiter'],
    play: 'Film abspielen', pause: 'Film anhalten', close: 'Film schließen', soundOn: 'Ton einschalten', soundOff: 'Ton ausschalten', again: 'Noch einmal', start: 'Jetzt lernen', path: 'Diesen Weg ansehen', coach: 'Coach',
  },
  en: {
    open: 'Watch a learning scene · 70 sec',
    title: 'Oh, I see!', origin: 'After a test conversation with the real coach, abridged · AI-generated voices',
    scenes: ['Mia gets going', 'A photo is enough', 'Oh, I see!', 'Mia tries again', 'Alina’s mistake', 'Done, and on we go'],
    play: 'Play the film', pause: 'Pause the film', close: 'Close the film', soundOn: 'Turn the sound on', soundOff: 'Turn the sound off', again: 'Watch again', start: 'Learn now', path: 'See this path', coach: 'Coach',
  },
}

/** What is written on the paper. */
export const NOTES = {
  de: { wrong: 'Nullstelle: −12', aha: 'Ach so!', start: 'Anfang', empty: 'Nullstelle: 150', bike: 'f(x) = −0,18x + 27', alina: 'Die Nullstelle ist 27.', credit: (euros: number) => `${euros.toFixed(2).replace('.', ',')} €`, chat: 'Dein Coach' },
  en: { wrong: 'Zero: −12', aha: 'Oh, I see!', start: 'Start', empty: 'Zero: 150', bike: 'f(x) = −0.18x + 27', alina: 'The zero is 27.', credit: (euros: number) => `€${euros.toFixed(2)}`, chat: 'Your coach' },
} as const satisfies Readonly<Record<LabelLanguage, unknown>>
