import type { LabelLanguage } from './filterLabels'

/** The words of the way into learning. The start with a coach keeps its words in the locales, because the plugins name them. */
const DE = {
  path: { label: 'Dein Weg in drei Schritten', course: 'Kurs', id: 'SkillPilot-ID', coach: 'Lerncoach' },
  back: 'Zurück',
  next: 'Weiter',
  knownId: 'Ich habe schon eine ID',
  newId: 'Neue ID erstellen',
  createFailed: 'Die SkillPilot-ID konnte gerade nicht erstellt werden. Bitte versuche es erneut.',
  opening: 'Dein Lernstand wird geöffnet …',
  working: 'Dein Kurs wird eingerichtet …',
  /** The field for an ID on the first page. */
  known: { label: 'Schon eine SkillPilot-ID?', placeholder: 'SkillPilot-ID eingeben', file: 'Aus Datei laden', next: 'Weiterlernen' },
  courses: {
    title: 'Was möchtest du lernen?',
    text: '',
    school: 'Gymnasium',
    schoolText: 'ein Fach oder mehrere',
    university: 'Hochschule',
    universityText: 'ein Kurs',
    otherSubjects: 'Weitere Fächer',
    otherCurricula: 'Andere Curricula',
    learnWith: 'Damit lernen',
    gone: 'Dein bisheriges Curriculum gibt es nicht mehr. Wähle neu, deine Lernerfolge bleiben gespeichert.',
  },
  level: {
    title: 'Welcher Kurs passt zu dir?',
    text: '',
    answers: {
      seki: { title: 'Bis Klasse 10', text: 'Sekundarstufe I' },
      gk: { title: 'Grundkurs', text: 'Oberstufe, grundlegendes Niveau' },
      lk: { title: 'Leistungskurs', text: 'Oberstufe, erhöhtes Niveau' },
      CrossStage: { title: 'Alle Klassen bis zum Abitur', text: 'Sekundarstufe I und II zusammen' },
    },
  },
  jurisdiction: {
    title: 'In welchem Bundesland lernst du?',
    text: 'Davon hängt ab, welche Fächer und Themen es für dich gibt.',
    all: 'Der ganze Kurs, ohne ein bestimmtes Land',
  },
  durationModel: {
    title: 'G8 oder G9?',
    text: 'In deinem Bundesland gibt es beides.',
    answers: { G8: { title: 'Abitur nach 12 Jahren', text: 'G8' }, G9: { title: 'Abitur nach 13 Jahren', text: 'G9' } },
  },
  stage: {
    title: 'In welcher Stufe lernst du?',
    text: '',
    answers: {
      SekI: { title: 'Bis Klasse 10', text: 'Sekundarstufe I' },
      SekII: { title: 'Oberstufe', text: 'Sekundarstufe II' },
      CrossStage: { title: 'Alle Klassen bis zum Abitur', text: 'Sekundarstufe I und II zusammen' },
    },
  },
  subject: {
    title: 'Welche Fächer möchtest du lernen?',
    text: 'Du kannst auch mehrere wählen.',
    missing: (subjects: string, others: boolean) => `${subjects} gibt es für deine Auswahl noch nicht. ${others ? 'Mach ohne weiter oder wähle ein anderes Fach.' : 'Wähle ein anderes Fach oder geh einen Schritt zurück.'}`,
    unavailable: 'Für deine Auswahl noch nicht verfügbar:',
  },
  subjectProfile: {
    title: (subject: string) => `${subject}: Grundkurs oder Leistungskurs?`,
    text: '',
    answers: {
      GK: { title: 'Grundkurs', text: 'Grundlegendes Niveau' },
      LK: { title: 'Leistungskurs', text: 'Erhöhtes Niveau' },
      'GK+LK': { title: 'Grund- und Leistungskurs', text: 'Beide Niveaus zusammen' },
    },
  },
  levels: {
    title: 'Grundkurs oder Leistungskurs?',
    text: 'Wähle für jedes Fach.',
    answers: { GK: 'Grundkurs', LK: 'Leistungskurs', 'GK+LK': 'Beide' },
  },
  switch: {
    title: (curriculum?: string) => curriculum ? `Zu „${curriculum}“ wechseln?` : 'Curriculum wechseln?',
    text: 'Du lernst immer in einem Curriculum. Wenn du wechselst, geht diese Einrichtung verloren:',
    kept: 'Deine Lernerfolge und Lernpläne bleiben gespeichert.',
    confirm: 'Wechseln',
    stay: 'Nicht wechseln',
  },
  unopened: { title: 'Dein Lernstand lässt sich gerade nicht öffnen', again: 'Noch einmal versuchen' },
  closed: {
    title: 'Hier geht es nur mit einer neuen ID weiter',
    text: 'Diese SkillPilot-ID gehört zu einem alten Curriculum, das es nicht mehr gibt. Ihr Lernstand bleibt gespeichert, aber weiterlernen kannst du damit nicht.',
    restart: 'Neu beginnen',
    otherId: 'Andere ID eingeben',
  },
  key: {
    title: 'Das ist dein Schlüssel',
    text: 'Mit dieser SkillPilot-ID öffnest du deinen Lernstand. Bewahre sie gut auf: Ohne sie können wir ihn nicht wiederherstellen.',
    copy: 'Kopieren',
    copied: 'Kopiert',
    save: 'Geschützt speichern',
    next: 'Weiter zum Lerncoach',
    /** After „Neue ID erstellen“, when the course comes after the key. */
    newTitle: 'Deine neue SkillPilot-ID',
    toCourse: 'Weiter zur Kurswahl',
    present: 'Deine bisherige ID bleibt gültig. Bewahre sie auf, damit du zu ihr zurückkannst:',
    /** The browser remembers the present ID, and the new one is kept with the tab only. */
    presentStays: 'Deine bisherige ID bleibt gültig, und dieser Browser merkt sie sich weiter:',
  },
  id: {
    title: 'Weiterlernen mit deiner SkillPilot-ID',
    text: 'Mit ihr öffnest du deinen persönlichen Lernstand.',
    file: 'Oder lade deine geschützte ID-Datei:',
  },
  start: {
    course: 'Dein Kurs',
    /** What a click does with the course of the map that the learner comes from. */
    addSubject: 'Dazunehmen',
    switchCurriculum: 'Wechseln',
    changeCourse: 'Kurs ändern',
    change: 'Ändern',
    changes: { subject: 'Fächer', level: 'Niveau', levels: 'Niveaus', stage: 'Stufe', jurisdiction: 'Bundesland', courses: 'Anderes Curriculum', editor: 'Auswahl prüfen' },
    goal: 'Dein nächster Schritt',
    id: 'Deine SkillPilot-ID',
  },
}

const EN: typeof DE = {
  path: { label: 'Your way in three steps', course: 'Course', id: 'SkillPilot ID', coach: 'Learning coach' },
  back: 'Back',
  next: 'Continue',
  knownId: 'I already have an ID',
  newId: 'Create a new ID',
  createFailed: 'The SkillPilot ID could not be created right now. Please try again.',
  opening: 'Opening your learning state …',
  working: 'Setting up your course …',
  known: { label: 'Already have a SkillPilot ID?', placeholder: 'Enter SkillPilot ID', file: 'Load from file', next: 'Continue learning' },
  courses: {
    title: 'What would you like to learn?',
    text: '',
    school: 'Gymnasium',
    schoolText: 'German secondary school · one subject or several',
    university: 'University',
    universityText: 'one course',
    otherSubjects: 'More subjects',
    otherCurricula: 'Other curricula',
    learnWith: 'Learn with it',
    gone: 'Your curriculum is no longer available. Choose again. Your results stay saved.',
  },
  level: {
    title: 'Which course suits you?',
    text: '',
    answers: {
      seki: { title: 'Up to grade 10', text: 'Lower secondary level' },
      gk: { title: 'Basic course', text: 'Upper secondary level, basic requirements' },
      lk: { title: 'Advanced course', text: 'Upper secondary level, higher requirements' },
      CrossStage: { title: 'All grades up to the Abitur', text: 'Lower and upper secondary level together' },
    },
  },
  jurisdiction: {
    title: 'In which German state do you learn?',
    text: 'It decides which subjects and topics there are for you.',
    all: 'The whole course, without a particular state',
  },
  durationModel: {
    title: 'G8 or G9?',
    text: 'Your state has both.',
    answers: { G8: { title: 'Abitur after 12 years', text: 'G8' }, G9: { title: 'Abitur after 13 years', text: 'G9' } },
  },
  stage: {
    title: 'Which stage are you in?',
    text: '',
    answers: {
      SekI: { title: 'Up to grade 10', text: 'Lower secondary level' },
      SekII: { title: 'Upper secondary level', text: 'The years before the Abitur' },
      CrossStage: { title: 'All grades up to the Abitur', text: 'Lower and upper secondary level together' },
    },
  },
  subject: {
    title: 'Which subjects would you like to learn?',
    text: 'You can choose more than one.',
    missing: (subjects: string, others: boolean) => `There is no course in ${subjects} for your choice yet. ${others ? 'Continue without, or choose another subject.' : 'Choose another subject or go back one step.'}`,
    unavailable: 'Not available for your choice yet:',
  },
  subjectProfile: {
    title: (subject: string) => `${subject}: basic or advanced course?`,
    text: '',
    answers: {
      GK: { title: 'Basic course', text: 'Basic requirements' },
      LK: { title: 'Advanced course', text: 'Higher requirements' },
      'GK+LK': { title: 'Basic and advanced course', text: 'Both levels together' },
    },
  },
  levels: {
    title: 'Basic or advanced course?',
    text: 'Choose for each subject.',
    answers: { GK: 'Basic course', LK: 'Advanced course', 'GK+LK': 'Both' },
  },
  switch: {
    title: (curriculum?: string) => curriculum ? `Switch to “${curriculum}”?` : 'Switch the curriculum?',
    text: 'You always learn in one curriculum. If you switch, this setup is lost:',
    kept: 'Your results and learning plans stay saved.',
    confirm: 'Switch',
    stay: 'Do not switch',
  },
  unopened: { title: 'Your learning state cannot be opened right now', again: 'Try again' },
  closed: {
    title: 'You need a new ID to go on',
    text: 'This SkillPilot ID belongs to an earlier curriculum that no longer exists. Its learning state stays saved, but you cannot go on learning with it.',
    restart: 'Start anew',
    otherId: 'Enter another ID',
  },
  key: {
    title: 'This is your key',
    text: 'This SkillPilot ID opens your learning state. Keep it safe: without it, we cannot restore your learning state.',
    copy: 'Copy',
    copied: 'Copied',
    save: 'Save protected',
    next: 'Continue to the learning coach',
    newTitle: 'Your new SkillPilot ID',
    toCourse: 'Continue to the courses',
    present: 'Your present ID stays valid. Keep it, so that you can go back to it:',
    presentStays: 'Your present ID stays valid, and this browser goes on remembering it:',
  },
  id: {
    title: 'Continue with your SkillPilot ID',
    text: 'It opens your personal learning state.',
    file: 'Or load your protected ID file:',
  },
  start: {
    course: 'Your course',
    addSubject: 'Add',
    switchCurriculum: 'Switch',
    changeCourse: 'Change the course',
    change: 'Change',
    changes: { subject: 'Subjects', level: 'Level', levels: 'Levels', stage: 'Stage', jurisdiction: 'State', courses: 'Another curriculum', editor: 'Review choices' },
    goal: 'Your next step',
    id: 'Your SkillPilot ID',
  },
}

export type LearningStartCopy = typeof DE
export const getLearningStartCopy = (language: LabelLanguage): LearningStartCopy => language === 'en' ? EN : DE
