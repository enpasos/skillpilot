import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { getCoachProviderMatrixCopy } from './coachProviderMatrixCopy'
import { getFaqViewCopy, type FaqQuestionCopy } from './faqViewCopy'
import { readGuide } from '../components/quickstart/guide'

const languages = ['de', 'en'] as const
const copies = { de: getFaqViewCopy('de'), en: getFaqViewCopy('en') }
const questionsOf = (language: typeof languages[number]) => copies[language].sections.flatMap(({ questions }) => questions)
const textOf = ({ answer }: FaqQuestionCopy) => answer.map(part => typeof part === 'string' ? part
  : part.map(({ lead, text }) => lead ? `${lead}: ${text}` : text).join(' ')).join(' ')

// Both languages answer the same questions, and every address leads to one place.
const outline = (language: typeof languages[number]) => copies[language].sections.map(({ id, questions }) => [id, questions.map(question => question.id)])
assert.deepEqual(outline('de'), outline('en'), 'both languages have the same questions in the same order')
const places = copies.de.sections.flatMap(({ id, questions }) => [id, ...questions.map(question => question.id)])
assert.equal(new Set(places).size, places.length, 'a topic and a question never share an address')

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const app = source('App.tsx')
/** The sources of the pages whose places the answers name. */
const PAGES: Readonly<Record<string, string>> = {
  '/': source('components/PublicLandingPanels.tsx'),
  '/plugins': source('views/PluginCatalogView.tsx') + source('components/GeminiSetupGuide.tsx'),
  '/curricula': source('views/CurriculaView.tsx'),
}
/** Whether a page has the place an address names. The quickstart is a document, and its headings are the places. */
const hasPlace = (pathname: string, id: string, language: typeof languages[number]) => pathname.startsWith('/quickstart/')
  ? readGuide(source(`../../docs/quickstart/story.${language}.md`)).sections.some(section => section.id === id)
  : PAGES[pathname].includes(`id="${id}"`)
for (const language of languages) {
  const copy = copies[language], questions = questionsOf(language)
  for (const id of copy.shortcuts) assert(questions.some(question => question.id === id), `${language}: the speech bubble "${id}" leads to an answer`)
  for (const { id, question, answer, links = [] } of questions) {
    assert(question.endsWith('?'), `${language}: "${question}" is a question`)
    assert(answer.length, `${language}: ${id} has an answer`)
    for (const link of links) {
      assert(link.label, `${language}: the links of ${id} are named`)
      if ('href' in link) { assert.match(link.href, /^(?:https:\/\/|mailto:)/u); continue }
      const { pathname, hash } = new URL(link.to, 'https://skillpilot.com'), page = pathname.replace(/\/(?:de|en)$/u, '') || '/'
      // The learning map has the addresses of the Cockpit, and the films come from a list of their own.
      if (!pathname.startsWith('/explorer') && page !== '/coaching') assert(app.includes(`path="${page}"`) || app.includes(`path="${page}/:lang?"`), `${language}: ${link.to} is a page`)
      if (pathname !== page && page !== '/') assert(pathname.endsWith(`/${language}`), `${language}: ${link.to} opens in this language`)
      if (hash) assert(hasPlace(pathname, hash.slice(1), language), `${language}: ${link.to} exists`)
    }
  }
}

/** What an answer has to say, whatever its words are: the rules of the providers, what protects a learner, and what helps. */
const FACTS: readonly (readonly [id: string, german: RegExp, english: RegExp])[] = [
  ['curriculum', /kein amtliches Angebot/u, /not an official service/u],
  ['quality', /M9 ist die höchste.*KI-Modelle.*prüft es nicht selbst.*Praxis.*Beta/u, /M9 is the highest.*AI models.*does not check it.*practice.*beta/u],
  ['cost', /kostenlos.*KI-Anbieter.*Abo Claude Pro.*laut Anthropic 20 US-Dollar.*Kostenlose Claude-Konten haben wir noch nicht geprüft.*ChatGPT/u, /is free.*AI provider.*Claude Pro subscription.*According to Anthropic it costs 20 US dollars.*not checked free Claude accounts.*ChatGPT/u],
  ['under-18', /ab 13 Jahren.*Windows-Computer.*Eltern oder Sorgeberechtigten müssen zustimmen, für SkillPilot und für ChatGPT/u, /from the age of 13.*Windows computer.*parents or guardians have to agree, both to SkillPilot and to ChatGPT/u],
  ['under-18', /Claude geht erst ab 18.*Weder die Zustimmung noch das Konto deiner Eltern ändert daran etwas/u, /Claude is for people aged 18 and over.*Neither your parents’ permission nor their account changes it/u],
  ['skillpilot-id', /Namen oder E-Mail-Adresse brauchst du bei uns nicht.*Sichere sie gleich am Anfang/u, /do not need an account with a name or an email address.*Keep it safe right at the start/u],
  ['lost-id', /Tab noch offen\? Dann bleib darin.*als Datei gesichert\? Im Namen dieser Datei steht deine ID, gleich nach „learner_data_“.*können wir deinen Lernstand nicht wiederherstellen/u, /tab still open\? Then stay in it.*record as a file\? The name of that file contains your ID, right after “learner_data_”.*we cannot restore your learning record/u],
  ['first-steps', /richtest einmal deinen Coach ein.*sendest im Chat die vorbereitete Startnachricht ab/u, /set up your coach once.*send the prepared start message in the chat/u],
  ['claude', /„Automatisch synchronisieren“ eingeschaltet.*„Lernen mit Claude starten“/u, /“Automatically sync” switched on.*“Start learning with Claude”/u],
  ['chatgpt', /Windows.*Fehlt dort unter „Hinzufügen“ der Punkt „Marketplace hinzufügen“, unterstützt dein Konto diesen Weg noch nicht/u, /Windows.*If “Add” does not offer “Add marketplace” there, your account does not support this way yet/u],
  ['chatgpt', /Hinzufügen, Aktivieren und Anmelden.*„Codex“.*„Dieser Computer“.*leeren Ordner/u, /adding, enabling and signing in.*“Codex”.*“This Computer”.*empty folder/u],
  ['chatgpt', /Browser und die Handy-App von ChatGPT gibt es den Coach noch nicht/u, /not available for ChatGPT in the browser or on the phone yet/u],
  ['gemini', /^Noch nicht\..*Testzugang.*öffentlichen Zugang gibt es nicht/u, /^Not yet\..*test access.*no public access/u],
  ['no-connection', /älter als 23 Stunden.*Nachricht für Claude funktioniert in ChatGPT nicht.*Lass deine Startnachricht dabei weg/u, /older than 23 hours.*message for Claude does not work in ChatGPT.*Leave out your start message/u],
  ['voice-display', /Bild oder Karteikarte in Claude: .*aus und lade denselben Chat neu.*wieder einschalten/u, /Picture or flashcard in Claude: .*off and reload the same chat.*back on/u],
  ['voice-display', /Formel in Claude: .*Rohtext.*kurz aus und wieder ein.*Anthropic gemeldet/u, /Formula in Claude: .*raw text.*off and on again.*reported this error to Anthropic/u],
  ['voice-display', /ChatGPT Desktop: .*während der Coach spricht.*mit ausgeschaltetem Voice Mode.*bleibt gespeichert.*Textchat/u, /ChatGPT Desktop: .*while the coach is speaking.*with voice mode off.*stays saved.*text chat/u],
  ['next-test', /Lernfokus.*auch wenn du die Themen davor noch nicht gelernt hast.*„Ich schreibe bald eine Klausur über elektrische Felder\.“ In Claude.*In ChatGPT frag: „Ich möchte meinen Lernfokus ändern\. Was kann ich wählen\?“.*„Was kann ich darin wählen\?“.*„Gliederung“ mit den kleinen Pfeilen.*Kreis am Ende.*vom linken Rand.*ganze Fach.*„Nach Plan lernen“ so lange aus/u, /learning focus.*even if you have not learned the topics before it.*“I have a test on electric fields soon\.” In Claude.*In ChatGPT, ask: “I want to change my learning focus\. What can I choose\?”.*“What can I choose within it\?”.*“Outline” with the small arrows.*circle at the end.*left edge.*whole subject.*turn off “[^”]+” until then/u],
  ['pause', /in Claude 24 Stunden, in ChatGPT 23\..*bleibt gespeichert.*denselben Claude-Chat.*demselben Claude-Konto/u, /24 hours in Claude, 23 in ChatGPT\..*stays saved.*same Claude chat.*same Claude account/u],
  ['saved', /Ein Lob im Chat allein ist kein Beleg/u, /Praise in the chat alone is no proof/u],
  ['paper', /Kamera deines Handys.*persönliche Angaben gehören nicht auf das Foto/u, /camera of your phone.*personal details do not belong in the photo/u],
  ['voice', /Mit Claude ja.*warte kurz.*spricht Claude dann weiter.*ChatGPT Desktop.*erst ausprobiert/u, /With Claude, yes.*wait a moment.*Claude then goes on speaking.*ChatGPT Desktop.*only tried/u],
  ['cards-and-exams', /frühestens am nächsten Tag.*ohne Hilfe und gibst einmal ab.*beliebig oft wiederholen, und ein Fehlversuch wird nicht gespeichert/u, /on the next day at the earliest.*without help and hand in once.*as often as you like, and a failed attempt is not saved/u],
  ['next-goal', /„Autopilot aktivieren“ und „Nach Plan lernen“/u, /“Enable autopilot” and “Learn by plan”/u],
  ['disagree', /schaden deinem Lernstand nicht.*KI macht Fehler.*frag deine Lehrkraft/u, /do not harm your learning record.*AI makes mistakes.*ask your teacher/u],
  ['stored-data', /zuletzt genutzt.*technische Daten zur Verbindung.*Chats, Fotos und Sprachaufnahmen gehen nur an deinen KI-Anbieter.*seine KI verbessern darf, stellst du in deinem Konto dort ein.*deinen Lernstand dazu.*SkillPilot-ID geben wir ihm nicht/u, /last used.*technical data about the connection.*chats, photos and voice recordings go only to your AI provider.*In your account there, you set whether it may use them to improve its AI.*your learning record for it.*do not give it your SkillPilot ID/u],
  ['keep-private', /^Deine SkillPilot-ID und deine Startnachricht.*24 Stunden.*Lernchat nicht.*Die ID gehört in keinen Chat.*in der Datei, mit der du deinen Lernstand sicherst/u, /^Your SkillPilot ID and your start message.*24 hours.*learning chat either.*Never put the ID in a chat.*in the file that backs up your learning record/u],
  ['delete-data', /nicht rückgängig machen.*365 Tagen ohne Nutzung/u, /cannot be undone.*365 days without use/u],
  ['teachers', /Kurse, Namen und Pläne bleiben in deinem Browser.*eigene Kopie.*eigenes Konto beim KI-Anbieter.*mit deiner Schule.*nur, wenn die Lernenden einverstanden sind, bei Minderjährigen auch ihre Eltern/u, /Courses, names and plans stay in your browser.*copy of their own.*account of their own with the AI provider.*your school first.*only if the learners agree, and their parents too if they are minors/u],
  ['licence', /CC BY 4\.0.*Hinweise auf Urheber und Quellen stehen, verlinke die Lizenz.*Material von anderen behält seine eigene Lizenz.*Apache 2\.0/u, /CC BY 4\.0.*notes on authors and sources, link to the licence.*Material by others keeps its own licence.*Apache 2\.0/u],
  ['feedback', /ohne Chattexte und persönliche Angaben/u, /without chat text and personal details/u],
]
for (const [id, german, english] of FACTS) for (const [language, fact] of [['de', german], ['en', english]] as const) {
  const question = questionsOf(language).find(candidate => candidate.id === id)
  assert(question, `${language}: the question ${id} exists`)
  assert.match(textOf(question), fact, `${language}: ${id}`)
}

// Some answers quote a button of the provider or a file name that no copy holds. The page that leads there has the same words.
for (const words of ['„Automatisch synchronisieren“', 'Automatically sync']) assert(PAGES['/plugins'].includes(words), `the guide for Claude says ${words}`)
assert(source('views/LearnerView.tsx').includes("downloadJsonPayload(exportPayload, 'learner_data')"), 'the file of a backed-up learning record begins with learner_data_')

for (const language of languages) {
  const everything = JSON.stringify(copies[language])
  // Words of the makers, and the third role that SkillPilot does not have.
  assert.doesNotMatch(everything, /\b(?:MCP|OAuth|connector|konnektor|workspace|stateVersion|skillpilotId|Git-Marketplace)\b|freiwillig|voluntary/iu, `${language}: the answers speak to learners`)
  assert.doesNotMatch(everything, /SkillPilot Coach v1/u, `${language}: the plugin has one name`)
  // The chat calls the cards for practice Karteikarten. Lernkarte is the map, so one word never stands for both.
  assert.doesNotMatch(everything, /Lernkarte (?:in Claude|in ChatGPT|üben)|(?<!manchmal „)Lernkarten/u, `${language}: a map is no flashcard`)
  assert.equal(copies[language].reviewedLabel, getCoachProviderMatrixCopy(language).asOf, `${language}: questions and comparison are checked on the same day`)
}

console.log(`FAQ copy tests passed: ${places.length - copies.de.sections.length} questions in ${copies.de.sections.length} topics, both languages`)
