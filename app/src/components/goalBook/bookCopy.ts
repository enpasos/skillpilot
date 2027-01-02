import { landsOf, type Land, type Language } from '../../utils/goalBook'

const number = (value: number, language: Language) => value.toLocaleString(language === 'de' ? 'de-DE' : 'en-GB')

/** The federal states as they stand in a list and in a sentence of their own. */
const LAND_NAMES: Readonly<Record<Land, Readonly<Record<Language, string>>>> = {
  BW: { de: 'Baden-Württemberg', en: 'Baden-Württemberg' }, BY: { de: 'Bayern', en: 'Bavaria' }, BE: { de: 'Berlin', en: 'Berlin' },
  BB: { de: 'Brandenburg', en: 'Brandenburg' }, HB: { de: 'Bremen', en: 'Bremen' }, HH: { de: 'Hamburg', en: 'Hamburg' }, HE: { de: 'Hessen', en: 'Hesse' },
  MV: { de: 'Mecklenburg-Vorpommern', en: 'Mecklenburg-Western Pomerania' }, NI: { de: 'Niedersachsen', en: 'Lower Saxony' },
  NW: { de: 'Nordrhein-Westfalen', en: 'North Rhine-Westphalia' }, RP: { de: 'Rheinland-Pfalz', en: 'Rhineland-Palatinate' }, SL: { de: 'Saarland', en: 'Saarland' },
  SN: { de: 'Sachsen', en: 'Saxony' }, ST: { de: 'Sachsen-Anhalt', en: 'Saxony-Anhalt' }, SH: { de: 'Schleswig-Holstein', en: 'Schleswig-Holstein' }, TH: { de: 'Thüringen', en: 'Thuringia' },
}
export const landName = (land: Land, language: Language) => LAND_NAMES[land][language]

export const bookCopy = {
  de: {
    shelf: 'Lernzielbücher', eyebrow: 'Alles auf einen Blick',
    shelfText: 'Ein Buch für jedes Fach. Jeder Baustein beginnt mit einer Frage und endet mit einer Aufgabe. Dazwischen stehen die Lernziele, jedes mit einem Bild.',
    school: 'Gymnasium', university: 'Hochschule',
    extent: (from: string) => `${from} bis Abitur`, goals: (count: number) => `${number(count, 'de')} ${count === 1 ? 'Lernziel' : 'Lernziele'}`,
    blocks: (count: number) => `${number(count, 'de')} ${count === 1 ? 'Baustein' : 'Bausteine'}`, inBlocks: (goals: number, blocks: number) => `${number(goals, 'de')} Lernziele in ${number(blocks, 'de')} Bausteinen`,
    register: 'Teile des Buchs', search: 'Im Buch suchen', searchHint: 'Stichwort, zum Beispiel aus der nächsten Stunde', clear: 'Suche leeren',
    found: (count: number) => count === 0 ? 'Nichts gefunden. Versuch es mit einem anderen Wort.' : `${number(count, 'de')} Treffer`, moreFound: (count: number) => `Es gibt ${number(count, 'de')} weitere Treffer. Ein zweites Wort grenzt sie ein.`,
    kinds: ['Baustein', 'Lernziel', 'Aufgabe', 'Einstieg'], land: 'Bundesland', everyLand: 'Alle Bundesländer', notHere: (land: string) => `${land}: nicht im Lehrplan`,
    levels: { lk: 'Leistungskurs', x: 'Erweiterung' }, goesOn: '(Fortsetzung)', tasks: (count: number) => `${count} ${count === 1 ? 'Aufgabe' : 'Aufgaben'}`,
    extensions: 'Diese Themen gehören nicht zum gemeinsamen Kern.', chooseLand: 'Wähle oben dein Bundesland, dann siehst du, was dort im Lehrplan steht.', inLand: (land: string, blocks: number, of: number) => `${land}: ${number(blocks, 'de')} von ${number(of, 'de')} Bausteinen stehen im Lehrplan.`,
    abitur: 'Hier kommt nichts Neues dazu. Du löst Probleme, die du noch nicht kennst, und schreibst vollständige Abiturarbeiten.', pdf: (part: string) => `${part} als PDF`, pages: (pages: number, bytes: number) => `${pages} Seiten, ${number(Math.round(bytes / 1e5) / 10, 'de')} MB`,
    singleLands: 'Diese Lernziele stehen nur im Lehrplan einzelner Bundesländer. Sie gehören zu keinem Baustein des gemeinsamen Kurses.', idea: 'Die Idee', opens: 'Worum es hier geht', before: 'Das brauchst du vorher', after: 'Dafür brauchst du es später', goalsTitle: 'Das kannst du danach', singleTitle: 'Die Lernziele', taskTitle: 'Die Aufgabe am Ende', tasksTitle: 'Die Aufgaben', more: (count: number, goals: boolean) => `und ${count} weitere ${goals ? 'Lernziele' : 'Bausteine'}`,
    points: (points: number, pass: number) => `${number(points, 'de')} Punkte, bestanden ab ${number(pass, 'de')}`, readTask: 'Ganze Aufgabe lesen', closeTask: 'Aufgabe zuklappen',
    paper: (minutes: number, choose: number, of: number) => of === 1 ? `${minutes} Minuten` : `${minutes} Minuten, ${choose === of ? `${of} Aufgaben` : `du wählst ${choose} von ${of} Aufgaben`}`,
    enlarge: 'Bild vergrößern', shrink: 'Bild verkleinern', comic: 'Ideen-Comic', sheet: 'Blatt zum Ausdrucken',
    lectures: (from: string) => `Dazu bei ${from} (auf Englisch)`, practice: (from: string) => `Zum Üben am Ende des Kurses, bei ${from} (auf Englisch)`, lectureAt: (at: string) => `ab ${at}`,
    curriculum: (lands: number) => lands === 16 ? 'Im Lehrplan aller Bundesländer' : lands === 0 ? 'Ergänzung des gemeinsamen Kurses' : landsText(lands, 'de'), topic: 'über das Thema zugeordnet',
    noPassage: 'Ohne einzelne Fundstelle', goalId: 'Lernziel-ID', feedback: 'Rückmeldung geben', feedbackWorking: 'Einen Moment …', feedbackFailed: 'Das geht gerade nicht. Bitte versuch es später noch einmal.',
    previous: 'Zurück', next: 'Weiter', print: 'Seite drucken', learn: 'Mit dem Coach lernen',
    opening: 'Das Buch wird aufgeschlagen …', failed: 'Das Buch lässt sich gerade nicht öffnen.', retry: 'Noch einmal versuchen', missing: 'Diesen Baustein gibt es im Buch nicht.',
    paperBook: 'Lernzielbuch', contents: 'Inhalt', paperText: 'Jeder Baustein beginnt mit einer Frage und endet mit einer Aufgabe. Dazwischen stehen die Lernziele, jedes mit einem Bild.', online: 'Im Netz: skillpilot.com/lernzielbuch',
    about: 'Über dieses Buch', shared: 'Das Buch entsteht aus dem gemeinsamen Kurs für alle Bundesländer. Klassen und Halbjahre ordnen ihn nur zeitlich, dein Land kann anders einteilen.',
    solutions: 'Die Lösungen der Aufgaben stehen nicht im Buch, weil der Coach damit deinen Lösungsweg prüft.',
    licence: 'Du darfst das Buch kopieren, verändern und im Unterricht verwenden, auch kommerziell, wenn du die Quelle nennst und Änderungen kennzeichnest:', credit: (title: string) => `SkillPilot, Lernzielbuch ${title}, skillpilot.com/lernzielbuch`, licenceUrl: 'https://creativecommons.org/licenses/by/4.0/deed.de',
    scope: 'Das gilt für die Inhalte von SkillPilot. Amtliche Lehrpläne, Zitate und verlinktes Material behalten ihre eigenen Bedingungen.',
    pictures: 'Die Bilder sind mit KI erzeugt oder im Code gezeichnet und von SkillPilot kuratiert. Soweit an ihnen Rechte bestehen, gilt auch für sie CC BY 4.0.',
    linked: (from: string, licence: string) => `Die verlinkten Vorlesungen und Übungen stammen von ${from} (${licence}). Sie gehören nicht zu diesem Buch. SkillPilot ist nicht mit ${from} verbunden und wird nicht von dort unterstützt.`,
    review: 'Die Inhalte sind mit KI geprüft und können sich noch ändern. Fällt dir etwas auf, kannst du auf skillpilot.com bei jedem Lernziel eine Rückmeldung geben.',
    data: 'Die Lehrplandaten als JSON', legal: 'Lizenzhinweise', checked: 'Wie gut das Fach geprüft ist',
  },
  en: {
    shelf: 'Learning goal books', eyebrow: 'Everything at a glance',
    shelfText: 'One book for every subject. Every building block begins with a question and ends with a task. In between stand the learning goals, each with a picture.',
    school: 'Gymnasium (German secondary school)', university: 'University',
    extent: (from: string) => `${from} to the Abitur`, goals: (count: number) => `${number(count, 'en')} learning ${count === 1 ? 'goal' : 'goals'}`,
    blocks: (count: number) => `${number(count, 'en')} building ${count === 1 ? 'block' : 'blocks'}`, inBlocks: (goals: number, blocks: number) => `${number(goals, 'en')} learning goals in ${number(blocks, 'en')} building blocks`,
    register: 'Parts of the book', search: 'Search this book', searchHint: 'A word, perhaps from your next lesson', clear: 'Clear search',
    found: (count: number) => count === 0 ? 'Nothing found. Try another word.' : `${number(count, 'en')} ${count === 1 ? 'result' : 'results'}`, moreFound: (count: number) => `There are ${number(count, 'en')} more results. A second word narrows them down.`,
    kinds: ['Building block', 'Learning goal', 'Task', 'Opening'], land: 'Federal state', everyLand: 'All federal states', notHere: (land: string) => `${land}: not in the curriculum`,
    levels: { lk: 'Advanced course', x: 'Extension' }, goesOn: '(continued)', tasks: (count: number) => `${count} ${count === 1 ? 'task' : 'tasks'}`,
    extensions: 'These topics are not part of the shared core.', chooseLand: 'Choose your federal state above to see what its curriculum contains.', inLand: (land: string, blocks: number, of: number) => `${land}: ${number(blocks, 'en')} of ${number(of, 'en')} building blocks are in the curriculum.`,
    abitur: 'Nothing new is added here. You solve problems you have not met before and write complete Abitur papers.', pdf: (part: string) => `${part} as PDF`, pages: (pages: number, bytes: number) => `${pages} pages, ${number(Math.round(bytes / 1e5) / 10, 'en')} MB`,
    singleLands: 'These learning goals are only in the curriculum of single federal states. They belong to no building block of the shared course.', idea: 'The idea', opens: 'What this is about', before: 'What you need first', after: 'Where you will need it', goalsTitle: 'What you can do afterwards', singleTitle: 'The learning goals', taskTitle: 'The task at the end', tasksTitle: 'The tasks', more: (count: number, goals: boolean) => `and ${count} more ${goals ? 'learning goals' : 'building blocks'}`,
    points: (points: number, pass: number) => `${number(points, 'en')} marks, passed from ${number(pass, 'en')}`, readTask: 'Read the whole task', closeTask: 'Close the task',
    paper: (minutes: number, choose: number, of: number) => of === 1 ? `${minutes} minutes` : `${minutes} minutes, ${choose === of ? `${of} tasks` : `you choose ${choose} of ${of} tasks`}`,
    enlarge: 'Enlarge picture', shrink: 'Make picture smaller', comic: 'Idea comic', sheet: 'Sheet to print',
    lectures: (from: string) => `More at ${from}`, practice: (from: string) => `To practise at the end of the course, at ${from}`, lectureAt: (at: string) => `from ${at}`,
    curriculum: (lands: number) => lands === 16 ? 'In the curriculum of every federal state' : lands === 0 ? 'Added by the shared course' : landsText(lands, 'en'), topic: 'mapped through its topic',
    noPassage: 'Without a single passage', goalId: 'Learning goal ID', feedback: 'Give feedback', feedbackWorking: 'One moment …', feedbackFailed: 'This does not work right now. Please try again later.',
    previous: 'Back', next: 'Next', print: 'Print this page', learn: 'Learn with the coach',
    opening: 'Opening the book …', failed: 'The book cannot be opened right now.', retry: 'Try again', missing: 'The book has no such building block.',
    paperBook: 'Learning goal book', contents: 'Contents', paperText: 'Every building block begins with a question and ends with a task. In between stand the learning goals, each with a picture.', online: 'Online: skillpilot.com/lernzielbuch',
    about: 'About this book', shared: 'The book comes from the shared course for all German federal states. Years and half-years only order it in time; a state may divide it differently.',
    solutions: 'The solutions are not in the book, because the coach uses them to check how you solve a task.',
    licence: 'You may copy, change and teach with this book, also commercially, if you give credit and indicate changes:', credit: (title: string) => `SkillPilot, Learning goal book ${title}, skillpilot.com/lernzielbuch`, licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    scope: 'This applies to the content of SkillPilot. Official curricula, quotations and linked material keep their own conditions.',
    pictures: 'The pictures are generated with AI or drawn in code, and curated by SkillPilot. As far as rights exist in them, CC BY 4.0 applies to them as well.',
    linked: (from: string, licence: string) => `The linked lectures and exercises come from ${from} (${licence}). They are not part of this book. SkillPilot is not affiliated with or endorsed by ${from}.`,
    review: 'The content has been checked with AI and may still change. If something strikes you, you can give feedback at every learning goal on skillpilot.com.',
    data: 'The curriculum data as JSON', legal: 'Licensing notes', checked: 'How well the subject is checked',
  },
} as const

function landsText(count: number, language: Language) {
  return language === 'de' ? `Im Lehrplan von ${count} ${count === 1 ? 'Bundesland' : 'Bundesländern'}` : `In the curriculum of ${count} federal ${count === 1 ? 'state' : 'states'}`
}
export type BookCopy = typeof bookCopy[Language]
export const landCount = (bits: number) => landsOf(bits).length
