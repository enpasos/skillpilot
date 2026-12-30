// SPDX-License-Identifier: Apache-2.0
/** M9 of a school block: where its parts come from, and that a changed part takes the evidence away. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { SkillLandscape } from '../src/landscapeTypes'
import { evaluateSchoolCourses, schoolCourses, schoolStatus } from './generateSchoolBuildingBlockStatus'
import type { EvidenceRecord, EvidenceRegister } from './lib/buildingBlockQuality'
import type { BlockComics } from './lib/buildingBlockResources'
import { KnowledgeContextIndex, type ContextLandscape } from './lib/knowledgeContext'
import { evaluateSchoolCourse, foreignTargetProblems, withSharedBlocks, type SchoolBlock, type SchoolCourse } from './lib/schoolBuildingBlocks'

const goal = (id: string, extra: object = {}) => ({ id, title: id, titleEn: id, description: 'Text', descriptionEn: 'Text',
  type: 'atomic', contains: [], requires: [] as string[], ...extra })
const exam = (id: string, coveredGoalIds: string[], extra: object = {}) => goal(id, { requires: coveredGoalIds, examData: {
  reviewStatus: 'released', coveredGoalIds,
  scoring: { maxPoints: 10, passingPoints: 8, steps: [{ id: 'A', points: 5 }, { id: 'B', points: 5 }] },
}, ...extra })
const fixture = () => ({
  course: { schemaVersion: 1, subject: 'mathematik', blocks: [
    { id: 'block', title: 'Block', titleEn: 'Block', question: 'Warum?', idea: 'Darum.', term: 'Q2', level: 'G', goalIds: ['a', 'b'] },
  ] } as SchoolCourse,
  catalog: { landscapeId: 'math', goals: [goal('before'), goal('a', { requires: ['before'] }), goal('b', { requires: ['a'] }),
    exam('task', ['a', 'b']), exam('part', ['a'])] } as unknown as SkillLandscape,
  decks: [{ file: 'deck.de.json', cards: [{ id: 'card', front: 'Frage', originGoalIds: ['a'] }] }],
  lessons: [{ goalId: 'a', de: 'Erklärung', en: 'Explanation' }, { goalId: 'b', de: 'Erklärung', en: 'Explanation' }],
  exercises: [{ goalId: 'a', de: { prompt: 'Übung' } }, { goalId: 'b', de: { prompt: 'Übung' } }],
  performances: { schemaVersion: 1 as const, landscapeId: 'math', assessments: { task: { shortKey: 'task', performances: [
    { id: 'p1', goalIds: ['a'], label: 'A', labelEn: 'A', steps: ['A'], partialPoints: 0 },
    { id: 'p2', goalIds: ['b'], label: 'B', labelEn: 'B', steps: ['B'], partialPoints: 0 },
  ] } } },
  comics: new Map() as BlockComics,
  register: null as EvidenceRegister | null,
})
const bytes = Buffer.from('Read.')
const evaluate = (data: ReturnType<typeof fixture>) => evaluateSchoolCourse(data.course, data.catalog, {
  ...data, readEvidence: () => bytes,
  knowledge: new KnowledgeContextIndex([data.catalog as unknown as ContextLandscape]),
}).buildingBlocks[0]

// The task that covers exactly the block's goals closes it. The task for a part of them does not.
const base = evaluate(fixture())
assert.equal(base.taskId, 'task')
assert.deepEqual(base.missing, [])
assert.equal(base.criteria.closing.met, true, JSON.stringify(base.criteria.closing))
assert.equal(base.awardedM9, false)

// With all records the block reaches M9.
const registered = () => {
  const data = fixture()
  const record = (criterion: EvidenceRecord['criterion'], extra: Partial<EvidenceRecord> = {}): EvidenceRecord => ({
    unitId: 'block', criterion, file: `${criterion}.md`, sha256: 'sha256:' + createHash('sha256').update(bytes).digest('hex'),
    contentSha256: base.contentSha256, result: 'confirmed', reader: 'an independent reader', date: '2026-12-22', ...extra })
  data.register = { schemaVersion: 1, landscapeId: 'math', records: [
    record('path', { priorKnowledgeSha256: base.priorKnowledgeSha256 }), record('level'),
    record('chat', { autoPilot: false }), record('chat', { autoPilot: true }), record('acceptance')] }
  return data
}
assert.equal(evaluate(registered()).awardedM9, true)

// Each part of the block belongs to what was read.
type Data = ReturnType<typeof fixture>
const goalOf = (data: Data, id: string) => (data.catalog.goals as { id: string; description?: string }[]).find(entry => entry.id === id)!
const changes: Record<string, (data: Data) => void> = {
  goal: data => { goalOf(data, 'a').description += ' Neu.' },
  task: data => { goalOf(data, 'task').description += ' Neu.' },
  card: data => { data.decks[0].cards[0].front = 'Andere Frage' },
  lesson: data => { data.lessons[0].en = 'Another explanation' },
  exercise: data => { data.exercises[0].de.prompt = 'Andere Übung' },
  question: data => { data.course.blocks[0].question = 'Weshalb?' },
}
for (const [name, change] of Object.entries(changes)) {
  const data = registered()
  change(data)
  const block = evaluate(data)
  assert.equal(block.awardedM9, false, name)
  assert.ok(block.criteria.acceptance.findings.some(finding => finding.code === 'contentChanged'), name)
}
// Earlier work is bound by the path alone. Another block's task, or a new place in the calendar, changes nothing.
const prior = registered()
goalOf(prior, 'before').description += ' Neu.'
assert.deepEqual(evaluate(prior).criteria.path.findings, [{ code: 'priorKnowledgeChanged', file: 'path.md' }])
assert.equal(evaluate(prior).criteria.acceptance.met, true)
const unrelated = registered()
goalOf(unrelated, 'part').description += ' Neu.'
unrelated.course.blocks[0].term = 'Q1'
assert.equal(evaluate(unrelated).awardedM9, true)

// The first comic of a block asks for its path and its acceptance again. Level and chats never used one.
const illustrated = registered()
illustrated.comics = new Map([['a', { goalId: 'a', de: { title: 'Comic' } }]])
const drawn = evaluate(illustrated)
assert.equal(base.comicsSha256, null)
assert.equal(drawn.contentSha256, base.contentSha256)
for (const criterion of ['path', 'acceptance'] as const) {
  assert.deepEqual(drawn.criteria[criterion].findings, [{ code: 'comicsChanged', file: `${criterion}.md` }])
}
assert.ok(drawn.criteria.level.met && drawn.criteria.chat.met)

// A goal image belongs to the block with its texts. Its English edition has a reading of its own, so the block keeps its
// evidence when the register of the subject records one. An English text that no record covers still belongs to the block.
const pictured = (image: object, former: Record<string, string | null> | null = null) => {
  const data = registered()
  Object.assign(goalOf(data, 'a'), { resourceLinks: [{ type: 'goal-visualization', title: 'Bild', titleEn: 'Image', url: '/a.png', altText: 'Kugel', ...image }] })
  return evaluate({ ...data, ...(former && { formerEnglishTexts: new Map([['a', former]]) }) }).contentSha256
}
const plain = pictured({}), edition = { titleEn: 'A ball', descriptionEn: 'A ball', altTextEn: 'A ball', urlEn: '/a.en.png', reviewStatusEn: 'pilot' }
const formerTexts = { titleEn: 'Image', descriptionEn: null, altTextEn: null }
assert.notEqual(plain, base.contentSha256)
assert.equal(pictured(edition, formerTexts), plain)
for (const change of [{ url: '/b.png' }, { title: 'Anderes Bild' }, { altText: 'Würfel' }]) {
  assert.notEqual(pictured({ ...edition, ...change }, formerTexts), plain, JSON.stringify(change))
}
for (const unrecorded of [edition, { titleEn: 'A ball' }]) assert.notEqual(pictured(unrecorded), plain, JSON.stringify(unrecorded))

// What is missing is named.
const missing = (change: (data: Data) => void) => { const data = registered(); change(data); return evaluate(data) }
assert.deepEqual(missing(data => { data.exercises.pop() }).missing, ['exercise'])
assert.deepEqual(missing(data => { data.lessons.pop() }).missing, ['lesson'])
assert.deepEqual(missing(data => { data.course.blocks[0].goalIds.push('planned') }).missing, ['goal', 'closingTask', 'lesson', 'exercise'])
assert.equal(missing(data => { data.course.blocks[0].taskId = 'part' }).taskId, null, 'a named task has to cover the block')
for (const extra of [{ examData: { ...(exam('x', ['a', 'b']) as unknown as { examData: object }).examData, reviewStatus: 'draft' } },
  { extendedData: { applicabilityProjection: 'excluded' } }]) {
  assert.deepEqual(missing(data => { Object.assign(goalOf(data, 'task'), extra) }).missing, ['closingTask'])
}
const two = missing(data => { (data.catalog.goals as object[]).push(exam('second', ['a', 'b'])) })
assert.equal(two.taskId, null, 'two candidates need a decision')
// A register of another subject proves nothing.
assert.equal(missing(data => { data.register!.landscapeId = 'physics' }).awardedM9, false)

// A course can take a whole block of another subject. It gives the block a place, and the result is the one of its owner.
const owner = registered()
const taker = (change: object = {}) => withSharedBlocks({ schemaVersion: 1, subject: 'physik',
  blocks: [{ id: 'block', from: 'mathematik', term: 'E1', level: 'E', ...change } as SchoolBlock] }, () => owner.course)
const own = { ...fixture(), catalog: { landscapeId: 'physics', goals: [] } as unknown as SkillLandscape }
const taken = (shared: boolean) => evaluateSchoolCourse(taker(), own.catalog, { ...own, readEvidence: () => null,
  knowledge: new KnowledgeContextIndex([owner.catalog as unknown as ContextLandscape]), ...(shared && { shared: () => evaluate(owner) }) })
assert.deepEqual(taken(true).buildingBlocks, [{ ...evaluate(owner), from: 'mathematik', term: 'E1', level: 'E' }])
assert.equal(taken(true).awardedBlocks, 1)
assert.throws(() => taken(false), /no result from mathematik/)
assert.throws(() => taker({ id: 'nobody' }), /does not own this block/)
assert.throws(() => taker({ question: 'Eigene Frage?' }), /only a place of its own/)

// A view of that course names the whole block with its closing task as targets, and no other goal of the subject.
const lent: SchoolCourse = { schemaVersion: 1, subject: 'physik', blocks: [{ ...taker().blocks[0], goalIds: ['a', 'b'], taskId: 'task' }] }
const foreign = (targets: string[], preparations: string[] = [], course = lent) => foreignTargetProblems('physik', course, targets, {
  preparations, subjectOf: id => id === 'own' ? 'physik' : 'mathematik', isDeck: id => id === 'deck' }).map(problem => [problem.goalId, problem.message.split(' ', 4).join(' ')])
assert.deepEqual(foreign(['own', 'deck', 'a', 'b', 'task']), [])
assert.deepEqual(foreign(['a', 'task']).map(([id]) => id), ['a', 'task'])
// A Land that demands one goal of the block may prepare the others there, but the block keeps its closing task.
assert.deepEqual(foreign(['a', 'task'], ['b']), [])
assert.deepEqual(foreign(['a', 'b'], ['task']).map(([id]) => id), ['a', 'b'])
assert.deepEqual(foreign(['own', 'stray']), [['stray', 'names a goal of']])
assert.deepEqual(foreign(['own', 'deck'], [], { ...lent, blocks: [] }), [['deck', 'names a goal of']],
  'a course without shared blocks takes no deck either')

// The real courses: every block once, with its own digest, and a report that agrees with itself.
const real = evaluateSchoolCourses()
assert.deepEqual(real.map(course => course.subject), schoolCourses.map(course => course.subject))
for (const course of real) {
  assert.equal(new Set(course.buildingBlocks.map(block => block.unitId)).size, course.blocks)
  assert.equal(new Set(course.buildingBlocks.map(block => block.contentSha256)).size, course.blocks)
}
for (const row of schoolStatus(real).courses) {
  assert.equal(row.buildingBlocks.filter(block => block.taskId === null).length, row.missing.closingTask)
  assert.equal(row.buildingBlocks.filter(block => block.awardedM9).length, row.awardedBlocks)
}
// A new edition starts as a copy of the former one. Its closing task names the file it was written in, not the copied one.
const root = fileURLToPath(new URL('../../', import.meta.url))
const file = <T>(path: string) => JSON.parse(readFileSync(root + path, 'utf8')) as T
for (const { subject, catalog } of schoolCourses) {
  const tasks = new Set(file<SchoolCourse>(`scripts/config/canonical-course-${subject}.json`).blocks.map(block => block.taskId))
  for (const task of file<SkillLandscape>(`curricula/DE/Gymnasium/canonical/${catalog}`).goals.filter(entry => tasks.has(entry.id))) {
    const source = (task.examData as { sourceArtifactPath?: string } | undefined)?.sourceArtifactPath
    if (source?.endsWith('/author-assessment.json')) assert.equal(file<{ id: string }>(source).id, task.id, source)
  }
}
console.log('School building blocks: parts, evidence and report agree.')
