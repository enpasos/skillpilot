// SPDX-License-Identifier: Apache-2.0
/** Earlier evidence reads a goal without the English edition of its image, in TypeScript and in Python alike. */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { formerEnglishTexts, goalBeforeEnglishImage, goalsBeforeEnglishImages } from './lib/goalsBeforeEnglishImages'

const root = resolve(import.meta.dirname, '../..')
const image = { type: 'goal-visualization', role: 'primary', title: 'Bild', titleEn: 'Old', url: '/a.png', altText: 'Kugel' }
const film = { type: 'video', titleEn: 'Film', urlEn: '/film' }
const goal = { id: 'a', title: 'Ziel', requires: ['b'], resourceLinks: [film,
  { ...image, titleEn: 'New', descriptionEn: 'New', altTextEn: 'New', urlEn: '/a.en.png', reviewStatusEn: 'pilot' }] }
const former = new Map([['a', { titleEn: 'Old', descriptionEn: null, altTextEn: null }]])
const authored = structuredClone(goal)
// The digests of the evidence cover the order of the fields as well.
assert.equal(JSON.stringify(goalBeforeEnglishImage(goal, former)), JSON.stringify({ ...goal, resourceLinks: [film, image] }))
assert.deepEqual(goal, authored, 'the goal itself stays as it is')
assert.equal(goalBeforeEnglishImage({ ...goal, id: 'b' }, former).resourceLinks, goal.resourceLinks, 'another goal keeps its links')
const shown = { ...goal, resourceLinks: [film, { ...image, reviewStatus: 'pilot' }] }
assert.equal(JSON.stringify(goalBeforeEnglishImage(shown, new Map([['a', { reviewStatus: 'draft' }]]))),
  JSON.stringify({ ...goal, resourceLinks: [film, { ...image, reviewStatus: 'draft' }] }), 'an earlier review status comes back at its place')
const edited = { ...goal, title: 'Neu', resourceLinks: [film, { ...goal.resourceLinks[1], altText: 'Neu' }] }
assert.deepEqual(goalBeforeEnglishImage(edited, former), { ...edited, resourceLinks: [film, { ...image, altText: 'Neu' }] }, 'other changes stay visible')

const folder = 'curricula/DE/Gymnasium/canonical'
const program = `
import hashlib, json, sys
from pathlib import Path
from goals_before_english_images import goals_before_english_images
root = Path(sys.argv[1])
for path in sorted((root / '${folder}').glob('*.json')):
    catalog = goals_before_english_images(json.loads(path.read_text()), root)
    print(path.name, hashlib.sha256((json.dumps(catalog, ensure_ascii=False, indent=2) + '\\n').encode()).hexdigest())
`
const python = execFileSync('python3', ['-B', '-c', program, root], { cwd: resolve(root, 'scripts'), encoding: 'utf8' }).trim().split('\n')
const editions = formerEnglishTexts(root)
const typescript = readdirSync(resolve(root, folder)).filter(name => name.endsWith('.json')).sort().map(name => {
  const catalog = goalsBeforeEnglishImages(JSON.parse(readFileSync(resolve(root, folder, name), 'utf8')) as { goals: { id: string; resourceLinks?: object[] }[] })
  const images = catalog.goals.filter(row => editions.has(row.id)).flatMap(row => row.resourceLinks!).filter(link => 'type' in link && link.type === 'goal-visualization')
  assert(images.every(link => !('urlEn' in link) && !('reviewStatusEn' in link)), name)
  return `${name} ${createHash('sha256').update(JSON.stringify(catalog, null, 2) + '\n').digest('hex')}`
})
assert.deepEqual(typescript, python)
console.log(`Goals before their English images: ${editions.size} former links, ${typescript.length} catalogs read alike in TypeScript and Python.`)
