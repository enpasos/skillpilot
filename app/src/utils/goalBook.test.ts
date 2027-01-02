import assert from 'node:assert/strict'
import { bookAddress, cardTitle, extentOf, hasLand, landsOf, landsToBits, readBookAddress, readingPicture, searchBook, shortId, type SearchEntry } from './goalBook'
import { GOAL_BOOKS, goalBookDefinitionByLandscapeId, goalBookDefinitionForLanguage, goalBookRoute } from './goalBookPublicationRegistry'

const MATHEMATICS = 'de-gym-mathematik-bundesweit', LINEAR_ALGEBRA = 'us-linear-algebra-mit-1806-aligned', GOAL = '93cdaa49-88e8-5e26-8506-656366d9ce3c'
const read = (address: string) => { const { search, hash } = new URL(address, 'https://skillpilot.com'); return JSON.parse(JSON.stringify(readBookAddress(search, hash))) as unknown }

// An address that the book writes is read the same way.
for (const address of [{ book: MATHEMATICS }, { book: MATHEMATICS, part: 'E1' }, { book: MATHEMATICS, block: 'b6ab915b', land: 'BY' }, { book: MATHEMATICS, goal: '93cdaa49' }, { book: LINEAR_ALGEBRA, find: 'a & b = 50 %' }] as const)
  assert.deepEqual(read(bookAddress(address)), address)
assert.equal(bookAddress({ book: MATHEMATICS, block: 'b6ab915b-f4eb-5986-9b1e-41062c355471' }), `/lernzielbuch?book=${MATHEMATICS}&baustein=b6ab915b`, 'a block is named by the beginning of its ID')
assert.equal(bookAddress({}), '/lernzielbuch', 'the shelf')
assert.deepEqual(read('/lernzielbuch'), {})

// Addresses from before the shelf still lead to their book and goal.
for (const { bookId, landscapeId } of GOAL_BOOKS) {
  const book = goalBookDefinitionByLandscapeId(landscapeId)!.bookId
  assert.deepEqual(read(goalBookRoute(bookId)), { book }, 'every edition of a course opens the same book')
  assert.deepEqual(read(`/lernzielbuch?landscape=${landscapeId}#goal-${GOAL}`), { book, goal: GOAL })
}
assert.deepEqual(read(`/lernzielbuch#goal-${GOAL}`), { book: MATHEMATICS, goal: GOAL }, 'without a book a goal was one of Mathematics')
// What no book knows leads to the shelf or to the book, never to an error.
assert.deepEqual(read('/lernzielbuch?book=unknown&landscape=unknown'), {})
assert.deepEqual(read(`/lernzielbuch?book=${MATHEMATICS}&land=XX#something`), { book: MATHEMATICS })
assert.deepEqual(read(`/lernzielbuch?book=${MATHEMATICS}&land=by`), { book: MATHEMATICS, land: 'BY' })

// Feedback names the edition in the language of the reader, or the one that the course has.
const linearAlgebra = goalBookDefinitionByLandscapeId('3bdc6a37-9468-50ab-aee4-0a6180db477b')!.landscapeId, mathematics = GOAL_BOOKS[0].landscapeId
assert.deepEqual([goalBookDefinitionForLanguage(linearAlgebra, 'de')?.bookId, goalBookDefinitionForLanguage(linearAlgebra, 'en')?.bookId, goalBookDefinitionForLanguage(mathematics, 'en')?.bookId], [`${LINEAR_ALGEBRA}-de`, LINEAR_ALGEBRA, MATHEMATICS])
assert.equal(new Set(GOAL_BOOKS.map(({ bookId }) => bookId)).size, GOAL_BOOKS.length)

assert.deepEqual(['b6ab915b-f4eb-5986-9b1e-41062c355471', 'b6ab915b', 'klasse-10', 'abitur-gk'].map(shortId), ['b6ab915b', 'b6ab915b', 'klasse-10', 'abitur-gk'])
assert.deepEqual([cardTitle({ number: '5.1', title: 'A' }), cardTitle({ title: 'B' })], ['5.1 A', 'B'])
assert.deepEqual(extentOf([{ goals: 3 }, { goals: 2 }, { kind: 'opening', goals: 1 }, { kind: 'states', goals: 9 }]), { blocks: 2, goals: 5 }, 'only building blocks count')

const bits = landsToBits(['DE-TH', 'DE-BY', 'BW'])
assert.deepEqual(landsOf(bits), ['BW', 'BY', 'TH'])
assert.deepEqual([hasLand(bits, 'BY'), hasLand(bits, 'HE'), hasLand(0, undefined)], [true, false, true])
assert.deepEqual(['seite', 'karte'].map(size => readingPicture('/assets/goal-visualizations/math/a.png', size as 'seite')), ['/lernzielbuch/bilder/seite/math/a.webp', '/lernzielbuch/bilder/karte/math/a.webp'])
assert.equal(readingPicture('/assets/goal-visualizations/math/a.svg', 'karte'), '/lernzielbuch/bilder/seite/math/a.svg', 'a drawing fits every size')

// The search ignores capitals, formulas and the order of the words, and puts a title before a text.
const entries: SearchEntry[] = [
  ['11111111', 1, 'Flächen berechnen', 'Die lernende Person kann den Satz des Pythagoras $a^2+b^2=c^2$ anwenden.'],
  ['22222222', 0, 'Satz des Pythagoras', 'Wie lang ist die Leiter?'],
  ['33333333', 2, 'Maße im Gelände', 'Die Straße ist $\\frac{3}{4}$ Kilometer lang.'],
]
const find = (text: string) => searchBook(entries, text).map(([id]) => id)
assert.deepEqual(find('pythagoras'), ['22222222', '11111111'])
assert.deepEqual(find('PYTHAGORAS satz'), ['22222222', '11111111'])
assert.deepEqual([find('strasse'), find('masse'), find('frac')], [['33333333'], ['33333333'], []])
assert.deepEqual(find(`33333333${GOAL.slice(8)}`), ['33333333'], 'the ID of a goal finds it')
assert.deepEqual([find(''), find('  '), find('Vulkan')], [[], [], []])
console.log('Learning goal books: addresses, lands and search work.')
