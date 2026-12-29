// SPDX-License-Identifier: Apache-2.0
/**
 * The English editions of the goal images (Product Owner, 28 December 2026): every main image of a Gymnasium subject
 * has a reviewed English file, or an entry that says it needs none because it carries no text to translate.
 *
 *   npx --prefix app tsx scripts/goal_image_editions.mjs check             what is recorded holds, and how many images are missing
 *   npx --prefix app tsx scripts/goal_image_editions.mjs add <list.json>   enters reviewed images: files, link and register
 *
 * One register per subject, curricula/DE/Gymnasium/quality/goal-image-editions/<subject>.json, with one record per
 * image. A record binds what the reviewer compared: the German image and its texts, the English file and its texts. When
 * one of them changes, the English edition needs a new review. `formerTexts` keeps what the link said in English before,
 * null where it said nothing: earlier evidence reads the goals without the English editions
 * (app/scripts/lib/goalsBeforeEnglishImages.ts, scripts/goals_before_english_images.py). In the same way `formerStatuses`
 * keeps the review status that some German images carried before the coach could show them. While the images are being made,
 * missing ones are only counted. A register with `"complete": true` refuses them.
 *
 * The list for `add` holds one entry per image: the fields of a record without `formerTexts`, the link texts titleEn,
 * descriptionEn and altTextEn, and `file`, the reviewed English file (relative to the list). An image without text has
 * `"edition": "languageNeutral"` and no file. The four digests are those of the review. The texts are read as a JSON list
 * in the order title, description, altText, null where one is missing. Nothing is written unless every image of the list
 * holds. The same list can be entered again. An entry that changes a recorded image names that record in `replaces`, so that
 * an earlier list never takes a correction back. A correction of a file or a text needs a new review, by another run.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { goalImageRegisters } from '../app/scripts/lib/goalsBeforeEnglishImages.ts'
import { compareTexts } from '../app/scripts/lib/twoLanguageCheck.ts'
import { englishImageApproved } from '../app/src/utils/resourceLinkLanguage.ts'
import { normalizeGoalVisualizationSubject } from './goal_visualization_scope.mjs'

const gymnasium = 'curricula/DE/Gymnasium'
const assetPrefix = '/assets/goal-visualizations/'
const germanTexts = ['title', 'description', 'altText'], englishTexts = germanTexts.map(field => `${field}En`)
const recordFields = ['goalId', 'edition', 'originalSha256', 'originalTextsSha256', 'englishSha256', 'englishTextsSha256', 'provider', 'maker', 'textPairs',
  'reviewer', 'reviewedOn', 'verdict', 'note', 'formerTexts']
/** What the reviewer compared. */
const reviewedDigests = ['originalSha256', 'originalTextsSha256', 'englishSha256', 'englishTextsSha256']
const maximumRegisterBytes = 5 * 1024 * 1024
/** The curriculum package of these subjects asks for a file beside each English image that names its origin. */
const packagedSubjects = ['mathematik']
/** Who made or read an image: a model and its run. The two runs of an image differ. */
const runPattern = /^\S.*, run ([a-z0-9]+(?:-[a-z0-9]+)*)$/u

const text = value => typeof value === 'string' && value.trim() !== ''
const digest = bytes => `sha256:${crypto.createHash('sha256').update(bytes).digest('hex')}`
const textsDigest = (link, fields) => digest(JSON.stringify(fields.map(field => link[field] ?? null)))
const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'))
const recordDigest = record => digest(JSON.stringify(record))
/** One line per pair of texts keeps the register readable and the change of one image small. */
const registerText = value => `${JSON.stringify(value, null, 2)
  .replace(/\[\n\s+("(?:[^"\\]|\\.)*"),\n\s+("(?:[^"\\]|\\.)*")\n\s+\]/gu, '[$1, $2]')}\n`

/** Format, width and height of a PNG or JPEG file, null for anything else. */
export function imageHead(bytes) {
  if (bytes.length >= 24 && bytes.readUInt32BE(0) === 0x89504e47) return ['.png', bytes.readUInt32BE(16), bytes.readUInt32BE(20)]
  if (bytes.length < 4 || bytes.readUInt16BE(0) !== 0xffd8) return null
  for (let at = 2; at + 9 < bytes.length;) {
    if (bytes[at] !== 0xff) return null
    const marker = bytes[at + 1]
    if (marker === 0xff) { at += 1; continue }
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return ['.jpg', bytes.readUInt16BE(at + 7), bytes.readUInt16BE(at + 5)]
    at += 2 + bytes.readUInt16BE(at + 2)
  }
  return null
}

/** The subjects that show goal images, each with its catalog, its images and its register. */
function subjects(root) {
  const directory = path.join(root, gymnasium, 'canonical')
  return fs.readdirSync(directory).filter(name => name.endsWith('.json')).sort().flatMap(name => {
    const catalogPath = path.join(directory, name)
    const catalog = readJson(catalogPath)
    const images = new Map((catalog.goals ?? []).flatMap(goal => {
      const link = (goal.resourceLinks ?? []).find(entry => entry.type === 'goal-visualization' && entry.role === 'primary')
      return link ? [[goal.id, link]] : []
    }))
    const subject = normalizeGoalVisualizationSubject(catalog.subject)
    const registerPath = path.join(root, gymnasium, 'quality/goal-image-editions', `${subject}.json`)
    const register = fs.existsSync(registerPath) ? readJson(registerPath) : null
    return images.size || register ? [{ subject, name: catalog.subject, catalog, catalogPath, images, registerPath, register }] : []
  })
}

/** The copies of an image: the source, that of the app and that of the backend, which deploy_goal_visualizations.ts makes outside Git. */
const imageFolders = [`${gymnasium}/visualizations`, 'app/public/assets/goal-visualizations', 'backend/src/main/resources/static/assets/goal-visualizations']
const copies = (root, url) => text(url) && url.startsWith(assetPrefix) ? imageFolders.map(folder => path.join(root, folder, url.slice(assetPrefix.length))) : []
const englishUrl = (link, goalId, extension) => `${path.posix.dirname(link.url)}/${goalId}.en${extension}`

/** The file beside an English image that names its origin. What follows its last sentence is written by hand and stays (docs/qa-ci/goal-image-editions.md). */
const originFile = file => file.replace(/\.[^.]+$/u, '.prompt.md')
const originEnd = subject => `The tool, the pairs of text and the review stand in \`${gymnasium}/quality/goal-image-editions/${subject}.json\`.\n`
const originText = (subject, goalId, link) => `# ${link.titleEn}

- SkillPilot-ID: \`${goalId}\`
- Quellbild: \`${path.posix.basename(link.urlEn)}\`
- Public Asset: \`${link.urlEn}\`
- Provider: ${link.provider}

English edition of \`${path.posix.basename(link.url)}\`, which the provider above made. Only the labels differ.
${originEnd(subject)}`

/** What a record has to say about itself, whatever the files are. */
function recordProblems(record) {
  const problems = []
  const need = (holds, message) => { if (!holds) problems.push(message) }
  const translated = record.edition === 'translated'
  need(translated || record.edition === 'languageNeutral', 'the edition is neither translated nor languageNeutral')
  const maker = runPattern.exec(record.maker ?? '')?.[1], reviewer = runPattern.exec(record.reviewer ?? '')?.[1]
  need(maker, 'the maker is not named as "<model>, run <name>"')
  need(reviewer, 'the reviewer is not named as "<model>, run <name>"')
  need(!maker || maker !== reviewer, 'the reviewer made the image')
  if (translated) {
    need(text(record.provider), 'the tool and its provider are missing')
    need(Array.isArray(record.textPairs) && record.textPairs.length > 0 && record.textPairs.every(pair => Array.isArray(pair)
      && pair.length === 2 && pair.every(text) && pair[0] !== pair[1]), 'the pairs of German and English text are missing or incomplete')
    need(record.englishSha256 !== record.originalSha256, 'the English file is the German one')
  } else need(['englishSha256', 'provider', 'textPairs'].every(field => record[field] === undefined), 'a language-neutral image has no English file, no tool and no text pairs')
  need(/^\d{4}-\d{2}-\d{2}$/u.test(record.reviewedOn ?? ''), 'the date of the review is missing')
  need(record.verdict === 'confirmed', 'the review did not confirm the image')
  need(text(record.note) && record.note.trim().length >= 30, 'the note does not say what was checked')
  const former = record.formerTexts ?? {}
  need(Object.keys(former).join() === englishTexts.join() && Object.values(former).every(value => value === null || text(value)),
    'formerTexts does not name what the link said in English before, null where it said nothing')
  const unknown = Object.keys(record).filter(field => !recordFields.includes(field))
  need(!unknown.length, `unknown fields: ${unknown.join(', ')}`)
  return problems
}

/** The formulas between $…$ are the same in both languages, as the two-language check of the catalogs compares them. English
 * writes the interval [-2; 2] as [-2, 2]. */
function formulaProblems(link) {
  const texts = fields => fields.map(field => link[field]?.replaceAll(';', ','))
  const { onlyMain, onlyEnglish } = compareTexts(texts(germanTexts), texts(englishTexts), 'set')
  const named = formulas => formulas.map(formula => `$${formula}$`).join(' ') || 'none'
  return onlyMain.length || onlyEnglish.length
    ? [`the English texts of the link set other formulas than the German ones (only German: ${named(onlyMain)}; only English: ${named(onlyEnglish)})`] : []
}

/** What a record says about the two files and their link. */
function fileProblems(record, link, original, english) {
  if (!original) return ['the German image is missing']
  if (digest(original) !== record.originalSha256) return ['the German image has changed since the review, so it needs a new English edition']
  const problems = englishTexts.filter(field => !text(link[field])).map(field => `the link has no ${field}`)
  if (!problems.length) problems.push(...formulaProblems(link))
  if (textsDigest(link, germanTexts) !== record.originalTextsSha256) problems.push('the German texts of the link have changed since the review, so the English ones need a new one')
  if (textsDigest(link, englishTexts) !== record.englishTextsSha256) problems.push('the English texts of the link are not the reviewed ones')
  if (record.edition !== 'translated') return link.urlEn === undefined && link.reviewStatusEn === undefined ? problems : [...problems, 'a language-neutral image needs no English file']
  if (!text(link.urlEn)) return [...problems, 'the link names no English file (urlEn)']
  if (!englishImageApproved(link)) problems.push(`nobody sees the English file with this status (reviewStatusEn: ${link.reviewStatusEn})`)
  if (!english) return [...problems, `the English file ${link.urlEn} is missing`]
  const [format, ...size] = imageHead(english) ?? [], [, ...originalSize] = imageHead(original) ?? []
  if (digest(english) !== record.englishSha256) problems.push('the English file is not the reviewed one')
  if (format !== path.posix.extname(link.urlEn)) problems.push(`the English file is ${format ? `a ${format} file` : 'neither PNG nor JPEG'} under another name`)
  if (String(size) !== String(originalSize)) problems.push('the English file has another size in pixels than the German image')
  return problems
}

/** Reads a file as it is, or as `written` is about to leave it (null for a file that goes). */
const reader = (written = new Map()) => file => !file ? null : written.has(file) ? written.get(file) : fs.existsSync(file) ? fs.readFileSync(file) : null

/** Every recorded edition against the catalog and the files, with the numbers per subject. */
export function checkEditions(root, all = subjects(root), bytesOf = reader()) {
  const failures = [], notes = new Map(), files = new Map()
  const rows = all.map(({ subject, name, catalog, images, register, registerPath }) => {
    const row = { subject: name, images: images.size, translated: 0, languageNeutral: 0, missing: 0, bytes: 0 }
    const fail = (goalId, message) => failures.push(`${subject}${goalId ? `, ${goalId}` : ''}: ${message}`)
    const records = Array.isArray(register?.images) ? register.images : []
    if (!register) fail('', `the register ${path.relative(root, registerPath)} is missing`)
    else {
      if (register.schemaVersion !== 1 || register.landscapeId !== catalog.landscapeId || typeof register.complete !== 'boolean'
        || !Array.isArray(register.images)) fail('', 'the register has an unknown format or belongs to another catalog')
      if (!goalImageRegisters.includes(path.relative(root, registerPath))) fail('', 'goalsBeforeEnglishImages.ts does not read this register')
      if (bytesOf(registerPath).length > maximumRegisterBytes) fail('', 'the register is larger than 5 MiB')
      const ids = records.map(record => record.goalId)
      if (ids.some((id, index) => index > 0 && ids[index - 1] >= id)) fail('', 'the records are not in the order of their goal IDs, or one goal has two')
    }
    for (const record of records) {
      const link = images.get(record.goalId)
      if (!link) { fail(record.goalId, 'the goal has no image any more'); continue }
      const [originalFile] = copies(root, link.url), [englishFile] = copies(root, link.urlEn), english = bytesOf(englishFile)
      for (const problem of [...recordProblems(record), ...fileProblems(record, link, bytesOf(originalFile), english)]) fail(record.goalId, problem)
      if (english && packagedSubjects.includes(subject) && !bytesOf(originFile(englishFile))?.toString().startsWith(originText(subject, record.goalId, link))) {
        fail(record.goalId, `${path.basename(originFile(englishFile))} is missing or names another origin than the link, so enter the image again`)
      }
      if (notes.has(record.note)) fail(record.goalId, `the note is the same as that of ${notes.get(record.note)}; every image has a verdict of its own`)
      notes.set(record.note, record.goalId)
      const twin = record.englishSha256 && files.get(record.englishSha256)
      if (twin && twin.originalSha256 !== record.originalSha256) fail(record.goalId, `the English file is that of ${twin.goalId}, which has another German image`)
      files.set(record.englishSha256, record)
      if (record.edition === 'translated') { row.translated += 1; row.bytes += english?.length ?? 0 } else row.languageNeutral += 1
    }
    for (const [goalId, status] of Object.entries(register?.formerStatuses ?? {})) {
      if (!images.has(goalId)) fail(goalId, 'formerStatuses names a goal without an image')
      else if (!text(status) || status === images.get(goalId).reviewStatus) fail(goalId, 'formerStatuses names no earlier review status of the German image')
    }
    const recorded = new Set(records.map(record => record.goalId))
    for (const [goalId, link] of images) {
      if (recorded.has(goalId)) continue
      row.missing += 1
      if (link.urlEn !== undefined || link.reviewStatusEn !== undefined) fail(goalId, 'the English file has no record of its review')
      else if (register?.complete) fail(goalId, 'the English edition is missing')
    }
    return row
  })
  return { failures, rows }
}

/** Enters reviewed images. Nothing is written unless every one of them holds. */
export function addEditions(root, listPath) {
  const list = readJson(listPath), listed = list.map?.(entry => entry.goalId), bytesOf = reader()
  if (!listed?.length) throw new Error('The list is empty.')
  const owners = subjects(root).filter(({ images }) => listed.some(goalId => images.has(goalId)))
  // Another image that no longer holds is a matter of its own and does not stop this list.
  const known = checkEditions(root, owners).failures.filter(failure => !listed.some(goalId => failure.includes(goalId)))
  const refused = [], entered = [], images = new Map()
  for (const { file, replaces, titleEn, descriptionEn, altTextEn, ...record } of list) {
    const { goalId } = record, refuse = message => refused.push(`${goalId}: ${message}`)
    const owner = owners.find(candidate => candidate.images.has(goalId))
    if (!owner) { refuse('no goal with an image has this ID'); continue }
    if (entered.some(other => other.goalId === goalId)) { refuse('the list names this goal twice'); continue }
    entered.push({ subject: owner.subject, goalId })
    owner.register ??= { schemaVersion: 1, landscapeId: owner.catalog.landscapeId, complete: false, images: [] }
    const link = owner.images.get(goalId), before = owner.register.images.find(other => other.goalId === goalId)
    if (record.formerTexts) refuse('the tool itself keeps formerTexts')
    record.formerTexts = before?.formerTexts ?? Object.fromEntries(englishTexts.map(field => [field, link[field] ?? null]))
    const now = Object.fromEntries([...new Set([...recordFields, ...Object.keys(record)])].filter(field => record[field] !== undefined).map(field => [field, record[field]]))
    if (before && JSON.stringify(before) !== JSON.stringify(now) && replaces !== recordDigest(before)) {
      refuse(`the register holds another edition of this image. An entry that changes it names it: "replaces": "${recordDigest(before)}"`)
    }
    if (before && reviewedDigests.some(field => before[field] !== now[field]) && (before.reviewer === now.reviewer || before.note === now.note)) {
      refuse('its images or texts are not those of the recorded review, so it needs a new one: another run and a note of its own')
    }
    owner.register.images = [...owner.register.images.filter(other => other !== before), now].sort((left, right) => left.goalId < right.goalId ? -1 : 1)

    const earlier = copies(root, link.urlEn)
    delete link.urlEn
    delete link.reviewStatusEn
    Object.assign(link, { titleEn, descriptionEn, altTextEn, ...(file && { urlEn: englishUrl(link, goalId, path.extname(file)), reviewStatusEn: 'pilot' }) })
    const [source, published, served] = copies(root, link.urlEn)
    // The files of an earlier edition go, also when the new one has another format or none.
    for (const copy of earlier) if (copy !== served) images.set(copy, null).set(originFile(copy), null)
    if (!file) continue
    const english = bytesOf(path.resolve(path.dirname(listPath), file))
    images.set(source, english).set(published, english)
    if (!packagedSubjects.includes(owner.subject)) continue
    const ownLines = (bytesOf(originFile(source))?.toString() ?? '').split(originEnd(owner.subject)).pop()
    images.set(originFile(source), Buffer.from(originText(owner.subject, goalId, link) + ownLines))
  }
  // The register comes first and the catalog last: a run that is cut off can be repeated and still knows the former texts.
  const written = new Map([...owners.map(({ registerPath, register }) => [registerPath, Buffer.from(registerText(register))]), ...images,
    ...owners.map(({ catalogPath, catalog }) => [catalogPath, Buffer.from(`${JSON.stringify(catalog, null, 2)}\n`)])])
  refused.push(...checkEditions(root, owners, reader(written)).failures.filter(failure => !known.includes(failure)))
  if (refused.length) throw new Error(`Nothing was entered:\n- ${refused.join('\n- ')}`)
  for (const [file, bytes] of written) {
    if (bytes === null) { fs.rmSync(file, { force: true }); continue }
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, bytes)
  }
  return entered
}

function main([command, ...args]) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  if (command === 'add' && args.length === 1) {
    const entered = addEditions(root, path.resolve(args[0]))
    for (const subject of new Set(entered.map(item => item.subject))) {
      console.log(`${subject}: ${entered.filter(item => item.subject === subject).map(item => item.goalId).join(' ')}`)
    }
    return
  }
  if (command !== 'check' || args.length) throw new Error('Usage: goal_image_editions.mjs check | add <list.json>')
  const { failures, rows } = checkEditions(root)
  const line = row => `${row.subject}: ${row.images} images, ${row.translated} in English${row.translated ? ` (${Math.round(row.bytes / row.translated / 1000)} KB on average)` : ''}, `
    + `${row.languageNeutral} without text, ${row.missing} missing`
  rows.forEach(row => console.log(line(row)))
  console.log(line(rows.reduce((sum, row) => Object.fromEntries(Object.keys(sum).map(key => [key, key === 'subject' ? 'All' : sum[key] + row[key]])),
    { subject: 'All', images: 0, translated: 0, languageNeutral: 0, missing: 0, bytes: 0 })))
  if (failures.length) throw new Error(`The English editions of the goal images have ${failures.length} problem(s):\n- ${failures.slice(0, 60).join('\n- ')}`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)) } catch (error) { console.error(error.message); process.exitCode = 1 }
}
