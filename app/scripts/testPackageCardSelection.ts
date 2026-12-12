// Exercise the actual deck bytes of the freshly compiled standalone package.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { selectPracticeCards } from '../src/utils/flashcardPractice'
import { cardOriginGoalIds, type MemoryCardOriginFields } from '../src/utils/memoryCardOrigins'
import { getSrsFilterTags } from '../src/utils/srsTags'

type Card = MemoryCardOriginFields & { id: string }
type Deck = { deckId: string; cards: Card[] }
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const [profilePath, output] = process.argv.slice(2)
const profile = read(profilePath)
const goals: { tags?: string[] }[] = read(profile.canonicalLandscape.sourcePath).goals
let count = 0
for (const { sourcePath, outputPath } of profile.cardDecks) {
  const source: Deck = read(sourcePath)
  const compiled: Deck = read(join(output, outputPath))
  const ids = (deck: Deck, tags?: string[], topics?: string[]) =>
    selectPracticeCards(deck.cards, tags, topics).map(card => card.id)
  assert.deepEqual(ids(compiled), ids(source), outputPath)
  const choices = goals.filter(goal => goal.tags?.includes('srs-deck:' + source.deckId))
  assert.ok(choices.length, source.deckId)
  for (const goal of choices) {
    const filter = getSrsFilterTags(goal.tags)
    assert.deepEqual(ids(compiled, filter), ids(source, filter), outputPath)
  }
  for (const origin of new Set(source.cards.flatMap(cardOriginGoalIds))) {
    // A topic includes all its cards. A tag selector matches only authored labels.
    const tag = ['goal:' + origin]
    assert.deepEqual(ids(compiled, undefined, [origin]), ids(source, undefined, [origin]), outputPath)
    assert.deepEqual(ids(compiled, tag), ids(source, tag), outputPath)
  }
  count += source.cards.length
}
assert.ok(count > 0)
console.log(`Package card selection passed for ${count} cards across ${profile.cardDecks.length} decks.`)
