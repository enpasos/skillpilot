// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { addEditions, checkEditions, imageHead } from './goal_image_editions.mjs'

const goals = ['00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000003']
const images = 'curricula/DE/Gymnasium/visualizations/physik'
const catalogFile = 'curricula/DE/Gymnasium/canonical/PHYSIK.de.json'
const registerFile = 'curricula/DE/Gymnasium/quality/goal-image-editions/physik.json'
const sha = bytes => `sha256:${createHash('sha256').update(bytes).digest('hex')}`
/** The head of a PNG file of the given size, followed by a text that makes its bytes unique. */
const png = (width, height, content) => {
  const head = Buffer.alloc(24)
  head.writeUInt32BE(0x89504e47, 0); head.writeUInt32BE(width, 16); head.writeUInt32BE(height, 20)
  return Buffer.concat([head, Buffer.from(content)])
}
const german = png(1600, 900, 'deutsch'), english = png(1600, 900, 'english')
/** The head of a JPEG file: start, an application block that contains the start of a frame, then the real frame (progressive). */
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 6, 0xff, 0xc0, 0, 0, 0xff, 0xc2, 0, 11, 8, 0x03, 0x84, 0x06, 0x40, 1, 1, 0x11, 0, 0xff, 0xd9])
const germanTexts = { title: 'Bild', altText: 'Ein Bild.' }
const textsSha = (title, description, altText) => sha(JSON.stringify([title, description, altText]))

/** A subject with three images: the first two are entered through the tool, the third is still missing. */
function repository() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'goal-image-editions-'))
  const write = (file, content) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), content) }
  for (const id of goals) for (const folder of [images, 'app/public/assets/goal-visualizations/physik']) write(`${folder}/${id}/${id}.png`, german)
  write(catalogFile, `${JSON.stringify({ landscapeId: 'landscape', subject: 'Physik', goals: goals.map(id => ({ id, resourceLinks: [
    { type: 'goal-visualization', resourceType: 'image', role: 'primary', skillpilotId: id, title: germanTexts.title, url: `/assets/goal-visualizations/physik/${id}/${id}.png`, altText: germanTexts.altText }] })) }, null, 2)}\n`)
  write(registerFile, `${JSON.stringify({ schemaVersion: 1, landscapeId: 'landscape', complete: false, images: [] }, null, 2)}\n`)
  write('list/1.png', english)
  const texts = { titleEn: 'Picture', descriptionEn: 'A picture.', altTextEn: 'A ball at rest.' }
  const read = { originalSha256: sha(german), originalTextsSha256: textsSha(germanTexts.title, null, germanTexts.altText), englishTextsSha256: textsSha(...Object.values(texts)),
    maker: 'Model A, run making-1', reviewer: 'Model B, run reading-1', reviewedOn: '2026-12-28', verdict: 'confirmed' }
  const list = [
    { goalId: goals[1], edition: 'languageNeutral', ...read, note: 'The picture shows two arrows and no word at all.', ...texts },
    { goalId: goals[0], edition: 'translated', englishSha256: sha(english), provider: 'Tool of a provider',
      textPairs: [['Kugel "1"', 'Ball "1"'], ['0,5 m', '0.5 m']], ...read, note: 'Both labels, 0.5 m and the arrow compared with the original.', ...texts, file: '1.png' },
  ]
  const add = (entries = list) => { write('list/list.json', JSON.stringify(entries)); return addEditions(root, path.join(root, 'list/list.json')) }
  const json = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))
  const change = (file, edit) => { const value = json(file); edit(value); write(file, `${JSON.stringify(value, null, 2)}\n`) }
  /** Everything the tool may write, by path. */
  const state = () => Object.fromEntries(['curricula', 'app'].flatMap(folder => fs.readdirSync(path.join(root, folder), { recursive: true, withFileTypes: true }))
    .filter(entry => entry.isFile()).map(entry => path.join(entry.parentPath, entry.name)).sort().map(file => [path.relative(root, file), sha(fs.readFileSync(file))]))
  /** The entry of the translated image with another file or other texts, as its new review would name it. */
  let reading = 1
  const corrected = ({ bytes = english, name = '1.png', ...changed }) => {
    write(`list/${name}`, bytes)
    reading += 1
    const entry = { ...list[1], file: name, englishSha256: sha(bytes), reviewer: `Model B, run reading-${reading}`, note: `The corrected picture and its texts read again, reading ${reading}.`, ...changed }
    return { ...entry, englishTextsSha256: textsSha(entry.titleEn, entry.descriptionEn, entry.altTextEn) }
  }
  const replaces = goalId => sha(JSON.stringify(json(registerFile).images.find(record => record.goalId === goalId)))
  return { root, write, list, add, json, change, state, corrected, replaces, problems: () => checkEditions(root).failures, clean: () => fs.rmSync(root, { recursive: true, force: true }) }
}

test('the tool enters the file in both places, the link and the register, and the check counts what is missing', t => {
  const repo = repository(); t.after(repo.clean)
  assert.deepEqual(repo.add().map(item => item.goalId), [goals[1], goals[0]])
  assert.deepEqual(checkEditions(repo.root), { failures: [], rows: [
    { subject: 'Physik', images: 3, translated: 1, languageNeutral: 1, missing: 1, bytes: english.length }] })
  for (const folder of [images, 'app/public/assets/goal-visualizations/physik']) {
    assert.deepEqual(fs.readFileSync(path.join(repo.root, folder, goals[0], `${goals[0]}.en.png`)), english)
  }
  const [first, second, third] = repo.json(catalogFile).goals.map(goal => goal.resourceLinks[0])
  assert.equal(first.urlEn, `/assets/goal-visualizations/physik/${goals[0]}/${goals[0]}.en.png`)
  assert.equal(first.reviewStatusEn, 'pilot')
  assert.equal(first.altText, 'Ein Bild.')
  assert.equal(second.urlEn, undefined)
  assert.equal(second.altTextEn, 'A ball at rest.')
  assert.equal(third.altTextEn, undefined)
  const text = fs.readFileSync(path.join(repo.root, registerFile), 'utf8')
  assert.match(text, /^ +\["Kugel \\"1\\"", "Ball \\"1\\""\],$/mu)
  assert.deepEqual(JSON.parse(text).images.map(record => record.goalId), goals.slice(0, 2))
})

test('a correction names the edition it replaces, and the register keeps what the link said before the first one', t => {
  const repo = repository(); t.after(repo.clean)
  repo.change(catalogFile, catalog => { Object.assign(catalog.goals[0].resourceLinks[0], { titleEn: 'Picture', altTextEn: 'A Kugel.' }) })
  repo.add()
  const former = { titleEn: 'Picture', descriptionEn: null, altTextEn: 'A Kugel.' }, record = () => repo.json(registerFile).images[0]
  assert.deepEqual(record().formerTexts, former)

  const bytes = png(1600, 900, 'better'), better = repo.corrected({ bytes, titleEn: 'A better title' }), before = repo.state()
  assert.throws(() => repo.add([better]), /the register holds another edition .*"replaces": "sha256:[0-9a-f]{64}"/)
  assert.deepEqual(repo.state(), before)
  repo.add([{ ...better, replaces: repo.replaces(goals[0]) }])
  assert.deepEqual([record().englishSha256, record().formerTexts, repo.json(registerFile).images.length], [better.englishSha256, former, 2])

  // The same list again changes nothing. The first list would take the correction back.
  const after = repo.state()
  repo.add([{ ...better, replaces: sha('an earlier record') }])
  assert.deepEqual(repo.state(), after)
  repo.write('list/1.png', english)
  assert.throws(() => repo.add(), /the register holds another edition/)

  // A text corrected by hand in the catalog is no former text.
  repo.change(catalogFile, catalog => { catalog.goals[0].resourceLinks[0].altTextEn = 'A ball that rests.' })
  assert(repo.problems().some(problem => /English texts of the link are not the reviewed ones/.test(problem)))
  repo.add([{ ...repo.corrected({ altTextEn: 'A ball that rests.' }), replaces: repo.replaces(goals[0]) }])
  assert.deepEqual(record().formerTexts, former)
  assert.deepEqual(repo.problems(), [])
})

test('a correction of a file or a text needs a review of its own', t => {
  const repo = repository(); t.after(repo.clean)
  repo.add()
  const [{ reviewer, note }] = repo.json(registerFile).images, replaces = repo.replaces(goals[0]), before = repo.state()
  for (const changed of [{ bytes: png(1600, 900, 'better') }, { altTextEn: 'A ball that rests.' }]) for (const old of [{ reviewer }, { note }]) {
    assert.throws(() => repo.add([{ ...repo.corrected({ ...changed, ...old }), replaces }]), /it needs a new one: another run and a note of its own/)
    assert.deepEqual(repo.state(), before)
  }
  // The tool named wrongly is no matter of the review.
  repo.write('list/1.png', english)
  repo.add([{ ...repo.list[1], provider: 'Another tool', replaces }])
  assert.deepEqual(repo.problems(), [])
})

test('an edition can change its format or turn out to need no file, and the earlier file goes', t => {
  const repo = repository(); t.after(repo.clean)
  repo.add()
  const files = () => Object.keys(repo.state()).filter(file => file.includes('.en.')), served = `backend/src/main/resources/static/assets/goal-visualizations/physik/${goals[0]}/${goals[0]}.en.png`
  assert.equal(files().length, 2)
  // The backend serves a copy that another script makes. The same edition again leaves it, another format removes it.
  repo.write(served, english)
  repo.add()
  assert(fs.existsSync(path.join(repo.root, served)))
  repo.add([{ ...repo.corrected({ bytes: jpeg, name: '1.jpg' }), replaces: repo.replaces(goals[0]) }])
  assert.deepEqual(files().map(file => path.basename(file)), [`${goals[0]}.en.jpg`, `${goals[0]}.en.jpg`])
  assert(!fs.existsSync(path.join(repo.root, served)))
  assert.deepEqual(repo.problems(), [])
  repo.add([{ ...repo.list[0], goalId: goals[0], note: 'This picture has no word either, only the ball.', replaces: repo.replaces(goals[0]) }])
  assert.deepEqual(files(), [])
  assert.equal(repo.json(catalogFile).goals[0].resourceLinks[0].reviewStatusEn, undefined)
  assert.deepEqual(repo.problems(), [])
})

test('a run that was cut off is repeated with the same list', t => {
  const repo = repository(); t.after(repo.clean)
  repo.change(catalogFile, catalog => { catalog.goals[0].resourceLinks[0].altTextEn = 'A Kugel.' })
  const catalog = fs.readFileSync(path.join(repo.root, catalogFile))
  repo.add()
  const complete = repo.state()
  // Everything was written but the catalog, which comes last.
  repo.write(catalogFile, catalog)
  repo.add()
  assert.deepEqual(repo.state(), complete)
})

test('another image that no longer holds does not stop a list', t => {
  const repo = repository(); t.after(repo.clean)
  repo.add()
  repo.write(`${images}/${goals[1]}/${goals[1]}.png`, png(1600, 900, 'neu'))
  repo.add([{ ...repo.corrected({ titleEn: 'A better title' }), replaces: repo.replaces(goals[0]) }])
  assert.equal(repo.problems().length, 1)
})

test('in Mathematics the tool names the origin of the English image beside it, as the package asks', t => {
  const repo = repository(); t.after(repo.clean)
  // The same three images as a Mathematics catalog.
  for (const folder of ['curricula/DE/Gymnasium/visualizations', 'app/public/assets/goal-visualizations']) fs.renameSync(path.join(repo.root, folder, 'physik'), path.join(repo.root, folder, 'mathematik'))
  repo.write(catalogFile, fs.readFileSync(path.join(repo.root, catalogFile), 'utf8').replaceAll('/physik/', '/mathematik/').replace('"Physik"', '"Mathematik"').replaceAll('"title": "Bild"', '"title": "Bild", "provider": "Provider of the original"'))
  fs.renameSync(path.join(repo.root, registerFile), path.join(repo.root, registerFile.replace('physik', 'mathematik')))
  const origin = `curricula/DE/Gymnasium/visualizations/mathematik/${goals[0]}/${goals[0]}.en.prompt.md`, read = () => fs.readFileSync(path.join(repo.root, origin), 'utf8')
  const catalog = fs.readFileSync(path.join(repo.root, catalogFile)), own = '\n- Befehl: a line of its own\n', ownLines = () => assert.equal(read().split(own).length, 2)
  // Lines written by hand stay: those that were there before the image, and those of a run that was cut off before the catalog.
  repo.write(origin, own)
  repo.add()
  assert.deepEqual(repo.problems(), [])
  assert.match(read(), /^- Provider: Provider of the original$/mu)
  ownLines()
  repo.write(catalogFile, catalog)
  repo.add()
  ownLines()
  repo.add([{ ...repo.corrected({ titleEn: 'A better title' }), replaces: sha(JSON.stringify(repo.json(registerFile.replace('physik', 'mathematik')).images[0])) }])
  assert.match(read(), /^# A better title\n[^]*English edition of[^]*a line of its own/)
  repo.change(catalogFile, catalog => { catalog.goals[0].resourceLinks[0].provider = 'Another provider' })
  assert(repo.problems().some(problem => /names another origin than the link/.test(problem)), JSON.stringify(repo.problems()))
  repo.add([{ ...repo.corrected({ altTextEn: 'A ball that rests.' }), replaces: sha(JSON.stringify(repo.json(registerFile.replace('physik', 'mathematik')).images[0])) }])
  assert.match(read(), /^- Provider: Another provider$/mu)
  ownLines()
})

test('nothing is entered when one entry of the list does not hold', t => {
  const repo = repository(); t.after(repo.clean)
  const [neutral, translated] = repo.list, before = repo.state()
  const refused = (entry, message, other = neutral) => {
    assert.throws(() => repo.add([other, { ...translated, ...entry }]), message)
    assert.deepEqual(repo.state(), before)
  }
  refused({ goalId: 'unknown' }, /no goal with an image has this ID/)
  refused({ goalId: neutral.goalId }, /names this goal twice/)
  refused({ originalSha256: sha(english) }, /German image has changed/)
  refused({ originalTextsSha256: sha('') }, /German texts of the link have changed/)
  refused({ englishSha256: sha(german) }, /the English file is the German one/)
  refused({ englishSha256: sha('') }, /not the reviewed one/)
  refused({ file: '2.png' }, /English file .* is missing/)
  refused({ altTextEn: ' ' }, /no altTextEn/)
  refused({ altTextEn: 'A text that nobody reviewed.' }, /English texts of the link are not the reviewed ones/)
  refused({}, /unknown fields: comment/, { ...neutral, comment: 'x' })
  refused({ reviewer: 'Model A, run making-1' }, /the reviewer made the image/)
  refused({ verdict: 'rejected' }, /did not confirm/)
  refused({ note: neutral.note }, /every image has a verdict of its own/)
  refused({ formerTexts: {} }, /the tool itself keeps formerTexts/)
  refused(repo.corrected({ bytes: png(800, 450, 'small'), name: '3.png' }), /another size in pixels/)
  refused(repo.corrected({ bytes: jpeg, name: '4.png' }), /a \.jpg file under another name/)
  refused(repo.corrected({ bytes: Buffer.from('<svg/>'), name: '5.svg' }), /neither PNG nor JPEG/)
})

test('one English file serves two goals only when they share the German image', t => {
  const repo = repository(); t.after(repo.clean)
  const [, translated] = repo.list, twin = { ...translated, goalId: goals[2], note: 'The same picture at the second goal, read against its own alt text.' }
  const other = png(1600, 900, 'anderes')
  repo.write(`${images}/${goals[2]}/${goals[2]}.png`, other)
  assert.throws(() => repo.add([translated, { ...twin, originalSha256: sha(other) }]), new RegExp(`the English file is that of ${goals[0]}, which has another German image`))
  repo.write(`${images}/${goals[2]}/${goals[2]}.png`, german)
  repo.add([translated, twin])
  assert.deepEqual(repo.problems(), [])
})

test('the English texts set the formulas of the German ones, with the decimal point', t => {
  const repo = repository(); t.after(repo.clean)
  const altText = 'Der Weg $s = 0{,}5\\,\\text{m}$ bis zum Punkt $(2 \\mid 4)$ auf $[0; 4]$.', originalTextsSha256 = textsSha(germanTexts.title, null, altText)
  repo.change(catalogFile, catalog => { catalog.goals[0].resourceLinks[0].altText = altText })
  const [neutral] = repo.list, entry = altTextEn => repo.corrected({ altTextEn, originalTextsSha256 })
  const refused = (altTextEn, message) => assert.throws(() => repo.add([neutral, entry(altTextEn)]), message)
  refused('The distance 0.5 m to the point (2 | 4).', /other formulas than the German ones \(only German: .*; only English: none\)/)
  refused('The distance $s = 0.6\\,\\text{m}$ to the point $(2 \\mid 4)$ on $[0, 4]$.', /only German: \$s = 0\{,\}5\\,\\text\{m\}\$; only English: \$s = 0\.6/)
  repo.add([neutral, entry('To the point $(2 \\mid 4)$ on $[0, 4]$ the distance is $s = 0.5\\,\\text{m}$.')])
  assert.deepEqual(repo.problems(), [])
})

const failing = [
  ['a changed German image', repo => repo.write(`${images}/${goals[0]}/${goals[0]}.png`, png(1600, 900, 'neu')), /has changed since the review/],
  ['a changed German image without text', repo => repo.write(`${images}/${goals[1]}/${goals[1]}.png`, png(1600, 900, 'neu')), /has changed since the review/],
  ['a missing English file', repo => fs.rmSync(path.join(repo.root, images, goals[0], `${goals[0]}.en.png`)), /English file .* is missing/],
  ['other bytes in the English file', repo => repo.write(`${images}/${goals[0]}/${goals[0]}.en.png`, png(1600, 900, 'other')), /not the reviewed one/],
  ['a reviewer who made the image', repo => repo.change(registerFile, register => { register.images[0].reviewer = 'Model B, run making-1' }), /the reviewer made the image/],
  ['a reviewer without a run', repo => repo.change(registerFile, register => { register.images[1].reviewer = 'Model B' }), /reviewer is not named/],
  ['a missing maker', repo => repo.change(registerFile, register => { delete register.images[0].maker }), /maker is not named/],
  ['an image that one run alone calls free of text', repo => repo.change(registerFile, register => { delete register.images[1].maker }), /maker is not named/],
  ['a missing tool', repo => repo.change(registerFile, register => { delete register.images[0].provider }), /provider are missing/],
  ['no pairs of text', repo => repo.change(registerFile, register => { register.images[0].textPairs = [] }), /pairs of German and English text/],
  ['a pair that changes nothing', repo => repo.change(registerFile, register => { register.images[0].textPairs[0][1] = register.images[0].textPairs[0][0] }), /pairs of German and English text/],
  ['a missing date', repo => repo.change(registerFile, register => { delete register.images[0].reviewedOn }), /date of the review/],
  ['a verdict that is no approval', repo => repo.change(registerFile, register => { register.images[0].verdict = 'open' }), /did not confirm/],
  ['a note without content', repo => repo.change(registerFile, register => { register.images[0].note = 'ok' }), /does not say what was checked/],
  ['one note for two images', repo => repo.change(registerFile, register => { register.images[1].note = register.images[0].note }), /every image has a verdict of its own/],
  ['one note in two subjects', repo => {
    repo.write(catalogFile.replace('PHYSIK', 'CHEMIE'), JSON.stringify({ ...repo.json(catalogFile), subject: 'Chemie' }))
    repo.write(registerFile.replace('physik', 'chemie'), JSON.stringify(repo.json(registerFile)))
  }, /^physik, .*every image has a verdict of its own/],
  ['a changed German text', repo => repo.change(catalogFile, catalog => { catalog.goals[0].resourceLinks[0].altText = 'Ein anderes Bild.' }), /German texts of the link have changed since the review/],
  ['a changed English text', repo => repo.change(catalogFile, catalog => { catalog.goals[1].resourceLinks[0].altTextEn = 'Another text.' }), /English texts of the link are not the reviewed ones/],
  ['a status that hides the English file', repo => repo.change(catalogFile, catalog => { catalog.goals[0].resourceLinks[0].reviewStatusEn = 'rejected' }), /nobody sees the English file with this status/],
  ['a formula that only the English text sets', repo => repo.change(catalogFile, catalog => { catalog.goals[1].resourceLinks[0].altTextEn = 'A ball at $x = 0$.' }), /other formulas than the German ones/],
  ['a record without the former texts', repo => repo.change(registerFile, register => { delete register.images[1].formerTexts }), /formerTexts does not name/],
  ['a missing former text', repo => repo.change(registerFile, register => { delete register.images[0].formerTexts.titleEn }), /formerTexts does not name/],
  ['a former text of another field', repo => repo.change(registerFile, register => { register.images[0].formerTexts.altText = 'Bild' }), /formerTexts does not name/],
  ['an unknown field', repo => repo.change(registerFile, register => { register.images[0].comment = 'x' }), /unknown fields: comment/],
  ['an unknown kind of edition', repo => repo.change(registerFile, register => { register.images[1].edition = 'none' }), /neither translated nor languageNeutral/],
  ['a language-neutral image with an English file', repo => repo.change(catalogFile, catalog => { catalog.goals[1].resourceLinks[0].urlEn = '/x.png' }), /needs no English file/],
  ['two records for one goal', repo => repo.change(registerFile, register => { register.images.push(register.images[1]) }), /one goal has two/],
  ['a goal without its image', repo => repo.change(catalogFile, catalog => { catalog.goals[0].resourceLinks = [] }), /has no image any more/],
  ['a link without an English text', repo => repo.change(catalogFile, catalog => { delete catalog.goals[1].resourceLinks[0].altTextEn }), /no altTextEn/],
  ['an English file without a record', repo => repo.change(registerFile, register => { register.images.shift() }), /no record of its review/],
  ['a register of another catalog', repo => repo.change(registerFile, register => { register.landscapeId = 'other' }), /belongs to another catalog/],
  ['a register that earlier evidence does not read', repo => {
    repo.change(catalogFile, catalog => { catalog.subject = 'Musik' })
    repo.write(registerFile.replace('physik', 'musik'), JSON.stringify(repo.json(registerFile)))
  }, /goalsBeforeEnglishImages.ts does not read this register/],
  ['a missing register', repo => fs.rmSync(path.join(repo.root, registerFile)), /the register .* is missing/],
  ['a missing edition once the register is complete', repo => repo.change(registerFile, register => { register.complete = true }), /the English edition is missing/],
]
for (const [name, edit, message] of failing) {
  test(`the check refuses ${name}`, t => {
    const repo = repository(); t.after(repo.clean)
    repo.add()
    assert.deepEqual(repo.problems(), [])
    edit(repo)
    assert(repo.problems().some(problem => message.test(problem)), JSON.stringify(repo.problems()))
  })
}

test('format and size of PNG and JPEG files are read from their heads', () => {
  assert.deepEqual(imageHead(german), ['.png', 1600, 900])
  assert.deepEqual(imageHead(jpeg), ['.jpg', 1600, 900])
  assert.equal(imageHead(Buffer.from('<svg/>')), null)
})
