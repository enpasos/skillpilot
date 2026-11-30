import type { ResourceLink } from '../landscapeTypes'
import { isEnglishLanguage, resourceLinkInLanguage } from './resourceLinkLanguage'

const assert = {
  equal(actual: unknown, expected: unknown, message: string) {
    if (!Object.is(actual, expected)) throw new Error(`${message}: expected ${String(expected)}, got ${String(actual)}`)
  },
}

const image: ResourceLink = {
  type: 'goal-visualization',
  title: 'Abbildung: Nullstellen',
  url: '/assets/goal-visualizations/mathematik/g/g.png',
  resourceType: 'image',
  altText: 'Parabel mit zwei Nullstellen',
  titleEn: 'Figure: roots',
  altTextEn: 'Parabola with two roots',
  urlEn: '/assets/goal-visualizations/mathematik/g/g.en.png',
}

const lecture: ResourceLink = {
  type: 'concept',
  title: 'Vorlesung 1',
  url: 'https://example.org/lecture-1',
  resourceType: 'webpage',
  description: 'Nullstellen und Faktoren',
  titleEn: 'Lecture 1',
  descriptionEn: 'Roots and factors',
  urlEn: 'https://example.org/en',
}

// English: the authored English fields take the place of the main fields.
const englishImage = resourceLinkInLanguage(image, 'en')
assert.equal(englishImage.title, 'Figure: roots', 'English image title')
assert.equal(englishImage.altText, 'Parabola with two roots', 'English alternative text')
assert.equal(englishImage.url, '/assets/goal-visualizations/mathematik/g/g.en.png', 'English image file')
assert.equal(englishImage.urlEn, image.urlEn, 'the English field stays on the link')
assert.equal(image.title, 'Abbildung: Nullstellen', 'the authored link is not changed')

const englishLecture = resourceLinkInLanguage(lecture, 'en-US')
assert.equal(englishLecture.title, 'Lecture 1', 'English lecture title')
assert.equal(englishLecture.description, 'Roots and factors', 'English lecture description')
// Only an image has an English file; a page keeps its address in every language.
assert.equal(englishLecture.url, 'https://example.org/lecture-1', 'a page keeps its address')

// German and links without English fields stay as authored, as the same object.
assert.equal(resourceLinkInLanguage(image, 'de'), image, 'German keeps the main fields')
assert.equal(resourceLinkInLanguage(image, undefined), image, 'no language keeps the main fields')
const plain: ResourceLink = { type: 'concept', title: 'Lecture 2', url: 'https://ocw.mit.edu/lecture-2' }
assert.equal(resourceLinkInLanguage(plain, 'en'), plain, 'a link without English fields is unchanged')

// A blank English field counts as absent.
const blank = resourceLinkInLanguage({ ...image, titleEn: '  ', altTextEn: undefined }, 'en')
assert.equal(blank.title, 'Abbildung: Nullstellen', 'a blank English title falls back')
assert.equal(blank.altText, 'Parabel mit zwei Nullstellen', 'a missing English alternative text falls back')

assert.equal(isEnglishLanguage('EN'), true, 'language tags are case-insensitive')
assert.equal(isEnglishLanguage('de-DE'), false, 'German is not English')

console.log('resource link language: ok')
