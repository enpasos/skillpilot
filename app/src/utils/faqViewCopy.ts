import { getGeminiV1Copy } from '../coachVariants/geminiV1/copy'
import { chatGptDirectoryUrl, chatGptSetupPath } from '../coachVariants/openAiMcp/directory'
import { de } from '../locales/de'
import { en } from '../locales/en'
import { getCurriculaViewCopy } from './curriculaViewCopy'
import { getPersonalCurriculumSetupCopy } from './curriculumSetupCopy'
import type { LabelLanguage } from './filterLabels'
import { getLearnerDataManagementCopy } from './learnerDataManagementCopy'
import { getLearnerViewCopy } from './learnerViewCopy'
import { getLearningStartCopy } from './learningStartCopy'
import { getPublicLandingCopy } from './publicLandingCopy'
import { PUBLIC_LEARNING_MAP_PATH, startPageCourses } from './publicLearningMap'
import { SKILLPILOT_ID_FILE_NAME } from './skillpilotIdFile'

/** `to` is a page of SkillPilot, `href` any other address. */
export type FaqLink = { label: string } & ({ to: string } | { href: string })
/** A point of a list. Its lead says what it is about. */
export interface FaqPoint { lead?: string; text: string }

export interface FaqQuestionCopy {
  /** The address of the answer, such as /faq#cost. It stays when the words change. */
  id: string
  question: string
  /** Paragraphs and lists in the order of reading. */
  answer: readonly (string | readonly FaqPoint[])[]
  links?: readonly FaqLink[]
}

export type FaqSectionId = 'about' | 'start' | 'coach' | 'learning' | 'data' | 'teaching'
export interface FaqSectionCopy { id: FaqSectionId; title: string; questions: readonly FaqQuestionCopy[] }

export interface FaqViewCopy {
  title: string
  subtitle: string
  /** The day on which all answers were last compared with SkillPilot and with the rules of the providers. */
  reviewedLabel: string
  topicsLabel: string
  /** Questions beside the title, each with the way to its answer. */
  shortcutsLabel: string
  shortcuts: readonly string[]
  sections: readonly FaqSectionCopy[]
  contact: { title: string; text: string; address: string }
}

const SUPPORT = 'support@skillpilot.com'
/** The file of a backed-up learning record begins like this (`handleExport` in LearnerView.tsx). */
const LEARNER_FILE_NAME = 'learner_data_'
const CLAUDE_PRICES = 'https://claude.com/pricing'
const MAIL: FaqLink = { label: SUPPORT, href: `mailto:${SUPPORT}` }
/** The package-consumer edition has no courses, comics, goal books and films of its own. */
const IN_PUBLIC_EDITION = import.meta.env?.MODE !== 'package-consumer'
const publicly = <Item>(...items: Item[]): Item[] => IN_PUBLIC_EDITION ? items : []

/** The names of buttons and pages come from the pages themselves, so no answer names a button that is called differently by now. */
const namesOf = (language: LabelLanguage) => {
  const { login } = (language === 'en' ? en : de).startPage, { learning, teaching, footer } = getPublicLandingCopy(language)
  const start = getLearningStartCopy(language), curricula = getCurriculaViewCopy(language), setup = getPersonalCurriculumSetupCopy(language)
  const coursesOf = (level: 'school' | 'university') => startPageCourses(language).filter(course => course.level === level).map(({ name }) => name).join(', ')
  return {
    learn: learning.primaryAction, quickstart: learning.quickstartAction, compare: learning.access.compareAction,
    enterId: start.known.label, loadId: start.known.file, continueLearning: start.known.next, saveId: start.key.save, keptInBrowser: login.idRetention.convenientTitle,
    otherCourses: start.start.others, switchCourse: start.start.switchCurriculum,
    claudeCoach: login.claudeBetaTitle, setUpPlugin: login.claudeConnect, startClaude: login.claudeStart, startChatGpt: login.chatGptDesktop.start, gemini: getGeminiV1Copy(language).title,
    openCockpit: login.cockpitButton, outline: getLearnerViewCopy(language).outlineHeading, autopilot: setup.autoPilotTitle, byPlan: setup.followLearningPlansTitle, data: getLearnerDataManagementCopy(language).openAction,
    levels: curricula.levelsTitle, feedbackSteps: curricula.feedbackSteps, giveFeedback: curricula.feedbackSteps[2],
    privacy: footer.privacy, teaching, directory: login.chatGptDirectory, directoryChat: login.chatGptMobileTest,
    school: coursesOf('school'), university: coursesOf('university'),
  }
}

const D = namesOf('de')
const germanCopy: FaqViewCopy = {
  title: 'Häufige Fragen zu SkillPilot',
  subtitle: 'Kurze Antworten für Lernende, Eltern und Lehrkräfte.',
  reviewedLabel: 'Stand: 2. Januar 2027',
  topicsLabel: 'Themen',
  shortcutsLabel: 'Direkt zur Antwort',
  shortcuts: ['why-not-just-ai', 'next-test', 'cost', 'under-18', 'curriculum'],
  sections: [
    {
      id: 'about',
      title: 'SkillPilot kennenlernen',
      questions: [
        {
          id: 'what-is-skillpilot',
          question: 'Was ist SkillPilot?',
          answer: [
            'SkillPilot ist deine Lernkarte mit KI-Coach. Wie eine Landkarte zeigt sie dir alle Lernziele eines Kurses und die Wege dorthin. Jeder Schritt baut auf dem auf, was du schon kannst.',
            'Du lernst im Chat: Dein Coach erklärt, stellt dir Aufgaben und sieht sich deine Lösungen an. SkillPilot merkt sich, was du kannst. So weißt du immer, was als Nächstes kommt.',
          ],
          links: publicly({ label: 'Lernszene mit dem Coach ansehen', to: '/coaching/de' }),
        },
        {
          id: 'why-not-just-ai',
          question: 'Warum nicht einfach eine KI fragen?',
          answer: ['Ein KI-Chat allein weiß nicht, was du schon kannst und was als Nächstes dran ist. SkillPilot gibt dem Coach dein Lernziel, deinen Lernstand und passende Erklärungen und Aufgaben mit. Und es merkt sich dein Ergebnis, auch für den nächsten Chat.'],
        },
        ...publicly<FaqQuestionCopy>({
          id: 'courses',
          question: 'Welche Kurse gibt es?',
          answer: [
            [
              { lead: 'Gymnasium', text: `${D.school}. Jedes Fach geht bis zum Abitur, in der Oberstufe als Grundkurs oder Leistungskurs.` },
              { lead: 'Hochschule', text: `${D.university}.` },
            ],
            'Die Lernkarte jedes Kurses kannst du ohne Anmeldung ansehen. Weitere Fächer, Schulformen und Studiengänge sind im Aufbau.',
            'Dein Coach beginnt in der Sprache, die du auf SkillPilot gewählt hast: Deutsch oder Englisch. Du kannst ihn bitten, in einer anderen weiterzumachen.',
          ],
          links: [{ label: 'Lernkarte erkunden', to: PUBLIC_LEARNING_MAP_PATH }],
        }),
        {
          id: 'curriculum',
          question: 'Passt der Kurs zu meinem Lehrplan?',
          answer: [
            'Grundlage der Kurse am Gymnasium sind die amtlichen Lehrpläne der Bundesländer. Du gibst dein Bundesland an, und davon hängt ab, welche Themen es für dich gibt. Dazu kommen Zwischenschritte, die du brauchst, um von einem Thema zum nächsten zu kommen.',
            'Gibt es dein Fach für dein Bundesland noch nicht, kannst du den ganzen Kurs ohne ein bestimmtes Land wählen. SkillPilot ist kein amtliches Angebot: Was in deiner Prüfung drankommt, sagt dir deine Schule.',
          ],
        },
        ...publicly<FaqQuestionCopy>({
          id: 'quality',
          question: 'Wie gut sind die Inhalte geprüft?',
          answer: [
            'Die Stufen M0 bis M9 zeigen, wie weit ein Kurs geprüft ist. M9 ist die höchste. Dabei geht es zum Beispiel darum, ob die Lernziele fachlich stimmen, ob ihre Reihenfolge aufgeht und ob der Weg im Chat mit dem Coach funktioniert.',
            'Die meisten dieser Prüfungen machen KI-Modelle. Wer ein Stück gebaut hat, prüft es nicht selbst. Ob du damit gut lernst, zeigt erst die Praxis. Deshalb ist SkillPilot noch in der Beta, und deine Rückmeldung zählt.',
          ],
          links: [{ label: D.levels, to: '/curricula#levels' }],
        }),
        {
          id: 'cost',
          question: 'Was kostet SkillPilot?',
          answer: [
            'SkillPilot ist kostenlos. Dazu kommt, was dein KI-Anbieter verlangt:',
            [
              { lead: 'Claude', text: 'Du brauchst das Abo Claude Pro. Es kostet laut Anthropic 20 US-Dollar im Monat plus Steuern, bei jährlicher Zahlung weniger. Kostenlose Claude-Konten haben wir noch nicht geprüft.' },
              chatGptDirectoryUrl
                ? { lead: 'ChatGPT', text: 'Das hängt von deinem Konto ab. Es muss das Plugin SkillPilot Coach unterstützen.' }
                : { lead: 'ChatGPT Desktop', text: 'Das hängt von deinem Konto ab. In der App muss es unter „Plugins“ und dann „Hinzufügen“ den Punkt „Marketplace hinzufügen“ geben.' },
            ],
          ],
          links: [{ label: 'Preise von Anthropic', href: CLAUDE_PRICES }],
        },
      ],
    },
    {
      id: 'start',
      title: 'Loslegen',
      questions: [
        {
          id: 'requirements',
          question: 'Was brauche ich zum Lernen?',
          answer: [
            'Papier, Stift und einen KI-Coach. Zurzeit gibt es zwei Wege, beide in der Beta:',
            [
              { lead: 'Claude', text: 'mit dem Abo Claude Pro, ab 18 Jahren. Du lernst im Browser oder in der Claude-App, auch am Handy.' },
              chatGptDirectoryUrl
                ? { lead: 'ChatGPT', text: 'mit dem Plugin SkillPilot Coach, ab 13 Jahren und unter 18 mit Zustimmung deiner Eltern. Dein Konto muss das Plugin unterstützen.' }
                : { lead: 'ChatGPT Desktop', text: 'in der App für Windows, ab 13 Jahren und unter 18 mit Zustimmung deiner Eltern. Dein Konto muss dort einen Marketplace hinzufügen können.' },
            ],
          ],
          links: [{ label: D.compare, to: '/faq/coach-setup' }],
        },
        {
          id: 'under-18',
          question: 'Ich bin noch keine 18. Kann ich mitmachen?',
          answer: [
            `Ja, ab 13 Jahren mit ${chatGptDirectoryUrl ? 'ChatGPT' : 'ChatGPT Desktop auf einem Windows-Computer'}. In manchen Ländern musst du dafür älter sein. Deine Eltern oder Sorgeberechtigten müssen zustimmen, für SkillPilot und für ChatGPT.`,
            'Claude geht erst ab 18. Das schreibt Anthropic vor. Weder die Zustimmung noch das Konto deiner Eltern ändert daran etwas.',
            ...publicly('Die Lernkarte jedes Kurses, die Ideen-Comics und die Lernzielbücher kannst du in jedem Alter ohne Anmeldung ansehen.'),
          ],
        },
        {
          id: 'first-steps',
          question: 'Wie fange ich an?',
          answer: [`Wähle „${D.learn}“. Du suchst deinen Kurs aus, bekommst deine SkillPilot-ID und richtest einmal deinen Coach ein. Dann startest du das Lernen und sendest im Chat die vorbereitete Startnachricht ab. Nach einer kurzen Einführung bekommst du deine erste Aufgabe.`],
          links: [{ label: `${D.quickstart} mit Bildern`, to: '/quickstart/de' }],
        },
        {
          id: 'skillpilot-id',
          question: 'Was ist die SkillPilot-ID?',
          answer: [
            'Sie ist dein Schlüssel: Mit ihr öffnest du deinen Lernstand auf jedem Gerät. Ein Konto mit Namen oder E-Mail-Adresse brauchst du bei uns nicht.',
            `Sichere sie gleich am Anfang. Mit „${D.saveId}“ lädst du sie als Datei mit Passwort herunter. Oder du kopierst sie an einen sicheren Ort, zum Beispiel in deinen Passwortmanager.`,
            `Beim nächsten Besuch wählst du wieder „${D.learn}“. Unter „${D.enterId}“ trägst du die ID ein oder wählst „${D.loadId}“, und dann „${D.continueLearning}“.`,
          ],
        },
        {
          id: 'lost-id',
          question: 'Ich habe meine SkillPilot-ID verloren. Was nun?',
          answer: [
            `Ist dein SkillPilot-Tab noch offen? Dann bleib darin. Sonst öffne „${D.learn}“ in dem Browser, mit dem du gelernt hast: Hast du dort „${D.keptInBrowser}“ gewählt, kennt er die ID noch. Das Cockpit zeigt sie dir unter „${D.data}“.`,
            `Suche auch in deinem Passwortmanager und in deinen Downloads nach der Datei „${SKILLPILOT_ID_FILE_NAME}“.`,
            `Hast du deinen Lernstand einmal als Datei gesichert? Im Namen dieser Datei steht deine ID, gleich nach „${LEARNER_FILE_NAME}“.`,
            'Findest du die ID nicht, können wir deinen Lernstand nicht wiederherstellen. Wir wissen nicht, wem eine ID gehört. Du kannst jederzeit mit einer neuen ID beginnen.',
          ],
        },
        {
          id: 'change-course',
          question: 'Kann ich meinen Kurs später ändern?',
          answer: [
            `Ja. Unter „${D.learn}“ kannst du Fächer, Niveau oder Bundesland ändern oder einen anderen Kurs wählen. Deine Ergebnisse bleiben gespeichert.`,
            `Einen Kurs, den du schon eingerichtet hast, findest du unter „${D.otherCourses}“. Mit „${D.switchCourse}“ holst du ihn zurück. Nur was gerade läuft, zum Beispiel eine Prüfung, endet mit dem Wechsel.`,
          ],
        },
      ],
    },
    {
      id: 'coach',
      title: 'Claude und ChatGPT',
      questions: [
        {
          id: 'claude',
          question: 'Wie richte ich Claude ein?',
          answer: [
            `Das machst du einmal im Browser: Wähle beim Lernstart „${D.claudeCoach}“ und dann „${D.setUpPlugin}“. Die Anleitung führt dich Schritt für Schritt. Lass dabei „Automatisch synchronisieren“ eingeschaltet, dann holt sich Claude neue Versionen selbst.`,
            `Geh danach zurück zu SkillPilot, wähle „${D.startClaude}“ und sende im Chat die vorbereitete Startnachricht ab. Lernen kannst du mit demselben Claude-Konto im Browser oder in der Claude-App.`,
          ],
          links: [{ label: 'Anleitung für Claude', to: '/plugins#claude-plugin' }],
        },
        chatGptDirectoryUrl ? {
          id: 'chatgpt',
          question: 'Wie richte ich ChatGPT ein?',
          answer: [
            D.directory.guide,
            `Danach wählst du „${D.directory.start}“, „${D.directoryChat.copy}“ und „${D.directoryChat.openChat}“. ${D.directoryChat.send}`,
          ],
          links: [{ label: D.directory.openSetup, to: chatGptSetupPath }, { label: 'Windows-Beta von ChatGPT Desktop', to: '/plugins#chatgpt-desktop' }],
        } : {
          id: 'chatgpt',
          question: 'Wie richte ich ChatGPT Desktop ein?',
          answer: [
            'Das machst du einmal in der ChatGPT-App für Windows, unter „Plugins“. Die Anleitung unten führt dich durch das Hinzufügen, Aktivieren und Anmelden. Fehlt dort unter „Hinzufügen“ der Punkt „Marketplace hinzufügen“, unterstützt dein Konto diesen Weg noch nicht. Neue Versionen holst du an derselben Stelle selbst.',
            `Wähle dann in SkillPilot „${D.startChatGpt}“. In der App öffnet sich ein neuer Chat mit deiner Startnachricht. Stell ihn vor dem Absenden auf „Codex“ („Modus wechseln“ → „Codex“). Wähle „Dieser Computer“ und ein lokales Projekt, zum Beispiel einen leeren Ordner.`,
            'Für den Browser und die Handy-App von ChatGPT gibt es den Coach noch nicht.',
          ],
          links: [{ label: 'Anleitung für ChatGPT Desktop', to: '/plugins#chatgpt-desktop' }, { label: 'Hilfe, wenn der Knopf zum Anmelden fehlt', to: '/quickstart/de#mit-chatgpt-desktop-lernen-beta' }],
        },
        {
          id: 'gemini',
          question: 'Kann ich mit Gemini lernen?',
          answer: [`Noch nicht. „${D.gemini}“ steht zwar in der Auswahl, funktioniert aber nur mit einem eigens eingerichteten Testzugang. Einen öffentlichen Zugang gibt es nicht.`],
          links: [{ label: 'Voraussetzungen für den Test', to: '/plugins#gemini' }],
        },
        {
          id: 'no-connection',
          question: 'Der Coach kommt nicht an meinen Lernstand. Was hilft?',
          answer: [
            [
              { text: `Ist deine Startnachricht älter als 23 Stunden? Hol dir in SkillPilot unter „${D.learn}“ eine neue und sende sie ab.` },
              { text: 'Ist das Plugin SkillPilot Coach eingeschaltet und verbunden? Das siehst du bei deinem KI-Anbieter unter „Plugins“.' },
              { text: 'Passt die Startnachricht zum Anbieter? Eine Nachricht für Claude funktioniert in ChatGPT nicht.' },
              ...(chatGptDirectoryUrl ? [] : [{ text: 'Steht der Chat in ChatGPT Desktop auf „Codex“?' }]),
            ],
            'Hilft das nicht, schreib uns, was du siehst. Lass deine Startnachricht dabei weg.',
          ],
          links: [MAIL],
        },
        {
          id: 'voice-display',
          question: 'Im Voice Mode fehlen Bilder, Karten oder Formeln. Was hilft?',
          answer: [
            [
              { lead: 'Bild oder Karteikarte in Claude', text: 'Schalte Voice Mode aus und lade denselben Chat neu. Sobald du das Bild oder die Karte siehst, kannst du Voice Mode wieder einschalten.' },
              { lead: 'Formel in Claude', text: 'Steht sie als Rohtext mit Dollarzeichen und Backslashes da, schalte Voice Mode kurz aus und wieder ein. Den Fehler haben wir Anthropic gemeldet.' },
              { lead: 'Karteikarten in ChatGPT Desktop', text: 'Sie verschwinden, während der Coach spricht. Übe sie mit ausgeschaltetem Voice Mode. Was du schon bewertet hast, bleibt gespeichert.' },
            ],
            'Bleibt es dabei, lerne im Textchat weiter.',
          ],
        },
      ],
    },
    {
      id: 'learning',
      title: 'Mit dem Coach lernen',
      questions: [
        {
          id: 'next-test',
          question: 'Wie lerne ich für die nächste Klassenarbeit?',
          answer: [
            'Mach das Thema zu deinem Lernfokus. Dann kommen deine Lernziele von dort, auch wenn du die Themen davor noch nicht gelernt hast.',
            [
              { lead: 'Im Chat', text: 'Nenn dein Thema: „Ich schreibe bald eine Klausur über elektrische Felder.“ In Claude zeigt dir der Coach, was dazu in deinem Kurs steht, und du wählst. In ChatGPT frag: „Ich möchte meinen Lernfokus ändern. Was kann ich wählen?“ und nach jeder Auswahl weiter: „Was kann ich darin wählen?“' },
              { lead: 'Im Cockpit', text: `Öffne es unter „${D.learn}“. Klapp die „${D.outline}“ mit den kleinen Pfeilen auf, bis du dein Thema siehst, und wähle den Kreis am Ende seiner Zeile. Am Handy holst du die Gliederung hervor, indem du vom linken Rand nach rechts wischst.` },
            ],
            `Nach der Arbeit setzt du den Lernfokus wieder auf das ganze Fach. Lernst du nach einem Plan, schalte „${D.byPlan}“ so lange aus. Was genau drankommt, sagt dir deine Lehrkraft.`,
          ],
        },
        {
          id: 'next-goal',
          question: 'Wer entscheidet, was ich als Nächstes lerne?',
          answer: [
            'Du hast die Wahl. Mit Autopilot bestimmt SkillPilot dein nächstes Lernziel. Ohne Autopilot nennt dir der Coach die Ziele, für die du bereit bist, und du wählst im Chat. Lernst du nach einem Plan, kommt der Vorschlag aus dem Plan, und der Autopilot macht so lange Pause.',
            `Umstellen kannst du beides in den Einstellungen des Cockpits: „${D.autopilot}“ und „${D.byPlan}“.`,
          ],
        },
        {
          id: 'pause',
          question: 'Kann ich eine Pause machen?',
          answer: [
            `Jederzeit. Deine Startnachricht gilt etwa einen Tag: in Claude 24 Stunden, in ChatGPT 23. So lange machst du im selben Chat weiter. Danach holst du dir unter „${D.learn}“ eine neue. Was du geschafft hast, bleibt gespeichert.`,
            'Du kannst dabei das Gerät wechseln: Fang am Computer an und öffne denselben Claude-Chat später in der Claude-App, mit demselben Claude-Konto.',
          ],
        },
        {
          id: 'saved',
          question: 'Woran sehe ich, dass ein Lernziel gespeichert ist?',
          answer: [
            `Im Cockpit. Du öffnest es unter „${D.learn}“ mit „${D.openCockpit}“. Was du kannst, ist dort auf deiner Lernkarte grün. Ein Lob im Chat allein ist kein Beleg.`,
            'Meldet der Coach einen Fehler beim Speichern, lass ihn deinen Stand prüfen und noch einmal speichern.',
          ],
        },
        {
          id: 'paper',
          question: 'Kann ich auf Papier rechnen?',
          answer: [
            'Ja, so ist es gedacht. Mach ein Foto von deiner Lösung und schick es dem Coach im Chat. In der Claude-App geht das direkt mit der Kamera deines Handys.',
            'Namen, Adressen und andere persönliche Angaben gehören nicht auf das Foto.',
          ],
        },
        {
          id: 'voice',
          question: 'Kann ich mit dem Coach sprechen?',
          answer: [
            'Mit Claude ja: Voice Mode gibt es im Browser und in der App. Auf Deutsch ist er bei Anthropic noch in der Beta. Stockt die Stimme, warte kurz. Nach unserer Erfahrung spricht Claude dann weiter.',
            chatGptDirectoryUrl
              ? `Mit ChatGPT auch: ${D.directoryChat.speak}`
              : 'In ChatGPT Desktop haben wir das Sprechen erst ausprobiert. Dort lernst du am besten im Textchat.',
          ],
        },
        {
          id: 'cards-and-exams',
          question: 'Wie funktionieren Karteikarten und Prüfungen?',
          answer: [
            'Beides machst du im Chat.',
            [
              { lead: 'Karteikarten', text: 'Du bekommst eine Karte, sobald du die Lernziele geschafft hast, zu denen sie gehört. Üben kannst du sie sofort, geprüft wird sie frühestens am nächsten Tag. So zählt, was wirklich hängen geblieben ist. Eine bestandene Karte kommt nicht wieder. Im Cockpit heißen sie manchmal „Lernkarten“.' },
              { lead: 'Prüfungen', text: 'Sie laufen wie eine Klassenarbeit. Du siehst alle Aufgaben auf einmal, arbeitest ohne Hilfe und gibst einmal ab. Erst dann bewertet der Coach deine Lösung und bespricht sie mit dir. Nicht bestanden? Du kannst die Prüfung beliebig oft wiederholen, und ein Fehlversuch wird nicht gespeichert.' },
            ],
          ],
        },
        {
          id: 'disagree',
          question: 'Der Coach ist zu schnell oder liegt falsch. Was mache ich?',
          answer: [
            'Sag es ihm. Nachfragen und Widersprechen gehören zum Lernen und schaden deinem Lernstand nicht. Schreib zum Beispiel:',
            [
              { text: '„Erklär mir diesen Schritt bitte langsamer.“' },
              { text: '„Gib mir nur einen Tipp, noch nicht die Lösung.“' },
              { text: '„Ich habe anders gerechnet. Gilt mein Weg auch?“' },
            ],
            `KI macht Fehler. Bleibst du unsicher, frag deine Lehrkraft. Den Fehler meldest du uns im Cockpit mit „${D.giveFeedback}“.`,
          ],
        },
      ],
    },
    {
      id: 'data',
      title: 'Deine Daten',
      questions: [
        {
          id: 'stored-data',
          question: 'Was speichert SkillPilot über mich?',
          answer: [
            'Vor allem deinen Kurs, deine Ergebnisse, deine Karteikarten, deine Lernpläne und wann du SkillPilot zuletzt genutzt hast. Dazu kommen technische Daten zur Verbindung mit deinem Coach. All das gehört zu deiner SkillPilot-ID. Deinen Namen und deine E-Mail-Adresse brauchst du nicht anzugeben.',
            'Deine Chats, Fotos und Sprachaufnahmen gehen nur an deinen KI-Anbieter, wir bekommen sie nicht. Ob er damit seine KI verbessern darf, stellst du in deinem Konto dort ein.',
            'Von uns bekommt der Anbieter, was der Coach für den Unterricht braucht, zum Beispiel dein Lernziel und deinen Lernstand dazu. Deine SkillPilot-ID geben wir ihm nicht.',
          ],
          links: [{ label: D.privacy, to: '/privacy' }],
        },
        {
          id: 'keep-private',
          question: 'Was sollte ich für mich behalten?',
          answer: [
            'Deine SkillPilot-ID und deine Startnachricht. Wer die ID hat, kann deinen Lernstand öffnen und ändern. Mit der Startnachricht geht das bis zu 24 Stunden lang. Teile deshalb auch deinen Lernchat nicht, denn sie steht darin.',
            'Die ID gehört in keinen Chat, dein Coach braucht sie nicht. Sie steht auch in der Datei, mit der du deinen Lernstand sicherst. Schick uns nichts davon, wenn du einen Fehler meldest.',
          ],
        },
        {
          id: 'delete-data',
          question: 'Wie sichere oder lösche ich meinen Lernstand?',
          answer: [
            `Im Cockpit unter „${D.data}“. Dort kannst du deinen Lernstand als Datei sichern, aus einer Datei wiederherstellen oder zusammen mit deiner SkillPilot-ID löschen. Eine Löschung lässt sich nicht rückgängig machen.`,
            'Nach 365 Tagen ohne Nutzung löschen wir ihn automatisch. Deine Chats löschst du selbst bei deinem KI-Anbieter.',
          ],
        },
      ],
    },
    {
      id: 'teaching',
      title: 'Unterricht und Mitmachen',
      questions: [
        {
          id: 'teachers',
          question: 'Was gibt es für meinen Unterricht?',
          answer: [
            [
              ...publicly<FaqPoint>(
                { lead: D.teaching.comicsAction, text: 'zum Ausdrucken, mit einer Seite Hinweise für Lehrkräfte.' },
                { lead: D.teaching.goalBookAction, text: 'zum Lesen und als PDF: ein ganzer Kurs, Baustein für Baustein, mit Lernzielen, Bildern und Aufgaben.' },
              ),
              { lead: D.teaching.planningAction, text: 'mit fertigen SkillPilot-IDs für deine Lernenden und einem Plan für jeden Kurs. Kurse, Namen und Pläne bleiben in deinem Browser. Begleitest du jemanden, der schon eine SkillPilot-ID hat, kannst du den Plan auch weitergeben: als eigene Kopie für diese Person.' },
            ],
            ...publicly('Comics und Bücher öffnest du ohne Anmeldung.'),
            'Zum Lernen mit dem Coach brauchen alle ein eigenes Konto beim KI-Anbieter und unter 18 die Zustimmung ihrer Eltern. Kläre das vorher mit deiner Schule.',
            'Den Lernstand einzelner Lernender siehst du nur mit ihrer SkillPilot-ID. Sie öffnet den ganzen Lernstand. Nutze sie nur, wenn die Lernenden einverstanden sind, bei Minderjährigen auch ihre Eltern.',
          ],
          links: [{ label: D.teaching.title, to: '/#teaching' }],
        },
        {
          id: 'licence',
          question: 'Darf ich die Inhalte kopieren und verändern?',
          answer: [
            'Ja. Unsere eigenen Lerninhalte stehen unter CC BY 4.0. Du darfst sie kopieren, verändern und weitergeben. Lass dabei die Hinweise auf Urheber und Quellen stehen, verlinke die Lizenz und sag, was du geändert hast. Material von anderen behält seine eigene Lizenz.',
            'Die Software ist Open Source unter Apache 2.0.',
          ],
          links: [{ label: 'SkillPilot auf GitHub', href: 'https://github.com/enpasos/skillpilot' }],
        },
        {
          id: 'feedback',
          question: 'Wo melde ich einen Fehler oder eine Idee?',
          answer: [
            `Am besten direkt am Lernziel: im Cockpit mit „${D.giveFeedback}“, oder ohne Anmeldung auf der Seite aller Fächer in drei Schritten: ${D.feedbackSteps.join(', ')}.`,
            'Beschreibe in eigenen Worten, was dir aufgefallen ist, ohne Chattexte und persönliche Angaben. Alles andere kannst du uns per E-Mail schreiben.',
          ],
          links: [{ label: 'Alle Fächer', to: '/curricula' }, MAIL],
        },
      ],
    },
  ],
  contact: {
    title: 'Deine Frage ist nicht dabei?',
    text: 'Schreib uns. Deine SkillPilot-ID und deine Startnachricht gehören nicht in die E-Mail.',
    address: SUPPORT,
  },
}

const E = namesOf('en')
const englishCopy: FaqViewCopy = {
  title: 'Frequently asked questions about SkillPilot',
  subtitle: 'Short answers for learners, parents and teachers.',
  reviewedLabel: 'As of January 2, 2027',
  topicsLabel: 'Topics',
  shortcutsLabel: 'Straight to the answer',
  shortcuts: ['why-not-just-ai', 'next-test', 'cost', 'under-18', ...publicly('courses')],
  sections: [
    {
      id: 'about',
      title: 'Getting to know SkillPilot',
      questions: [
        {
          id: 'what-is-skillpilot',
          question: 'What is SkillPilot?',
          answer: [
            'SkillPilot is your learning map with an AI coach. The map shows you all the learning goals of a course and the paths to them. Every step builds on what you can already do.',
            'You learn in the chat: your coach explains, sets you problems to solve and looks at your solutions. SkillPilot remembers what you can do. So you always know what comes next.',
          ],
          links: publicly({ label: 'Watch a learning scene with the coach', to: '/coaching/en' }),
        },
        {
          id: 'why-not-just-ai',
          question: 'Why not just ask an AI?',
          answer: ['An AI chat alone does not know what you can already do and what comes next. SkillPilot gives the coach your learning goal, your learning record, and fitting explanations and exercises. And it remembers your result, for the next chat too.'],
        },
        ...publicly<FaqQuestionCopy>({
          id: 'courses',
          question: 'Which courses are there?',
          answer: [
            [
              { lead: 'University', text: `${E.university}.` },
              { lead: 'Gymnasium (German secondary school)', text: `${E.school}. Each subject goes up to the Abitur, with a basic or an advanced course in the last years.` },
            ],
            'You can look at the learning map of every course without signing in. More subjects, types of school and degree programmes are being built.',
            'Your coach starts in the language you have chosen on SkillPilot, English or German. You can ask it to go on in another one.',
          ],
          links: [{ label: 'Explore the learning map', to: PUBLIC_LEARNING_MAP_PATH }],
        }),
        {
          id: 'curriculum',
          question: 'Does the course match my curriculum?',
          answer: [
            'The Gymnasium courses are based on the official curricula of the German states. You name your state, and the topics you get depend on it. We add the steps you need to get from one topic to the next.',
            'If your subject is not available for your state yet, you can choose the whole course without a particular state. SkillPilot is not an official service: your school tells you what comes up in your exam.',
          ],
        },
        ...publicly<FaqQuestionCopy>({
          id: 'quality',
          question: 'How well is the content checked?',
          answer: [
            'The levels M0 to M9 show how far a course has been checked. M9 is the highest. The checks ask, for example, whether the learning goals are correct, whether their order works out and whether the path works in the chat with the coach.',
            'AI models do most of these checks. Whoever built a part does not check it. Whether you learn well with it shows only in practice. That is why SkillPilot is still in beta, and why your feedback counts.',
          ],
          links: [{ label: E.levels, to: '/curricula#levels' }],
        }),
        {
          id: 'cost',
          question: 'What does SkillPilot cost?',
          answer: [
            'SkillPilot is free. You only pay what your AI provider charges:',
            [
              { lead: 'Claude', text: 'You need a Claude Pro subscription. According to Anthropic it costs 20 US dollars a month plus tax, and less if you pay yearly. We have not checked free Claude accounts yet.' },
              chatGptDirectoryUrl
                ? { lead: 'ChatGPT', text: 'That depends on your account. It has to support the SkillPilot Coach plugin.' }
                : { lead: 'ChatGPT Desktop', text: 'That depends on your account. In the app, “Plugins” and then “Add” has to offer “Add marketplace”.' },
            ],
          ],
          links: [{ label: 'Prices of Anthropic', href: CLAUDE_PRICES }],
        },
      ],
    },
    {
      id: 'start',
      title: 'Getting started',
      questions: [
        {
          id: 'requirements',
          question: 'What do I need to get started?',
          answer: [
            'Paper, a pen and an AI coach. There are two ways at the moment, both in beta:',
            [
              { lead: 'Claude', text: 'with a Claude Pro subscription, from the age of 18. You learn in the browser or in the Claude app, also on your phone.' },
              chatGptDirectoryUrl
                ? { lead: 'ChatGPT', text: 'with the SkillPilot Coach plugin, from the age of 13, and under 18 with your parents’ permission. Your account has to support the plugin.' }
                : { lead: 'ChatGPT Desktop', text: 'in the app for Windows, from the age of 13, and under 18 with your parents’ permission. Your account has to be able to add a marketplace there.' },
            ],
          ],
          links: [{ label: E.compare, to: '/faq/coach-setup' }],
        },
        {
          id: 'under-18',
          question: 'I am not 18 yet. Can I join in?',
          answer: [
            `Yes, from the age of 13 with ${chatGptDirectoryUrl ? 'ChatGPT' : 'ChatGPT Desktop on a Windows computer'}. In some countries you have to be older for it. Your parents or guardians have to agree, both to SkillPilot and to ChatGPT.`,
            'Claude is for people aged 18 and over. That is Anthropic’s rule. Neither your parents’ permission nor their account changes it.',
            ...publicly('You can look at the learning map of every course, the idea comics and the learning goal books at any age without signing in.'),
          ],
        },
        {
          id: 'first-steps',
          question: 'How do I begin?',
          answer: [`Select “${E.learn}”. You choose your course, get your SkillPilot ID and set up your coach once. Then you start learning and send the prepared start message in the chat. After a short introduction, you get your first problem.`],
          links: [{ label: `${E.quickstart} with pictures`, to: '/quickstart/en' }],
        },
        {
          id: 'skillpilot-id',
          question: 'What is the SkillPilot ID?',
          answer: [
            'It is your key: with it you open your learning record on any device. You do not need an account with a name or an email address with us.',
            `Keep it safe right at the start. “${E.saveId}” downloads it as a file with a password. Or copy it to a safe place, such as your password manager.`,
            `On your next visit, select “${E.learn}” again. Under “${E.enterId}”, enter the ID or select “${E.loadId}”, and then “${E.continueLearning}”.`,
          ],
        },
        {
          id: 'lost-id',
          question: 'I have lost my SkillPilot ID. What now?',
          answer: [
            `Is your SkillPilot tab still open? Then stay in it. Otherwise open “${E.learn}” in the browser you learned with: if you chose “${E.keptInBrowser}” there, it still knows the ID. The Cockpit shows it under “${E.data}”.`,
            `Also look in your password manager, and in your downloads for the file “${SKILLPILOT_ID_FILE_NAME}”.`,
            `Have you ever backed up your learning record as a file? The name of that file contains your ID, right after “${LEARNER_FILE_NAME}”.`,
            'If you do not find the ID, we cannot restore your learning record. We do not know who an ID belongs to. You can begin with a new ID at any time.',
          ],
        },
        {
          id: 'change-course',
          question: 'Can I change my course later?',
          answer: [
            `Yes. Under “${E.learn}” you can change your subjects, level or state, or choose another course. Your results stay saved.`,
            `A course that you have set up before is listed under “${E.otherCourses}”. “${E.switchCourse}” brings it back. Only what is under way, such as an exam, ends with the change.`,
          ],
        },
      ],
    },
    {
      id: 'coach',
      title: 'Claude and ChatGPT',
      questions: [
        {
          id: 'claude',
          question: 'How do I set up Claude?',
          answer: [
            `You do this once in the browser: when you start learning, choose “${E.claudeCoach}” and then “${E.setUpPlugin}”. The guide takes you through it step by step. Leave “Automatically sync” switched on, and Claude gets new versions by itself.`,
            `Then go back to SkillPilot, select “${E.startClaude}” and send the prepared start message in the chat. You can learn with the same Claude account in the browser or in the Claude app.`,
          ],
          links: [{ label: 'Guide for Claude', to: '/plugins#claude-plugin' }],
        },
        chatGptDirectoryUrl ? {
          id: 'chatgpt',
          question: 'How do I set up ChatGPT?',
          answer: [
            E.directory.guide,
            `Then select “${E.directory.start}”, “${E.directoryChat.copy}” and “${E.directoryChat.openChat}”. ${E.directoryChat.send}`,
          ],
          links: [{ label: E.directory.openSetup, to: chatGptSetupPath }, { label: 'Windows beta of ChatGPT Desktop', to: '/plugins#chatgpt-desktop' }],
        } : {
          id: 'chatgpt',
          question: 'How do I set up ChatGPT Desktop?',
          answer: [
            'You do this once in the ChatGPT app for Windows, under “Plugins”. The guide below takes you through adding, enabling and signing in. If “Add” does not offer “Add marketplace” there, your account does not support this way yet. You get new versions yourself in the same place.',
            `Then select “${E.startChatGpt}” in SkillPilot. The app opens a new chat with your start message. Before you send it, switch the chat to “Codex” (“Switch mode” → “Codex”). Select “This Computer” and a local project, for example an empty folder.`,
            'The coach is not available for ChatGPT in the browser or on the phone yet.',
          ],
          links: [{ label: 'Guide for ChatGPT Desktop', to: '/plugins#chatgpt-desktop' }, { label: 'Help if the sign-in button is missing', to: '/quickstart/en#learn-with-chatgpt-desktop-beta' }],
        },
        {
          id: 'gemini',
          question: 'Can I learn with Gemini?',
          answer: [`Not yet. You see “${E.gemini}” among the coaches, but it works only with a test access that has been set up specially. There is no public access.`],
          links: [{ label: 'Requirements for the test', to: '/plugins#gemini' }],
        },
        {
          id: 'no-connection',
          question: 'The coach cannot get to my learning record. What helps?',
          answer: [
            [
              { text: `Is your start message older than 23 hours? Get a new one in SkillPilot under “${E.learn}” and send it.` },
              { text: 'Is the SkillPilot Coach plugin switched on and connected? Your AI provider shows it under “Plugins”.' },
              { text: 'Does the start message belong to this provider? A message for Claude does not work in ChatGPT.' },
              ...(chatGptDirectoryUrl ? [] : [{ text: 'Is the chat in ChatGPT Desktop set to “Codex”?' }]),
            ],
            'If that does not help, write to us and tell us what you see. Leave out your start message.',
          ],
          links: [MAIL],
        },
        {
          id: 'voice-display',
          question: 'Pictures, cards or formulas are missing in voice mode. What helps?',
          answer: [
            [
              { lead: 'Picture or flashcard in Claude', text: 'Turn voice mode off and reload the same chat. As soon as you see the picture or the card, you can turn voice mode back on.' },
              { lead: 'Formula in Claude', text: 'If it appears as raw text with dollar signs and backslashes, turn voice mode off and on again. We have reported this error to Anthropic.' },
              { lead: 'Flashcards in ChatGPT Desktop', text: 'They disappear while the coach is speaking. Practise them with voice mode off. What you have already rated stays saved.' },
            ],
            'If it stays like that, go on in the text chat.',
          ],
        },
      ],
    },
    {
      id: 'learning',
      title: 'Learning with the coach',
      questions: [
        {
          id: 'next-test',
          question: 'How do I prepare for my next test?',
          answer: [
            'Make the topic your learning focus. Your learning goals then come from there, even if you have not learned the topics before it yet.',
            [
              { lead: 'In the chat', text: 'Name your topic: “I have a test on electric fields soon.” In Claude, the coach shows you what your course has on it, and you choose. In ChatGPT, ask: “I want to change my learning focus. What can I choose?” and after each choice: “What can I choose within it?”' },
              { lead: 'In the Cockpit', text: `Open it under “${E.learn}”. Expand the “${E.outline}” with the small arrows until you see your topic, and choose the circle at the end of its row. On a phone, swipe right from the left edge to bring up the outline.` },
            ],
            `After the test, set the learning focus back to the whole subject. If you learn by a plan, turn off “${E.byPlan}” until then. Your teacher tells you what exactly the test covers.`,
          ],
        },
        {
          id: 'next-goal',
          question: 'Who decides what I learn next?',
          answer: [
            'That is up to you. With Autopilot on, SkillPilot picks your next learning goal. With Autopilot off, the coach names the goals you are ready for, and you choose in the chat. If you learn by a plan, the suggestion comes from the plan, and Autopilot is paused for that time.',
            `You can change both in the settings of the Cockpit: “${E.autopilot}” and “${E.byPlan}”.`,
          ],
        },
        {
          id: 'pause',
          question: 'Can I take a break?',
          answer: [
            `At any time. Your start message is valid for about a day: 24 hours in Claude, 23 in ChatGPT. For that long you go on in the same chat. After that, get a new one under “${E.learn}”. What you have achieved stays saved.`,
            'You can change the device on the way: begin on your computer and open the same Claude chat later in the Claude app, with the same Claude account.',
          ],
        },
        {
          id: 'saved',
          question: 'How do I see that a learning goal is saved?',
          answer: [
            `In the Cockpit. You open it under “${E.learn}” with “${E.openCockpit}”. What you can do is green on your learning map there. Praise in the chat alone is no proof.`,
            'If the coach reports an error while saving, have it check your record and save once more.',
          ],
        },
        {
          id: 'paper',
          question: 'Can I work on paper?',
          answer: [
            'Yes, that is the idea. Take a photo of your solution and send it to the coach in the chat. In the Claude app you can do that directly with the camera of your phone.',
            'Names, addresses and other personal details do not belong in the photo.',
          ],
        },
        {
          id: 'voice',
          question: 'Can I talk to the coach?',
          answer: [
            'With Claude, yes: voice mode is there in the browser and in the app. In languages other than English it is still in beta at Anthropic. If the voice stalls, wait a moment. In our experience Claude then goes on speaking.',
            chatGptDirectoryUrl
              ? `With ChatGPT too: ${E.directoryChat.speak}`
              : 'In ChatGPT Desktop we have only tried speaking so far. There it is best to learn in the text chat.',
          ],
        },
        {
          id: 'cards-and-exams',
          question: 'How do flashcards and exams work?',
          answer: [
            'You do both in the chat.',
            [
              { lead: 'Flashcards', text: 'You get a card as soon as you have achieved the learning goals it belongs to. You can practise it at once, and it is tested on the next day at the earliest. So what counts is what has really stuck. A card you have passed does not come back.' },
              { lead: 'Exams', text: 'They run like a written test. You see all the problems at once, work without help and hand in once. Only then does the coach grade your solution and talk it through with you. Not passed? You can repeat the exam as often as you like, and a failed attempt is not saved.' },
            ],
          ],
        },
        {
          id: 'disagree',
          question: 'The coach is too fast or gets something wrong. What do I do?',
          answer: [
            'Tell it. Asking and disagreeing are part of learning and do not harm your learning record. You could write:',
            [
              { text: '“Please explain this step more slowly.”' },
              { text: '“Just give me a hint, not the solution yet.”' },
              { text: '“I worked it out differently. Is my way right too?”' },
            ],
            `AI makes mistakes. If you are still unsure, ask your teacher. You report the error to us in the Cockpit with “${E.giveFeedback}”.`,
          ],
        },
      ],
    },
    {
      id: 'data',
      title: 'Your data',
      questions: [
        {
          id: 'stored-data',
          question: 'What does SkillPilot store about me?',
          answer: [
            'Above all your course, your results, your flashcards, your learning plans and when you last used SkillPilot. We also store technical data about the connection to your coach. All of it belongs to your SkillPilot ID. You do not have to give your name or your email address.',
            'Your chats, photos and voice recordings go only to your AI provider. We do not receive them. In your account there, you set whether it may use them to improve its AI.',
            'From us the provider gets what the coach needs for teaching you, such as your learning goal and your learning record for it. We do not give it your SkillPilot ID.',
          ],
          links: [{ label: E.privacy, to: '/privacy' }],
        },
        {
          id: 'keep-private',
          question: 'What should I keep to myself?',
          answer: [
            'Your SkillPilot ID and your start message. Whoever has the ID can open and change your learning record. With the start message this works for up to 24 hours. So do not share your learning chat either, because the message is in it.',
            'Never put the ID in a chat, your coach does not need it. It is also in the file that backs up your learning record. Send us none of this when you report an error.',
          ],
        },
        {
          id: 'delete-data',
          question: 'How do I back up or delete my learning record?',
          answer: [
            `In the Cockpit under “${E.data}”. There you can save your learning record as a file, restore it from a file, or delete it together with your SkillPilot ID. A deletion cannot be undone.`,
            'After 365 days without use, we delete it automatically. You delete your chats yourself with your AI provider.',
          ],
        },
      ],
    },
    {
      id: 'teaching',
      title: 'Teaching and joining in',
      questions: [
        {
          id: 'teachers',
          question: 'What is there for my lessons?',
          answer: [
            [
              ...publicly<FaqPoint>(
                { lead: E.teaching.comicsAction, text: 'to print, with a page of notes for teachers.' },
                { lead: E.teaching.goalBookAction, text: 'to read and as PDF: a whole course, block by block, with its learning goals, pictures and tasks.' },
              ),
              { lead: E.teaching.planningAction, text: 'with SkillPilot IDs that are ready for your learners and a plan for every course. Courses, names and plans stay in your browser. If you support somebody who already has a SkillPilot ID, you can also pass the plan on: as a copy of their own.' },
            ],
            ...publicly('Comics and books open without an account.'),
            'To learn with the coach, everybody needs an account of their own with the AI provider and, under 18, their parents’ permission. Check this with your school first.',
            'You see the record of a single learner only with their SkillPilot ID. It opens the whole learning record. Use it only if the learners agree, and their parents too if they are minors.',
          ],
          links: [{ label: E.teaching.title, to: '/#teaching' }],
        },
        {
          id: 'licence',
          question: 'May I copy and change the content?',
          answer: [
            'Yes. Our own learning content is licensed under CC BY 4.0. You may copy, change and share it. Keep the notes on authors and sources, link to the licence and say what you have changed. Material by others keeps its own licence.',
            'The software is open source under Apache 2.0.',
          ],
          links: [{ label: 'SkillPilot on GitHub', href: 'https://github.com/enpasos/skillpilot' }],
        },
        {
          id: 'feedback',
          question: 'Where do I report an error or an idea?',
          answer: [
            `Best right at the learning goal: in the Cockpit with “${E.giveFeedback}”, or without signing in on the page of all subjects in three steps: ${E.feedbackSteps.join(', ')}.`,
            'Describe in your own words what you noticed, without chat text and personal details. You can send us everything else by email.',
          ],
          links: [{ label: 'All subjects', to: '/curricula' }, MAIL],
        },
      ],
    },
  ],
  contact: {
    title: 'Your question is not here?',
    text: 'Write to us. Your SkillPilot ID and your start message do not belong in the email.',
    address: SUPPORT,
  },
}

export const getFaqViewCopy = (language: LabelLanguage): FaqViewCopy => language === 'en' ? englishCopy : germanCopy
