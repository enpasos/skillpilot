import assert from 'node:assert/strict'
import { COACH_ROWS, getCoachProviderMatrixCopy } from './coachProviderMatrixCopy'
import { getFaqViewCopy } from './faqViewCopy'

const OFFICIAL = /^https:\/\/(?:support\.claude\.com\/en\/articles\/|help\.openai\.com\/en\/articles\/|openai\.com\/policies\/|support\.google\.com\/gemini\/)/u

/** What the comparison has to say, whatever its words are. */
const FACTS = {
  de: {
    claude: { account: /^Claude Pro\. Andere Claude-Konten haben wir noch nicht geprüft/u, age: /^Ab 18 Jahren\.$/u, cost: /Abo Claude Pro/u, devices: /Browser und Claude-App/u, voice: /^Ja/u, photos: /^Ja.*Kamera/u },
    chatgpt: { account: /Marketplace hinzufügen.*Schule oder Firma.*Freigabe/u, age: /^Ab 13 Jahren.*Unter 18 mit Zustimmung deiner Eltern oder Sorgeberechtigten/u, devices: /Windows\. Browser und Handy-App gehen noch nicht/u, learning: /erproben wir noch/u, voice: /^Erst ausprobiert/u },
    trial: /einzigen Testkonto.*noch nicht geprüft.*ab 18 Jahren.*USA.*Englisch/u, state: 'Nur mit Testzugang', free: /^SkillPilot ist kostenlos/u, younger: /ChatGPT Desktop, mit Zustimmung deiner Eltern/u,
  },
  en: {
    claude: { account: /^Claude Pro\. We have not checked other Claude accounts yet/u, age: /^From the age of 18\.$/u, cost: /Claude Pro subscription/u, devices: /Browser and Claude app/u, voice: /^Yes/u, photos: /^Yes.*camera/u },
    chatgpt: { account: /add a marketplace.*school or company.*approval/u, age: /^From the age of 13.*Under 18 with the permission of your parents or guardians/u, devices: /Windows\. Browser and phone app do not work yet/u, learning: /still testing/u, voice: /^Only tried out/u },
    trial: /single test account.*not been tested yet.*age of 18.*US.*English/u, state: 'Test access only', free: /^SkillPilot is free/u, younger: /ChatGPT Desktop, with your parents’ permission/u,
  },
} as const

for (const language of ['de', 'en'] as const) {
  const { lead, advice, rows, coaches, trial } = getCoachProviderMatrixCopy(language), facts = FACTS[language]
  assert.deepEqual(coaches.map(({ id }) => id), ['claude', 'chatgpt'], `${language}: only the ways that are open stand side by side`)
  assert.deepEqual(Object.keys(rows), [...COACH_ROWS], `${language}: every row has a name`)
  for (const { id, name, state, answers } of coaches) {
    assert.deepEqual(Object.keys(answers), [...COACH_ROWS], `${language}: ${name} answers every row`)
    assert.match(state, /^Beta/u, `${language}: ${name} is a beta`)
    for (const [row, fact] of Object.entries(facts[id])) assert.match(answers[row as keyof typeof answers], fact, `${language}: ${name}, ${row}`)
  }
  assert.equal(trial.state, facts.state, `${language}: nobody is invited to Gemini`)
  assert.match(trial.text, facts.trial)
  assert.match(lead, facts.free)
  assert.deepEqual(advice.map(({ answer }) => /Claude|ChatGPT/u.exec(answer)?.[0]), ['Claude', 'ChatGPT'], `${language}: the advice follows the age`)
  assert.match(advice[1].answer, facts.younger)

  const places = getFaqViewCopy(language).sections.flatMap(({ questions }) => questions.map(({ id }) => `/faq#${id}`))
  const links = [...coaches, trial].flatMap(({ sources }) => sources.links)
  for (const { guide } of [...coaches, trial]) assert(places.includes(guide.to), `${language}: ${guide.to} is an answer`)
  assert.equal(new Set(links.map(({ href }) => href)).size, 7, `${language}: plugins, age, voice and the functions of Gemini, each with the page of its provider`)
  for (const { href } of links) assert.match(href, OFFICIAL)
  assert.doesNotMatch(JSON.stringify({ lead, advice, rows, coaches, trial }), /\b(?:MCP|OAuth|connector|konnektor|workspace|stateVersion|skillpilotId|rollout|review|operator|Betreiber)\b/iu, `${language}: the comparison speaks to learners`)
}

console.log('Coach comparison copy tests passed')
