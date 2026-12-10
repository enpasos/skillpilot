import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { resourceLinkInLanguage } from '../src/utils/resourceLinkLanguage'

const directory = process.argv[2]
if (!directory) throw new Error('Provide the directory exported by test_curriculum_package_language_editions.py.')
const landscape = JSON.parse(readFileSync(resolve(directory, 'data/canonical/example.landscape.json'), 'utf8'))
const [image, tool] = landscape.goals[0].resourceLinks
const en = resourceLinkInLanguage(image, 'en')
assert.equal(en.url, image.url)
assert.equal(en.reviewStatus, image.reviewStatus)
assert.equal(en.altText, image.altTextEn)
assert.equal(resourceLinkInLanguage(image, 'de').url, image.url)
const active = resourceLinkInLanguage({ ...image, reviewStatusEn: 'pilot' }, 'en')
assert.equal(active.url, image.urlEn)
assert.equal(active.reviewStatus, 'pilot')
const translatedTool = resourceLinkInLanguage(tool, 'en')
assert.equal(translatedTool.title, tool.titleEn)
assert.equal(translatedTool.description, tool.description)
assert.equal(translatedTool.url, tool.url)
const blank = resourceLinkInLanguage({ ...image, titleEn: '\u00a0', descriptionEn: '\ufeff' }, 'en')
assert.equal(blank.title, image.title)
assert.equal(blank.description, image.description)
const plain = { ...image }
for (const field of ['urlEn', 'reviewStatusEn', 'titleEn', 'altTextEn', 'descriptionEn']) {
  delete plain[field]
}
assert.deepEqual(resourceLinkInLanguage(plain, 'en'), plain)
console.log('Packaged links passed the goal-book link language selector for German, English, blank and unapproved editions.')
