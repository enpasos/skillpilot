import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { AudioPlayer } from '../src/components/AudioPlayer'
import { FILM_COPY } from '../src/components/coachFilm/filmScript'
import { QUICKSTART_COPY } from '../src/components/quickstartFilm/quickstartScript'
import { LanguageProvider } from '../src/contexts/LanguageContext'
import { de } from '../src/locales/de'
import { en } from '../src/locales/en'
import { getLegalViewCopy } from '../src/utils/legalViewCopy'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const storedValues = new Map<string, string>()
const localStorageStub: Storage = {
  get length() {
    return storedValues.size
  },
  clear: () => storedValues.clear(),
  getItem: (key) => storedValues.get(key) ?? null,
  key: (index) => [...storedValues.keys()][index] ?? null,
  removeItem: (key) => {
    storedValues.delete(key)
  },
  setItem: (key, value) => {
    storedValues.set(key, String(value))
  },
}

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: localStorageStub,
})

const renderAudioPlayer = (language: 'de' | 'en', compact: boolean) => {
  localStorageStub.setItem('skillpilot_lang', language)
  return renderToStaticMarkup(
    createElement(
      LanguageProvider,
      null,
      createElement(AudioPlayer, { compact }),
    ),
  )
}

const compactGermanPlayer = renderAudioPlayer('de', true)
assert(
  compactGermanPlayer.includes('Diese Audioeinführung enthält KI-erzeugte Stimmen.'),
  'compact German audio player shows the AI voice notice before playback',
)
assert(
  compactGermanPlayer.includes('role="note"') && compactGermanPlayer.includes('aria-describedby='),
  'compact audio player exposes the notice as an accessible description of the play button',
)

const regularEnglishPlayer = renderAudioPlayer('en', false)
assert(
  regularEnglishPlayer.includes('This audio introduction contains AI-generated voices.'),
  'regular English audio player shows the AI voice notice before playback',
)
assert(
  regularEnglishPlayer.includes('role="note"') && regularEnglishPlayer.includes('aria-describedby='),
  'regular audio player exposes the notice as an accessible description of the play button',
)

// testCoachFilm.ts and testQuickstart.ts look for these lines in the running films.
const { films } = JSON.parse(readFileSync(
  new URL('../../docs/legal/ai-transparency-inventory.json', import.meta.url),
  'utf8',
)).artifactClasses.filmVoices as {
  films: { id: string; contextualReview: { disclosureDe: string; disclosureEn: string } }[]
}
for (const [id, copy] of [['coach-film', FILM_COPY], ['quickstart-film', QUICKSTART_COPY]] as const) {
  const review = films.find((film) => film.id === id)?.contextualReview
  assert(
    review && copy.de.origin.includes(review.disclosureDe) && copy.en.origin.includes(review.disclosureEn),
    `${id} says in both languages that its voice is generated, as the AI transparency inventory records`,
  )
}

assert(
  de.startPage.login.aiCoachNotice.includes('KI-Assistent')
    && de.startPage.login.aiCoachNotice.includes('Fehler'),
  'German coach start copy identifies the AI assistant and warns about errors',
)
assert(
  en.startPage.login.aiCoachNotice.includes('AI assistant')
    && en.startPage.login.aiCoachNotice.includes('mistakes'),
  'English coach start copy identifies the AI assistant and warns about errors',
)

const germanLegalCopy = getLegalViewCopy('de').markdown
const englishLegalCopy = getLegalViewCopy('en').markdown
const repositoryLegalCopy = readFileSync(
  new URL('../../LEGAL.md', import.meta.url),
  'utf8',
)
const extractGermanAiSection = (markdown: string) => {
  const match = markdown.match(
    /## KI-Transparenz\n\n([\s\S]*?)(?=\n## |\s*$)/u,
  )
  return (match?.[1].trim() ?? '').replace(
    'https://skillpilot.com/privacy',
    '/privacy',
  )
}
assert(
  germanLegalCopy.includes('## KI-Transparenz')
    && germanLegalCopy.includes('Art. 50')
    && germanLegalCopy.includes('ersetzt dieser allgemeine Hinweis sie nicht'),
  'German legal copy explains AI transparency without presenting the general notice as a substitute',
)
assert(
  englishLegalCopy.includes('## AI Transparency')
    && englishLegalCopy.includes('Article 50')
    && englishLegalCopy.includes('this general notice does not replace it'),
  'English legal copy explains AI transparency without presenting the general notice as a substitute',
)
assert(
  extractGermanAiSection(germanLegalCopy) !== ''
    && extractGermanAiSection(germanLegalCopy) === extractGermanAiSection(repositoryLegalCopy),
  'German runtime and repository legal copy use the same AI-transparency section',
)
assert(
  germanLegalCopy.includes('Die gesetzlichen Rechte bei Mängeln')
    && germanLegalCopy.includes('Vorsatz und grober Fahrlässigkeit')
    && englishLegalCopy.includes('Statutory rights concerning defective performance')
    && englishLegalCopy.includes('intent and gross negligence'),
  'legal copy preserves statutory remedies and differentiated liability in both languages',
)

console.log('AI transparency UI tests passed')
