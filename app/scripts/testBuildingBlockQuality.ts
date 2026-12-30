// SPDX-License-Identifier: Apache-2.0
/** The M9 rules of a building block on the real Linear Algebra course, each broken once. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SkillLandscape } from '../src/landscapeTypes'
import {
  evaluateBuildingBlocks, evaluateClosingTask, type Deck, type EvidenceRecord, type EvidenceRegister, type IndispensablePerformances,
} from './lib/buildingBlockQuality'
import { evidenceRecord, preparedRecords, upsertEvidence } from './recordBuildingBlockEvidence'
import { buildPackets } from './buildingBlockPacket'
import { buildingBlockComics, linkText } from './lib/buildingBlockResources'
import { generateBuildingBlockQualityStatus } from './generateBuildingBlockQualityStatus'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const directory = resolve(root, 'curricula/US/MIT_OCW/18.06-aligned')
const original = readFileSync(resolve(directory, 'json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json'), 'utf8')
const decks: Deck[] = readdirSync(resolve(directory, 'json')).filter(name => /_deck\..*\.json$/.test(name)).sort()
  .map(name => ({ file: 'json/' + name, cards: JSON.parse(readFileSync(resolve(directory, 'json', name), 'utf8')).cards }))
const sha = (bytes: Buffer) => 'sha256:' + createHash('sha256').update(bytes).digest('hex')

type Goal = SkillLandscape['goals'][number] & {
  shortKey?: string; description?: string; titleEn?: string; descriptionEn?: string
  examData?: { coveredGoalIds: string[]; scoring: { maxPoints: number; passingPoints: number; steps: { id: string; points: number }[] } }
}
const fresh = () => JSON.parse(original) as SkillLandscape & { goals: Goal[] }
const byKey = (course: { goals: Goal[] }, key: string) => {
  const goal = course.goals.find(entry => entry.shortKey === 'linear-algebra-' + key)
  assert.ok(goal, key)
  return goal
}

// The first closing task of Part I: four goals, multiplied by rows and by columns, a check, and elimination.
const course = fresh()
const { comics, inputs: comicInputs } = buildingBlockComics(course.landscapeId)
const task = byKey(course, 'u1-closing-task')
const scoring = task.examData!.scoring
const covered = task.examData!.coveredGoalIds
const points = new Map(scoring.steps.map(step => [step.id, step.points]))
// One heavy group of steps per covered goal stands in for its performance; the real names live in the course file.
const heavy = [...scoring.steps].sort((a, b) => b.points - a.points)
function performancesFor(steps: string[][], partial = 0): IndispensablePerformances {
  return { schemaVersion: 1, landscapeId: course.landscapeId, assessments: { [task.id]: { shortKey: task.shortKey!,
    performances: covered.map((goalId, index) => ({ id: 'p' + index, goalIds: [goalId], label: 'Leistung', labelEn: 'Performance',
      steps: steps[index], partialPoints: partial })) } } }
}
// Enough steps per goal that leaving them out fails: the heaviest steps until the ceiling drops below the pass mark.
const failing: string[] = []
for (const step of heavy) {
  failing.push(step.id)
  if (scoring.maxPoints - failing.reduce((sum, id) => sum + points.get(id)!, 0) < scoring.passingPoints) break
}
const holding = performancesFor(covered.map(() => failing))
const evaluate = (input: Partial<Parameters<typeof evaluateBuildingBlocks>[1]> & { course?: SkillLandscape } = {}) =>
  evaluateBuildingBlocks(input.course ?? course, { performances: input.performances ?? holding, register: input.register ?? null,
    decks: input.decks ?? decks, comics: input.comics ?? comics, readEvidence: input.readEvidence ?? (() => null) })
const blockOf = (result: ReturnType<typeof evaluate>) => {
  const block = result.buildingBlocks.find(entry => entry.taskId === task.id)
  assert.ok(block, 'the task closes a building block')
  return block
}

// Criterion 2 holds when every covered goal has a performance whose omission fails.
let block = blockOf(evaluate())
assert.equal(block.criteria.closing.met, true, JSON.stringify(block.criteria.closing))
assert.ok(block.performances.every(performance => performance.ceiling < scoring.passingPoints))
assert.equal(evaluate().buildingBlocks.filter(entry => entry.criteria.closing.met).length, 1, 'only the named task is computed')

// Leaving one goal without a performance, or naming one that a learner can skip, keeps it open.
const withoutLast = performancesFor(covered.map(() => failing))
withoutLast.assessments[task.id].performances.pop()
block = blockOf(evaluate({ performances: withoutLast }))
assert.deepEqual(block.criteria.closing.findings, [{ code: 'goalWithoutPerformance', goalId: covered.at(-1) }])
const lightest = [...scoring.steps].sort((a, b) => a.points - b.points)[0].id
block = blockOf(evaluate({ performances: performancesFor(covered.map((_, index) => index ? failing : [lightest])) }))
assert.equal(block.criteria.closing.met, false)
assert.ok(block.criteria.closing.findings.some(finding => finding.code === 'performancePasses' && finding.performanceId === 'p0'))
assert.ok(block.criteria.closing.findings.some(finding => finding.code === 'goalWithoutPerformance' && finding.goalId === covered[0]))
// Credit the rubric still gives within the steps counts against the performance.
const slack = scoring.passingPoints - (scoring.maxPoints - failing.reduce((sum, id) => sum + points.get(id)!, 0))
block = blockOf(evaluate({ performances: performancesFor(covered.map(() => failing), slack) }))
assert.ok(block.criteria.closing.findings.some(finding => finding.code === 'performancePasses'), 'partial credit up to the pass mark')
// Unknown steps and goals of another task are findings, not silent passes.
block = blockOf(evaluate({ performances: performancesFor(covered.map(() => ['no-such-step', ...failing])) }))
assert.ok(block.criteria.closing.findings.some(finding => finding.code === 'stepUnknown'))
const foreign = performancesFor(covered.map(() => failing))
foreign.assessments[task.id].performances[0].goalIds = [byKey(course, 'u2-closing-task-products').id]
assert.ok(blockOf(evaluate({ performances: foreign })).criteria.closing.findings.some(finding => finding.code === 'goalOutsideTask'))
// Reusing a step across different performances is legitimate. Repeating one light step cannot increase its weight.
const repeated = Array<string>(Math.ceil(scoring.maxPoints / points.get(lightest)!)).fill(lightest)
for (const steps of [repeated, []]) {
  const invalid = performancesFor(covered.map((_, index) => index ? failing : steps))
  assert.deepEqual(evaluateClosingTask(task, invalid.assessments[task.id]).result.findings, [{ code: 'invalidPerformance' }])
}
const duplicateName = structuredClone(holding.assessments[task.id])
duplicateName.performances[1].id = 'p0'
assert.deepEqual(evaluateClosingTask(task, duplicateName).result.findings, [{ code: 'invalidPerformance' }])
for (const defect of ['duplicate', 'blank', 'wrong total', 'empty']) {
  const broken = structuredClone(task)
  const steps = broken.examData!.scoring.steps
  if (defect === 'duplicate') steps[0].id = steps[1].id
  if (defect === 'blank') steps[0].id = ''
  if (defect === 'wrong total') steps[0].points += 0.25
  if (defect === 'empty') steps.length = 0
  assert.deepEqual(evaluateClosingTask(broken, holding.assessments[task.id]).result.findings, [{ code: 'invalidRubric' }], defect)
}
// A task without names has one finding, and a pass mark above 85 percent is a finding of its own.
assert.deepEqual(blockOf(evaluate({ performances: { ...holding, assessments: {} } })).criteria.closing.findings, [{ code: 'performancesMissing' }])
const strict = fresh()
byKey(strict, 'u1-closing-task').examData!.scoring.passingPoints = Math.ceil(0.9 * scoring.maxPoints)
assert.ok(blockOf(evaluate({ course: strict })).criteria.closing.findings.some(finding => finding.code === 'passMarkTooHigh'))

// The recorded criteria are bound to the block. With all four records the block reaches M9.
const files = new Map<string, Buffer>()
const record = (criterion: EvidenceRecord['criterion'], extra: Partial<EvidenceRecord> = {}, unitId = block.unitId): EvidenceRecord => {
  const file = `${criterion}${extra.autoPilot === undefined ? '' : extra.autoPilot ? '-autopilot' : '-manual'}.md`
  const bytes = Buffer.from(`# ${criterion}\n\nConfirmed.\n`)
  files.set(file, bytes)
  return { unitId, criterion, file, sha256: sha(bytes), contentSha256: block.contentSha256, result: 'confirmed',
    reader: 'an independent reader', date: '2026-12-19', ...extra }
}
block = blockOf(evaluate())
assert.ok(block.comicsSha256, 'the block has idea comics')
const complete: EvidenceRegister = { schemaVersion: 1, landscapeId: course.landscapeId, records: [
  record('path', { priorKnowledgeSha256: block.priorKnowledgeSha256, comicsSha256: block.comicsSha256 }), record('level'),
  record('chat', { autoPilot: false }), record('chat', { autoPilot: true }), record('acceptance', { comicsSha256: block.comicsSha256 }),
] }
const readEvidence = (file: string) => files.get(file) ?? null
let result = evaluate({ register: complete, readEvidence })
block = blockOf(result)
assert.equal(block.awardedM9, true, JSON.stringify(block.criteria))
assert.equal(result.awardedBlocks, 1)

// A chat run needs both modes.
result = evaluate({ register: { ...complete, records: complete.records.filter(entry => entry.autoPilot !== true) }, readEvidence })
assert.deepEqual(blockOf(result).criteria.chat.findings, [{ code: 'noRecord', autoPilot: true }])
// A changed record file, a rejecting reader and an anonymous one do not count.
result = evaluate({ register: complete, readEvidence: file => file === 'level.md' ? Buffer.from('changed') : readEvidence(file) })
assert.deepEqual(blockOf(result).criteria.level.findings, [{ code: 'changedRecord', file: 'level.md' }])
const rejected = complete.records.map(entry => entry.criterion === 'acceptance' ? { ...entry, result: 'rejected' } : entry)
assert.equal(blockOf(evaluate({ register: { ...complete, records: rejected }, readEvidence })).criteria.acceptance.met, false)
const anonymous = complete.records.map(entry => entry.criterion === 'acceptance' ? { ...entry, reader: ' ' } : entry)
assert.equal(blockOf(evaluate({ register: { ...complete, records: anonymous }, readEvidence })).criteria.acceptance.met, false)

// A changed goal text, rubric, named performance or card makes every record of the block outdated.
const reworded = fresh()
const firstGoal = reworded.goals.find(goal => goal.id === covered[0])!
firstGoal.description = firstGoal.description + ' '
block = blockOf(evaluate({ course: reworded, register: complete, readEvidence }))
assert.equal(block.awardedM9, false)
for (const criterion of ['path', 'level', 'chat', 'acceptance'] as const) {
  assert.ok(block.criteria[criterion].findings.some(finding => finding.code === 'contentChanged'), criterion)
}
const rescored = fresh()
byKey(rescored, 'u1-closing-task').examData!.scoring.steps[0].description += ' '
assert.equal(blockOf(evaluate({ course: rescored, register: complete, readEvidence })).criteria.acceptance.met, false)
const renamed = performancesFor(covered.map(() => failing))
renamed.assessments[task.id].performances[0].label = 'Andere Leistung'
assert.equal(blockOf(evaluate({ performances: renamed, register: complete, readEvidence })).criteria.acceptance.met, false)
const cardGoal = covered.find(goalId => decks.some(deck => deck.cards.some(card => card.originGoalIds?.includes(goalId))))
assert.ok(cardGoal, 'a goal of the task has cards')
const recarded = decks.map(deck => ({ ...deck, cards: deck.cards.map(card => card.originGoalIds?.includes(cardGoal)
  ? { ...card, back: String(card.back) + ' ' } : card) }))
assert.equal(blockOf(evaluate({ decks: recarded, register: complete, readEvidence })).criteria.level.met, false)

// The reading of the path also binds the prior knowledge: a renamed prerequisite outside the block outdates it alone.
const prerequisite = course.goals.find(goal => goal.id === covered[0])!.requires?.find(id => !covered.includes(id))
  ?? course.goals.filter(goal => covered.includes(goal.id)).flatMap(goal => goal.requires ?? []).find(id => !covered.includes(id))
assert.ok(prerequisite, 'a goal of the task builds on a goal outside the block')
const renamedPrior = fresh()
renamedPrior.goals.find(goal => goal.id === prerequisite)!.title += ' '
block = blockOf(evaluate({ course: renamedPrior, register: complete, readEvidence }))
assert.deepEqual(block.criteria.path.findings, [{ code: 'priorKnowledgeChanged', file: 'path.md' }])
assert.equal(block.criteria.acceptance.met, true, 'the other records read the block, not its prior knowledge')
// Even when both titles stay the same, a change to either text in the full prior packet invalidates the path.
for (const field of ['description', 'descriptionEn'] as const) {
  const revised = fresh()
  const priorGoal = (revised.goals as Goal[]).find(goal => goal.id === prerequisite)!
  assert.ok(priorGoal[field])
  priorGoal[field] += '\n\nAdditional example.'
  const reread = blockOf(evaluate({ course: revised, register: complete, readEvidence }))
  assert.deepEqual(reread.criteria.path.findings, [{ code: 'priorKnowledgeChanged', file: 'path.md' }], field)
  for (const criterion of ['level', 'chat', 'acceptance'] as const) assert.ok(reread.criteria[criterion].met)
}

// The whole walk is bound to every block and to the map, with and without AutoPilot.
result = evaluate({ register: complete, readEvidence })
const courseRoot = course.goals.find(goal => goal.shortKey === 'linear-algebra-root')!.id
const walk = (autoPilot: boolean) => ({ ...record('walk', { autoPilot }, courseRoot), contentSha256: result.courseSha256 })
const walked: EvidenceRegister = { ...complete, records: [...complete.records, walk(false), walk(true)] }
assert.equal(evaluate({ register: walked, readEvidence }).walk.met, true)
assert.equal(evaluate({ course: reworded, register: walked, readEvidence }).walk.met, false, 'a changed block is walked again')

const baseline = evaluate({ register: walked, readEvidence })
// Folder and opening material is read on the whole walk. Its final-exam notes do not belong to any one block.
for (const field of ['description', 'descriptionEn', 'url'] as const) {
  const revised = fresh()
  const link = field === 'url' ? byKey(revised, 'part-1-opening').resourceLinks![0]
    : byKey(revised, 'root').resourceLinks!.find(item => item.type === 'solution')!
  assert.ok(link[field])
  link[field] += '#revision'
  const next = evaluate({ course: revised, register: walked, readEvidence })
  assert.deepEqual(next.buildingBlocks, baseline.buildingBlocks)
  assert.equal(next.walk.met, false, field)
}
// Each edit changes only the block that presents the material, and invalidates the walk of this course.
function checkLocalEdit(input: Parameters<typeof evaluate>[0]) {
  const next = evaluate({ ...input, register: walked, readEvidence })
  const changed = next.buildingBlocks.filter((item, index) => item.contentSha256 !== baseline.buildingBlocks[index].contentSha256)
  assert.deepEqual(changed.map(item => item.taskId), [task.id])
  assert.equal(next.walk.met, false)
  for (const criterion of ['path', 'level', 'chat', 'acceptance'] as const) {
    assert.ok(changed[0].criteria[criterion].findings.some(finding => finding.code === 'contentChanged'), criterion)
  }
}
for (const field of ['description', 'descriptionEn'] as const) {
  const revised = fresh()
  byKey(revised, 'u1-closing-task')[field] += ' Hint.'
  checkLocalEdit({ course: revised })
}
const row = byKey(course, 'u1-row-picture')
for (const edit of ['practice section', 'practice URL', 'video', 'image', 'learning order']) {
  const revised = fresh()
  const practice = byKey(revised, 'u1-closing-task').resourceLinks!.find(link => link.type === 'practice')!
  const goal = byKey(revised, 'u1-row-picture')
  if (edit === 'practice section') practice.sections = ['Problem 2']
  if (edit === 'practice URL') practice.url += '#b'
  if (edit === 'video') goal.resourceLinks!.find(link => link.resourceType === 'video')!.descriptionEn += ' Hint.'
  if (edit === 'image') goal.resourceLinks!.find(link => link.type === 'goal-visualization')!.altText += ' Hinweis.'
  if (edit === 'learning order') goal.requires.push(byKey(course, 'u1-matrix-form').id)
  checkLocalEdit({ course: revised })
}
// Revoking review of a separate English image changes the delivered file. Its translated text remains.
const imageOf = (source: typeof course) => byKey(source, 'u1-row-picture').resourceLinks!.find(link => link.resourceType === 'image')!
const approved = imageOf(course)
assert.ok(approved.urlEn && approved.urlEn !== approved.url)
assert.equal(linkText(approved, 'en').url, approved.urlEn)
const fallback = fresh()
delete imageOf(fallback).reviewStatusEn
checkLocalEdit({ course: fallback })
const unreviewed = linkText(imageOf(fallback), 'en')
assert.equal(unreviewed.url, approved.url)
assert.equal(unreviewed.altText, approved.altTextEn)
assert.deepEqual(linkText({ ...approved, urlEn: '/unused.png', reviewStatusEn: 'rejected' }, 'en'), unreviewed)
assert.equal(linkText({ ...approved, titleEn: ' ' }, 'en').title, approved.title)
const equivalent = fresh()
imageOf(equivalent).reviewStatusEn = 'approved'
const web = byKey(equivalent, 'u1-closing-task').resourceLinks![0]
web.urlEn = 'https://example.org/unused'
assert.equal(evaluate({ course: equivalent, register: walked, readEvidence }).walk.met, true, 'unchanged delivered resources')
// Moving an outside prerequisite between two local goals changes the path even when the prior set is unchanged.
const reassigned = fresh()
const dot = byKey(reassigned, 'u0-dot-product').id
const product = byKey(reassigned, 'u1-matrix-vector-product')
product.requires = product.requires.filter(id => id !== dot)
byKey(reassigned, 'u1-column-picture').requires.push(dot)
const reassignedBlock = blockOf(evaluate({ course: reassigned, register: walked, readEvidence }))
assert.deepEqual(reassignedBlock.criteria.path.findings, [{ code: 'priorKnowledgeChanged', file: 'path.md' }])
assert.ok(reassignedBlock.criteria.level.met)
// A comic counts for the path reading and the acceptance of its block. Level, chats, the walk and every other block stay.
function checkComicEdit(edited: typeof comics) {
  const next = evaluate({ comics: edited, register: walked, readEvidence })
  assert.equal(next.courseSha256, baseline.courseSha256)
  assert.equal(next.walk.met, true)
  const index = baseline.buildingBlocks.findIndex(item => item.taskId === task.id)
  const { comicsSha256, criteria: { path, acceptance, ...untouched }, awardedM9, ...rest } = next.buildingBlocks[index]
  const { comicsSha256: before, criteria: { path: read, acceptance: accepted, ...unread }, awardedM9: awarded, ...same } = baseline.buildingBlocks[index]
  assert.ok(awarded && read.met && accepted.met)
  assert.notEqual(comicsSha256, before)
  assert.equal(awardedM9, false)
  assert.deepEqual([path, acceptance], ['path.md', 'acceptance.md'].map(file => ({ met: false, findings: [{ code: 'comicsChanged', file }] })))
  assert.deepEqual([untouched, rest], [unread, same])
  assert.deepEqual(next.buildingBlocks.toSpliced(index, 1), baseline.buildingBlocks.toSpliced(index, 1))
}
for (const language of ['de', 'en'] as const) {
  const revised = structuredClone(comics)
  revised.get(row.id)![language]!.panels![0] += ' Hint.'
  checkComicEdit(revised)
  const alternate = structuredClone(comics)
  alternate.get(row.id)![language]!.altText += ' Hint.'
  checkComicEdit(alternate)
}
const removed = new Map(comics)
removed.delete(row.id)
checkComicEdit(removed)
const metadata = structuredClone(comics)
Object.assign(metadata.get(row.id)!.de!, { keywords: ['new tag'] })
assert.deepEqual(evaluate({ comics: metadata, register: walked, readEvidence }), baseline, 'unused comic metadata')
const generated = generateBuildingBlockQualityStatus().courses.find(entry => entry.landscapeId === course.landscapeId)!
// Comics and maps of other subjects leave the report of this course as it is.
const mapReport = 'docs/qa-ci/status/learning-unit-quality-status.json'
for (const shared of ['scripts/config/comic-sets.json', mapReport]) assert.ok(!(shared in generated.inputs), shared)
const ownMap = (JSON.parse(readFileSync(resolve(root, mapReport), 'utf8')) as { courses: { landscapeId: string; evidenceSha256: string }[] })
  .courses.find(entry => entry.landscapeId === course.landscapeId)!
assert.match(ownMap.evidenceSha256, /^sha256:[0-9a-f]{64}$/)
assert.equal(generated.mapEvidenceSha256, ownMap.evidenceSha256)
assert.ok([...comicInputs.keys()].some(path => path.endsWith('/comics/u1/oer-handouts.json')))
for (const [path, bytes] of comicInputs) assert.equal(generated.inputs[path], sha(bytes), path)

// The recorder binds the digests the evaluator computes now and keeps one record per unit, criterion, mode and file.
const current = { ...evaluate(), rootUnitId: courseRoot }
const reading = Buffer.from('# Reading\n\nVerdict: confirmed\n')
const fresh1 = blockOf(evaluate())
const input = { unitId: fresh1.unitId, criterion: 'path', file: 'u1-path.md', bytes: reading as Buffer | null,
  result: 'confirmed', reader: 'an independent reader', date: '2026-12-19' }
const readings = (file: string) => file === 'u1-path.md' ? reading : file === 'u1-level.md' ? reading : null
let register = upsertEvidence({ schemaVersion: 1, landscapeId: course.landscapeId, records: [] }, evidenceRecord(current, input))
assert.deepEqual(register.records[0], { unitId: fresh1.unitId, criterion: 'path', file: 'u1-path.md', sha256: sha(reading),
  contentSha256: fresh1.contentSha256, priorKnowledgeSha256: fresh1.priorKnowledgeSha256, comicsSha256: fresh1.comicsSha256,
  result: 'confirmed', reader: 'an independent reader', date: '2026-12-19' })
assert.equal(blockOf(evaluate({ register, readEvidence: readings })).criteria.path.met, true)
register = upsertEvidence(register, evidenceRecord(current, { ...input, criterion: 'level', file: 'u1-level.md' }))
register = upsertEvidence(register, evidenceRecord(current, { ...input, date: '2026-12-20' }))
assert.deepEqual(register.records.map(entry => [entry.criterion, entry.date]), [['path', '2026-12-20'], ['level', '2026-12-19']],
  'the same file replaces its record, and records stay in criterion order')
assert.equal(blockOf(evaluate({ register, readEvidence: readings })).criteria.level.met, true)
assert.throws(() => upsertEvidence(register, evidenceRecord(current, { ...input, criterion: 'acceptance' })), /already records path/)
// Only the path and the acceptance of a block with comics name them.
assert.equal(evidenceRecord(current, { ...input, criterion: 'acceptance' }).comicsSha256, fresh1.comicsSha256)
assert.ok(!('comicsSha256' in evidenceRecord(current, { ...input, criterion: 'level' })))
const plain = current.buildingBlocks.find(entry => !entry.comicsSha256)!
assert.ok(!('comicsSha256' in evidenceRecord(current, { ...input, unitId: plain.unitId })))
for (const wrong of [{ criterion: 'closing' }, { file: 'U1 path.md' }, { file: 'review.json' }, { bytes: null },
  { result: 'Confirmed' }, { reader: ' ' }, { date: '2026-02-30' }, { autoPilot: true }, { unitId: courseRoot }]) {
  assert.throws(() => evidenceRecord(current, { ...input, ...wrong }), JSON.stringify(wrong))
}
assert.throws(() => evidenceRecord(current, { ...input, criterion: 'chat' }), /needs --auto-pilot/)
assert.throws(() => evidenceRecord(current, { ...input, criterion: 'walk', autoPilot: false }), /course's own unit/)
assert.equal(evidenceRecord(current, { ...input, unitId: courseRoot, criterion: 'walk', autoPilot: false }).contentSha256,
  current.courseSha256)

// A chat walk hands over the records of all its confirmed blocks at once: every one holds, or none is entered.
const ofWalk = current.buildingBlocks.slice(0, 2).flatMap((entry, at) => [false, true].map(autoPilot => ({
  unitId: entry.unitId, criterion: 'chat', autoPilot, file: `b${at}-chat-${autoPilot ? 'autopilot' : 'manual'}.json`,
  sha256: sha(Buffer.from(`${at} ${autoPilot}`)), contentSha256: entry.contentSha256, result: 'confirmed', reader: 'a chat walk', date: '2026-12-24' })))
const ofFile = (file: string) => {
  const [, at, mode] = /^b(\d)-chat-(\w+)\.json$/.exec(file) ?? []
  return at ? Buffer.from(`${at} ${mode === 'autopilot'}`) : null
}
const entered = preparedRecords(current, ofWalk, ofFile).reduce(upsertEvidence, register)
assert.equal(entered.records.length, register.records.length + 4)
assert.deepEqual(evaluate({ register: entered, readEvidence: file => readings(file) ?? ofFile(file) }).buildingBlocks
  .filter(entry => entry.criteria.chat.met).map(entry => entry.unitId), current.buildingBlocks.slice(0, 2).map(entry => entry.unitId))
for (const [wrong, reason] of [[{ sha256: sha(reading) }, /another version of the file/], [{ contentSha256: sha(reading) }, /another content/],
  [{ file: 'absent.json' }, /Missing evidence file/], [{ file: '../b0-chat-manual.json' }, /Invalid evidence file name/]] as const) {
  assert.throws(() => preparedRecords(current, [ofWalk[0], { ...ofWalk[1], ...wrong }], ofFile), reason)
}
assert.throws(() => preparedRecords(current, [], ofFile), /no record/)

// Every building block of the real course has one closing task and its own digest.
const all = evaluate().buildingBlocks
assert.equal(all.length, 38)
assert.ok(all.every(entry => entry.taskId && entry.goalIds.length >= 1 && entry.goalIds.length <= 8))
assert.equal(new Set(all.map(entry => entry.contentSha256)).size, all.length)

// A reading made without the additional prerequisites of a closing task cannot establish its path.
const properties = byKey(course, 'u9-closing-task-properties')
const orthonormal = byKey(course, 'u8-orthonormal-columns')
const omitted = fresh()
byKey(omitted, 'u9-closing-task-properties').requires = properties.requires.filter(id => id !== orthonormal.id)
const oldBlock = evaluate({ course: omitted }).buildingBlocks.find(entry => entry.taskId === properties.id)!
const oldPath = record('path', { contentSha256: oldBlock.contentSha256, priorKnowledgeSha256: oldBlock.priorKnowledgeSha256,
  comicsSha256: oldBlock.comicsSha256! }, oldBlock.unitId)
const updated = evaluate({ register: { ...complete, records: [oldPath] }, readEvidence })
  .buildingBlocks.find(entry => entry.taskId === properties.id)!
assert.deepEqual(updated.criteria.path.findings, [{ code: 'priorKnowledgeChanged', file: oldPath.file }])
// The same set of prerequisites at a different stage must also require a new reading.
const earlier = fresh()
byKey(earlier, 'u9-big-formula').requires.push(orthonormal.id)
const moved = evaluate({ course: earlier }).buildingBlocks.find(entry => entry.taskId === properties.id)!
assert.equal(moved.contentSha256, updated.contentSha256)
assert.notEqual(moved.priorKnowledgeSha256, updated.priorKnowledgeSha256)
const revisedTaskPrior = fresh()
byKey(revisedTaskPrior, 'u8-orthonormal-columns').descriptionEn += '\n\nAdditional example.'
const revisedTask = evaluate({ course: revisedTaskPrior }).buildingBlocks.find(entry => entry.taskId === properties.id)!
assert.equal(revisedTask.contentSha256, updated.contentSha256)
assert.notEqual(revisedTask.priorKnowledgeSha256, updated.priorKnowledgeSha256)

// Each list includes the direct additions and a prerequisite that only their transitive closure supplies.
const assessmentOnly = new Map([
  ['part-1-exam', ['u6b-matrix-spaces', 'u6b-incidence-matrix', 'u3-symmetric-matrices']],
  ['u9-properties', ['u8-orthonormal-columns', 'u7-orthogonal-vectors']],
  ['part-3-exam', ['u11-markov-steady-state', 'u14-signal-compression', 'u11-markov-matrices']],
])
// The joint card needs both expansions. Only the second block secures the other expansion as prior knowledge.
const leibniz = byKey(course, 'u9-big-formula')
const cofactor = byKey(course, 'u9-cofactors')
for (const language of ['de', 'en'] as const) {
  const { blocks } = buildPackets(language)
  // The catalog summary can reveal the pass mark and the weights. Only the grader should see it.
  assert.deepEqual(blocks.map(packet => packet.taskId), all.map(block => block.taskId))
  for (const { taskId, label, partA, prior, partB } of blocks) {
    const goal = course.goals.find(entry => entry.id === taskId) as Goal
    const { taskContent, taskContentEn, scoring } = goal.examData!
    const title = language === 'de' ? goal.title : goal.titleEn
    const description = language === 'de' ? goal.description : goal.descriptionEn
    const content = language === 'de' ? taskContent : taskContentEn
    const context = `${label} (${language})`
    assert.ok(title && description && content, context)
    const question = partA.slice(0, -1).split('\n\n## Practice linked from the closing task ', 1)[0]
      .split('\n\n## Closing task · ')[1]
    assert.equal(question, `${title}\n\n${content}`, context)
    assert.doesNotMatch(partA + prior, /Bestehensgrenze|pass mark/iu, context)
    assert.ok(!partA.includes(description), context)
    assert.ok(partB.includes(`## Catalog description of the closing task\n\n${description}\n\n`), context)
    assert.ok(partB.includes(`## Scoring: ${scoring.maxPoints} points, pass mark ${scoring.passingPoints}\n`), context)
  }
  const alternative = comics.get(row.id)![language]!.altText
  assert.ok(alternative && blocks.find(entry => entry.taskId === task.id)!.partA.includes(`- Alternative text: ${alternative}`))
  assert.deepEqual(blocks.filter(entry => entry.assessmentOnlyGoalIds?.length).map(entry => entry.label), [...assessmentOnly.keys()])
  for (const [label, examples] of assessmentOnly) {
    const packet = blocks.find(entry => entry.label === label)!
    const heading = 'Additional prior knowledge for the closing task only'
    const [learning, assessment] = packet.partA.split(heading)
    const [, full] = packet.prior.split(heading)
    assert.ok(assessment.includes('## Closing task'))
    assert.ok(packet.assessmentOnlyGoalIds!.every(id => !packet.priorGoalIds.includes(id) && !packet.goalIds.includes(id)))
    for (const key of examples) {
      const required = byKey(course, key)
      const title = language === 'de' ? required.title : required.titleEn!
      assert.ok(packet.assessmentOnlyGoalIds!.includes(required.id))
      assert.ok(!learning.includes(`- **${title}**`))
      assert.ok(assessment.includes(`- **${title}**`))
      assert.ok(full.includes(language === 'de' ? required.description.trim() : required.descriptionEn!.trim()))
    }
  }
  const first = blocks.find(entry => entry.label === 'u9-properties')!
  const second = blocks.find(entry => entry.label === 'u9-cofactors')!
  const joint = decks.filter(deck => deck.file.endsWith(`.${language}.json`)).flatMap(deck => deck.cards)
    .find(card => card.originGoalIds?.includes(leibniz.id) && card.originGoalIds.includes(cofactor.id))
  assert.ok(joint)
  const [prepared, deferred] = first.partB.split('## Shared cards requiring additional goals (1)')
  assert.ok(deferred)
  assert.match(prepared, /## Cards of the block \(3\)/u)
  assert.ok(!prepared.includes(String(joint.front)))
  assert.ok(deferred.includes(`additional goal, \`${cofactor.id}\``))
  assert.match(second.partB, /## Cards of the block \(3\)/u)
  assert.ok(!second.partB.includes('## Shared cards requiring additional goals'))
  assert.ok(second.partB.includes(`prior knowledge, \`${leibniz.id}\``))
  for (const section of [deferred, second.partB]) {
    assert.ok(section.includes(joint.id))
    assert.ok(section.includes(String(joint.front)))
    assert.ok(section.includes(String(joint.back)))
  }
}
console.log(`Building-block quality: the M9 rules hold on ${all.length} building blocks of the real course.`)
