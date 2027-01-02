import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { CoachProviderMatrix } from '../src/components/CoachProviderMatrix'
import { COACH_ROWS, getCoachProviderMatrixCopy } from '../src/utils/coachProviderMatrixCopy'

for (const language of ['de', 'en'] as const) {
  const html = renderToStaticMarkup(<MemoryRouter><CoachProviderMatrix language={language} /></MemoryRouter>), { rows, coaches, trial } = getCoachProviderMatrixCopy(language)
  const cards = html.split('<section ').slice(1)
  assert.deepEqual(cards.map(card => /data-coach="([^"]+)"/u.exec(card)?.[1]), ['claude', 'chatgpt', 'gemini'], `${language}: one card per coach`)
  for (const card of cards) {
    const name = /aria-labelledby="([^"]+)"/u.exec(card)?.[1]
    assert(name && card.includes(`<h2 id="${name}">`), `${language}: the card is named by its heading`)
    for (const link of card.match(/<a [^>]*href="https:[^>]*>/gu) ?? []) assert(link.includes('target="_blank"') && link.includes('rel="noopener noreferrer"'), `${language}: the rules of a provider open beside SkillPilot`)
  }
  coaches.forEach(({ answers }, index) => assert.deepEqual([...cards[index].matchAll(/<dt>(.*?)<\/dt><dd>(.*?)<\/dd>/gu)].map(([, label, answer]) => [label, answer]),
    COACH_ROWS.map(row => [rows[row], answers[row]]), `${language}: both cards answer the same rows in the same order`))
  assert(!cards[2].includes('<dl>') && cards[2].includes(trial.state), `${language}: the trial is no third choice`)
  assert(!html.includes('href="/plugins'), `${language}: the guides are reached through the answers`)
}

console.log('Coach comparison UI tests passed')
