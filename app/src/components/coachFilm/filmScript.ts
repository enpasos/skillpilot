import type { LabelLanguage } from '../../utils/filterLabels'

export type FilmSpeaker = 'narrator' | 'mia' | 'coach'
export interface FilmLine { at: number; until: number; who: FilmSpeaker; de: string; en: string }

/**
 * The film shows a real conversation with the coach, shortened. Every picture takes its moment from the line that is
 * spoken with it, so a voice that needs more time moves the picture too.
 */
export const LINES = {
  opening: { at: .8, until: 5.2, who: 'narrator', de: 'Mia frischt Mathe auf. Ihr nächster Schritt: die Nullstelle einer Geraden.', en: 'Mia is brushing up her maths. Her next step: the zero of a straight line.' },
  tries: { at: 6.6, until: 9.6, who: 'mia', de: 'Nullstelle … also null einsetzen.', en: 'The zero … so I put in zero.' },
  finished: { at: 10, until: 12.8, who: 'mia', de: 'Minus zwölf. Fertig!', en: 'Minus twelve. Done!' },
  asks: { at: 14.7, until: 16.1, who: 'mia', de: 'Stimmt das so?', en: 'Is this right?' },
  notYet: { at: 17.6, until: 23.6, who: 'coach', de: 'Noch nicht ganz. Richtig gerechnet hast du. Du hast damit nur eine andere Frage beantwortet.', en: 'Not quite yet. Your calculation is right. You have just answered a different question.' },
  point: { at: 25.6, until: 30, who: 'coach', de: 'Du hast x gleich null gesetzt. Das ist dieser Punkt, auf der y-Achse.', en: 'You set x equal to zero. That is this point, on the y-axis.' },
  value: { at: 30.3, until: 34, who: 'coach', de: 'Bei der Nullstelle ist aber der Funktionswert null.', en: 'At the zero, though, the value of the function is zero.' },
  aha: { at: 35.2, until: 41.6, who: 'mia', de: 'Ach so! Ich suche die Stelle, wo die Gerade die x-Achse trifft!', en: 'Oh, I see! I’m looking for the place where the line meets the x-axis!' },
  again: { at: 44, until: 51.2, who: 'mia', de: 'Drei x minus zwölf gleich null. Plus zwölf, durch drei: x ist vier!', en: 'Three x minus twelve equals zero. Plus twelve, divided by three: x is four!' },
  right: { at: 52.2, until: 56.8, who: 'coach', de: 'Ja, stimmt! Jetzt fehlt noch eine Aufgabe ohne meine Hilfe.', en: 'Yes, that’s right! Now for one more problem, without my help.' },
  credit: { at: 58.6, until: 62.8, who: 'coach', de: '27 Euro Guthaben, jede Minute kostet 18 Cent.', en: '27 euros of credit, and every minute costs 18 cents.' },
  alina: { at: 63, until: 67.4, who: 'coach', de: 'Alina sagt: „Die Nullstelle ist 27.“ Was verwechselt sie?', en: 'Alina says: “The zero is 27.” What is she mixing up?' },
  mistake: { at: 68.2, until: 72, who: 'mia', de: 'Ha, das ist ja genau mein Fehler! 27 ist der Anfang.', en: 'Ha, that’s exactly my mistake! 27 is the start.' },
  empty: { at: 72.3, until: 76.6, who: 'mia', de: 'Leer ist das Guthaben nach 150 Minuten.', en: 'The credit runs out after 150 minutes.' },
  saved: { at: 78.8, until: 82.4, who: 'coach', de: 'Alles richtig, und ganz allein gelöst! Das Lernziel ist gespeichert.', en: 'All correct, and solved all on your own! The goal is saved.' },
  next: { at: 82.8, until: 85, who: 'coach', de: 'Weiter geht es mit Schnittpunkten.', en: 'Next up: intersections.' },
  bringItOn: { at: 85.5, until: 87.2, who: 'mia', de: 'Her damit!', en: 'Bring it on!' },
  ending: { at: 88.2, until: 91.4, who: 'narrator', de: 'Und welcher Schritt ist deiner?', en: 'And which step is yours?' },
} as const satisfies Readonly<Record<string, FilmLine>>

export type FilmLineName = keyof typeof LINES
export const SCRIPT = Object.entries(LINES) as [FilmLineName, FilmLine][]
/** These two lines stand in the chat that the film shows. */
export const IN_CHAT: ReadonlySet<FilmLineName> = new Set(['asks', 'notYet'])

/** Where the six scenes begin, and where the film ends. */
export const SCENES = [0, LINES.finished.until + .3, LINES.notYet.until, LINES.again.at - .8, LINES.right.until - 1.4, LINES.empty.until + .5] as const
export const FILM_END = LINES.ending.until + .6
export const sceneAt = (time: number) => SCENES.filter(start => time >= start).length - 1

interface FilmCopy {
  /** The button that opens the film. */
  open: string
  title: string; origin: string; scenes: readonly string[]
  play: string; pause: string; close: string; again: string; start: string; path: string; coach: string
}
export const FILM_COPY: Readonly<Record<LabelLanguage, FilmCopy>> = {
  de: {
    open: 'Echte Lernszene ansehen · 90 Sek.',
    title: 'Ach so!', origin: 'Nach einem echten Gespräch mit dem Coach, gekürzt',
    scenes: ['Mia rechnet los', 'Ein Foto genügt', 'Ach so!', 'Mia rechnet noch einmal', 'Alinas Fehler', 'Geschafft, und weiter'],
    play: 'Film abspielen', pause: 'Film anhalten', close: 'Film schließen', again: 'Noch einmal', start: 'Jetzt lernen', path: 'Diesen Weg ansehen', coach: 'Coach',
  },
  en: {
    open: 'Watch a real learning scene · 90 sec',
    title: 'Oh, I see!', origin: 'After a real conversation with the coach, abridged',
    scenes: ['Mia gets going', 'A photo is enough', 'Oh, I see!', 'Mia tries again', 'Alina’s mistake', 'Done, and on we go'],
    play: 'Play the film', pause: 'Pause the film', close: 'Close the film', again: 'Watch again', start: 'Learn now', path: 'See this path', coach: 'Coach',
  },
}

/** What is written on the paper. */
export const NOTES = {
  de: { wrong: 'Nullstelle: −12', aha: 'Ach so!', start: 'Anfang', empty: 'Nullstelle: 150', bike: 'f(x) = −0,18x + 27', alina: 'Die Nullstelle ist 27.', credit: (euros: number) => `${euros.toFixed(2).replace('.', ',')} €`, chat: 'Dein Coach' },
  en: { wrong: 'Zero: −12', aha: 'Oh, I see!', start: 'Start', empty: 'Zero: 150', bike: 'f(x) = −0.18x + 27', alina: 'The zero is 27.', credit: (euros: number) => `€${euros.toFixed(2)}`, chat: 'Your coach' },
} as const satisfies Readonly<Record<LabelLanguage, unknown>>
