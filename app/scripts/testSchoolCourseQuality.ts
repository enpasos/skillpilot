// SPDX-License-Identifier: Apache-2.0
/** M8 and M9 of a whole school course: one small course that has both, and one change per condition that takes it away. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import type { SkillLandscape } from '../src/landscapeTypes'
import type { CompositionView } from '../src/utils/authoring/compositionViewAuthoring'
import type { BlockGoal, EvidenceRecord } from './lib/buildingBlockQuality'
import { closingTask, type SchoolBlock, type SchoolBlockResult } from './lib/schoolBuildingBlocks'
import {
  evaluateWholeCourse, walkParts, wholeCourseKeys, wholeCourseLevel,
  type CourseRequirements, type GoalPlace, type OpenPoint, type SchoolCourseMap, type WholeCourseKey,
} from './lib/schoolCourseQuality'
import { evidenceRecord, upsertEvidence } from './recordBuildingBlockEvidence'

type Goal = BlockGoal & Record<string, unknown>
const goal = (id: string, requires: string[] = [], extra: object = {}) => ({ id, title: `Ziel ${id}`, titleEn: `Goal ${id}`,
  description: 'Text', descriptionEn: 'Text', type: 'atomic', contains: [], requires, ...extra }) as unknown as Goal
const exam = (id: string, coveredGoalIds: string[], points = 10, requires = coveredGoalIds) => goal(id, requires, { examData: {
  reviewStatus: 'released', coveredGoalIds, taskContent: '**A.** Berechne 2 mal 3.', solutionContent: '**A.** Das Ergebnis ist 6.',
  scoring: { maxPoints: points, passingPoints: points / 2, steps: [{ id: 'A', points, description: 'Das Ergebnis stimmt.' }] } } })
const block = (id: string, term: string, level: string, goalIds: string[]): SchoolBlock => ({ id, term, level, goalIds,
  title: `Baustein ${id}`, titleEn: `Block ${id}`, question: `Was ist ${id}?`, questionEn: `What is ${id}?`, idea: `Eine Idee zu ${id}.` })

/** Grades 9 and 10, a basic course in E1 and Q1, one advanced block, one extension, and a folder with three blocks. */
function fixture() {
  const blocks = [block('A', '9', 'I', ['a1', 'a2']), block('B', '9', 'I', ['b']), block('C', '10', 'I', ['c']),
    block('D', 'E1', 'E', ['d']), block('F', 'Q1', 'G', ['f']), block('L', 'Q1', 'L', ['l']), block('X', 'frei', 'X', ['x'])]
  const paper = (course: WholeCourseKey, taskIds: string[]) => ({ id: `paper-${course}`, course, title: `Arbeit ${course}`, titleEn: `Paper ${course}`,
    minutes: 255, passShare: 0.45, parts: [{ choose: 1, taskIds }] })
  const folder = { id: 'folder', title: 'Ordner', titleEn: 'Folder', question: 'Wie hängt das zusammen?', questionEn: 'How does it fit together?',
    children: ['A', 'B', 'C'], closingBlockId: 'C' }
  const course: SchoolCourseMap = { schemaVersion: 1, subject: 'chemie', blocks, folders: { seki: [folder], gk: [], lk: [] },
    papers: [paper('seki', ['paper-1', 'paper-2']), paper('gk', ['paper-3']), paper('lk', ['paper-4'])] }
  const goals = [goal('a1'), goal('a2', ['a1']), goal('b', ['other']), goal('c', ['a2', 'b']), goal('d', ['c']), goal('f', ['d']),
    goal('l', ['f']), goal('x', ['l']), ...blocks.map(item => exam(`task-${item.id}`, [...item.goalIds])),
    exam('paper-1', ['b', 'c']), exam('paper-2', ['a2', 'c']), exam('paper-3', ['d', 'f']), exam('paper-4', ['f', 'l'])]
  const other = [goal('other'), goal('start')]
  const requirements: CourseRequirements = { schemaVersion: 1, subject: 'chemie', documents: { standard: { title: 'Bildungsstandards' } }, requirements: [
    { id: 'r1', document: 'standard', page: 1, level: 'seki', requirement: 'Kann a, b und c.', goalIds: ['a1', 'a2', 'b', 'c'] },
    { id: 'r2', document: 'standard', page: 2, level: 'seki', requirement: 'Gehört nicht in dieses Fach.', goalIds: [], reason: 'Physik lehrt es.' },
    { id: 'r3', document: 'standard', page: 3, level: 'grundlegend', requirement: 'Kann f.', goalIds: ['f'] },
    { id: 'r4', document: 'standard', page: 4, level: 'erhöht', requirement: 'Kann l.', goalIds: ['l'] }] }
  return { course, goals, other, requirements, noPlace: new Set(['start']), elsewhere: new Set<string>(), awarded: new Set(blocks.map(item => item.id)),
    records: [] as EvidenceRecord[], evidence: Buffer.from('Read.') as Buffer | null }
}
type Data = ReturnType<typeof fixture>
const taskOf = (data: Data, item: SchoolBlock) => closingTask(item, [...data.goals, ...data.other])

/** The view of a course as the compiler writes it: earlier material as preparation, then every block with its task, then the papers. */
function view(data: Data, key: WholeCourseKey): CompositionView {
  const entry = (goalId: string, preparation = false) => ({ kind: 'goalEntry' as const, goalId, ...(preparation && { projectionRole: 'prerequisiteOnly' as const }) })
  const mine = (item: SchoolBlock) => key === 'seki' ? item.level === 'I' : item.level !== 'I' && (key === 'lk' || 'EG'.includes(item.level))
  const own = data.course.blocks.filter(mine)
  const taught = new Set(data.course.blocks.flatMap(item => [...item.goalIds, taskOf(data, item)?.id]))
  const earlier = [...data.other.map(item => item.id).filter(id => !taught.has(id)), ...data.course.blocks.filter(item => key !== 'seki' && item.level === 'I').flatMap(item => item.goalIds)]
  const section = (id: string, children: object[]) => ({ kind: 'structure', id, label: id, labelEn: id, children })
  return { viewId: key, rootNodes: [section('Vorher', earlier.map(id => entry(id, true))),
    ...own.map(item => section(item.title, [...item.goalIds, taskOf(data, item)?.id].flatMap(id => id ? [entry(id)] : []))),
    section('Abschluss', data.course.papers!.filter(paper => paper.course === key).flatMap(paper => paper.parts.flatMap(part => part.taskIds.map(id => entry(id)))))],
  } as unknown as CompositionView
}
function evaluate(data: Data, key: WholeCourseKey, shown = view(data, key)) {
  const places = new Map<string, GoalPlace>()
  for (const item of data.course.blocks) {
    for (const id of [...item.goalIds, taskOf(data, item)?.id]) if (id) places.set(id, { subject: 'chemie', block: item })
  }
  places.set('other', { subject: 'physik', block: block('P', '8', 'I', ['other']) })
  return evaluateWholeCourse(key, { course: data.course, catalog: { landscapeId: 'chem', goals: data.goals } as unknown as SkillLandscape,
    goals: new Map([...data.goals, ...data.other].map(item => [item.id, item])), view: shown, places,
    results: data.course.blocks.map(item => ({ unitId: item.id, level: item.level, taskId: taskOf(data, item)?.id ?? null,
      awardedM9: data.awarded.has(item.id) }) as SchoolBlockResult),
    taughtElsewhere: data.elsewhere, needsNoPlace: id => data.noPlace.has(id) || /^(task|paper)-/.test(id), requirements: data.requirements,
    records: data.records, readEvidence: () => data.evidence })
}

const sha256 = 'sha256:' + createHash('sha256').update(Buffer.from('Read.')).digest('hex')
/** Every reading and walk that the course asks for, bound to what it is now. */
function allRecords(data: Data): EvidenceRecord[] {
  return wholeCourseKeys.flatMap(key => {
    const { digests } = evaluate(data, key)
    const record = (criterion: EvidenceRecord['criterion'], contentSha256: string, extra: Partial<EvidenceRecord> = {}): EvidenceRecord => ({
      unitId: key, criterion, file: 'reading.md', sha256, contentSha256, result: 'confirmed', reader: 'an independent reader', date: '2026-12-26', ...extra })
    return [record('requirements', digests.requirements!), record('readable', digests.map), record('whole', digests.map),
      ...Object.entries(digests.papers).map(([part, digest]) => record('paper', digest, { part })),
      ...Object.entries(digests.walk).flatMap(([part, digest]) => [false, true].map(autoPilot => record('walk', digest, { part, autoPilot })))]
  })
}
const complete = () => { const data = fixture(); data.records = allRecords(data); return data }
const said = (conditions: Record<string, OpenPoint[]>) => Object.entries(conditions).flatMap(([condition, points]) => points.map(point => `${condition}:${point.code}`))

// Without a record both levels wait for the readings and the walks, and for nothing else.
for (const key of wholeCourseKeys) {
  const empty = evaluate(fixture(), key)
  assert.deepEqual(said(empty.map), ['complete:notCompared', 'readable:notRead', 'whole:notRead'], key)
  assert.deepEqual(said(empty.learning), ['papers:paperNotRead', 'walk:notWalked', 'walk:notWalked'], key)
  const whole = evaluate(complete(), key)
  assert.deepEqual([...said(whole.map), ...said(whole.learning)], [], key)
  assert.ok(whole.mapStands && whole.learningHolds, key)
}

// The parts of the way: the whole route, each change of a term, and the final paper; an extension comes after the paper.
const { course } = fixture()
assert.deepEqual(walkParts(course.blocks.filter(item => item.level === 'I')), ['route', '9-10', 'exam'])
assert.deepEqual(walkParts(course.blocks.filter(item => item.level !== 'I')), ['route', 'E1-Q1', 'Q1-frei', 'exam'])

// Each condition fails for the reason it names, and only the readings of what has changed go with it.
const goalOf = (data: Data, id: string) => data.goals.find(item => item.id === id)! as unknown as {
  title: string; requires: string[]; examData: { reviewStatus: string; scoring: { maxPoints: number }; taskContent: string } }
const blockOf = (data: Data, id: string) => data.course.blocks.find(item => item.id === id)!
const cases: [string, WholeCourseKey, (data: Data) => void, string[]][] = [
  // 1. complete
  ['no list', 'seki', data => { data.requirements.requirements = [] }, ['complete:noRequirements']],
  ['a goal nobody teaches', 'seki', data => { data.requirements.requirements[0].goalIds.push('nobody') }, ['complete:unknownGoal', 'complete:contentChanged']],
  ['no goal and no reason', 'seki', data => { delete data.requirements.requirements[1].reason }, ['complete:notCovered', 'complete:contentChanged']],
  ['only an advanced goal carries a basic requirement', 'gk', data => { data.requirements.requirements[2].goalIds = ['l'] }, ['complete:notCovered', 'complete:contentChanged']],
  ['an extension carries no requirement', 'lk', data => { data.requirements.requirements[3].goalIds = ['x'] }, ['complete:notCovered', 'complete:contentChanged']],
  ['two places', 'seki', data => { blockOf(data, 'B').goalIds.push('a1') },
    ['complete:twoPlaces', 'buildingBlocks:noClosingTask', 'readable:contentChanged', 'whole:contentChanged']],
  ['a goal without a place', 'seki', data => { data.goals.push(goal('lost')) }, ['complete:withoutPlace']],
  // 2. building blocks
  ['no idea', 'seki', data => { blockOf(data, 'A').idea = ' ' }, ['buildingBlocks:noIdea']],
  ['a statement in place of a question', 'seki', data => { blockOf(data, 'A').questionEn = 'All about A.' },
    ['buildingBlocks:noQuestion', 'readable:contentChanged', 'whole:contentChanged']],
  ['nine goals', 'seki', data => {
    const more = Array.from({ length: 7 }, (_, i) => goal(`a${i + 3}`))
    data.goals.unshift(...more)
    blockOf(data, 'A').goalIds.push(...more.map(item => item.id))
    data.goals[data.goals.findIndex(item => item.id === 'task-A')] = exam('task-A', blockOf(data, 'A').goalIds)
  }, ['buildingBlocks:goalCount', 'readable:contentChanged', 'whole:contentChanged']],
  ['no closing task', 'seki', data => { goalOf(data, 'task-A').examData.reviewStatus = 'draft' },
    ['buildingBlocks:noClosingTask', 'readable:contentChanged', 'whole:contentChanged']],
  ['a task without a text', 'seki', data => { goalOf(data, 'task-A').examData.taskContent = '' }, ['buildingBlocks:taskNotReady']],
  // 3. folders
  ['a folder without a question', 'seki', data => { data.course.folders.seki[0].question = 'Gemischtes' },
    ['folders:noQuestion', 'readable:contentChanged', 'whole:contentChanged']],
  ['no English question', 'seki', data => { delete data.course.folders.seki[0].questionEn },
    ['folders:noEnglishQuestion', 'readable:contentChanged', 'whole:contentChanged']],
  ['the last block needs only one other', 'seki', data => { goalOf(data, 'c').requires = ['a2'] },
    ['folders:notConnected', 'readable:contentChanged', 'whole:contentChanged']],
  // 4. order
  ['a later grade', 'seki', data => { goalOf(data, 'a1').requires = ['c']; goalOf(data, 'c').requires = [] },
    ['folders:notConnected', 'order:neededLater', 'order:beforePrerequisite', 'readable:contentChanged', 'whole:contentChanged']],
  ['a higher course', 'gk', data => { goalOf(data, 'f').requires.push('l'); goalOf(data, 'l').requires = [] },
    ['order:higherCourse', 'order:beforePrerequisite', 'readable:contentChanged', 'whole:contentChanged']],
  ['nobody teaches it', 'seki', data => { goalOf(data, 'a1').requires = ['start']; data.noPlace.clear() },
    ['order:needsUnplaced', 'readable:contentChanged', 'whole:contentChanged']],
  ['a circle', 'seki', data => { goalOf(data, 'b').requires.push('c') },
    ['order:neededLater', 'order:circle', 'order:beforePrerequisite', 'readable:contentChanged', 'whole:contentChanged']],
]
for (const [name, key, change, expected] of cases) {
  const data = complete()
  change(data)
  const result = evaluate(data, key)
  assert.deepEqual(said(result.map), expected, name)
  assert.equal(result.mapStands, false, name)
}
// A shared block keeps its goals and its closing task in the catalog of the subject that owns it. The learner sees the same map.
const shared = complete()
for (const id of ['b', 'task-B']) shared.other.push(...shared.goals.splice(shared.goals.findIndex(item => item.id === id), 1))
assert.deepEqual(said(evaluate(shared, 'seki').map), ['buildingBlocks:noClosingTask'])
blockOf(shared, 'B').from = 'physik'
assert.deepEqual(said(evaluate(shared, 'seki').map), [])
// A goal that another course teaches by a goal of its own needs no place here.
const replaced = complete()
replaced.goals.push(goal('lost'))
replaced.elsewhere.add('lost')
assert.deepEqual(said(evaluate(replaced, 'seki').map), [])
// The view can leave out a block, or a task of the final paper.
const without = (data: Data, label: string) => {
  const shown = view(data, 'seki')
  return { ...shown, rootNodes: shown.rootNodes.filter(node => !('label' in node) || node.label !== label) }
}
const hidden = complete()
assert.deepEqual(evaluate(hidden, 'seki', without(hidden, 'Baustein C')).map.order, [
  { code: 'beforePrerequisite', items: ['Ziel paper-1', 'Ziel paper-2'] }, { code: 'notOnMap', items: ['Baustein C'] }])
assert.deepEqual(evaluate(hidden, 'seki', without(hidden, 'Abschluss')).learning.papers,
  [{ code: 'taskNotInCourse', title: 'Arbeit seki', items: ['Ziel paper-1', 'Ziel paper-2'] }])

// 5 and 6. A reading counts for the map it looked at, from its unchanged file, and only when it confirms.
for (const criterion of ['readable', 'whole'] as const) {
  for (const [change, code] of [[{ result: 'not confirmed' }, 'notConfirmed'], [{ contentSha256: sha256 }, 'contentChanged'], [{ sha256: 'sha256:0' }, 'changedRecord']] as const) {
    const data = complete()
    Object.assign(data.records.find(record => record.unitId === 'gk' && record.criterion === criterion)!, change)
    assert.deepEqual(said(evaluate(data, 'gk').map), [`${criterion}:${code}`])
    assert.equal(evaluate(data, 'seki').mapStands, true, 'each course has its own readings')
  }
}
// The wording inside a task leaves the map as it was read.
const worded = complete()
goalOf(worded, 'task-A').examData.taskContent = '**A.** Berechne 3 mal 3.'
assert.equal(evaluate(worded, 'seki').mapStands, true)

// M9: blocks, papers and walks.
const learning = (key: WholeCourseKey, change: (data: Data) => void) => { const data = complete(); change(data); return said(evaluate(data, key).learning) }
assert.deepEqual(learning('gk', data => { data.awarded.delete('F') }), ['buildingBlocks:blocksOpen'])
assert.deepEqual(learning('seki', data => { data.awarded.delete('F') }), [], 'a block of another course')
assert.deepEqual(learning('gk', data => { data.course.papers = data.course.papers!.filter(paper => paper.course !== 'gk') }),
  ['papers:noPaper', 'walk:notWalked', 'walk:notWalked'])
const paperOf = (data: Data, key: WholeCourseKey) => data.course.papers!.find(paper => paper.course === key)!
const papers: [string, WholeCourseKey, (data: Data) => void, string][] = [
  ['an unfinished task', 'seki', data => { goalOf(data, 'paper-1').examData.taskContent = '' }, 'papers:taskNotReady'],
  ['a task needs an extension', 'lk', data => { goalOf(data, 'paper-4').requires.push('x') }, 'papers:needsExtension'],
  ['a basic paper needs the advanced course', 'gk', data => { goalOf(data, 'paper-3').requires.push('l') }, 'papers:needsExtension'],
  ['tasks to choose from with different points', 'seki', data => { goalOf(data, 'paper-1').examData.scoring.maxPoints = 12 }, 'papers:unevenPaper'],
  ['more to work on than there is', 'seki', data => { paperOf(data, 'seki').parts[0].choose = 3 }, 'papers:unevenPaper'],
  ['a pass mark near the maximum', 'seki', data => { paperOf(data, 'seki').passShare = 0.9 }, 'papers:unevenPaper'],
]
// A catalog group with `release.kind: offer` changes no text of the paper, but the backend opens its tasks only on an explicit choice.
assert.deepEqual(learning('gk', data => { data.goals.push(goal('older', [], { type: 'cluster', contains: ['inner'], release: { kind: 'offer' } }), goal('inner', [], { type: 'cluster', contains: ['paper-3'] })) }),
  ['papers:onlyOnChoice'])
for (const [name, key, change, expected] of papers) {
  // A changed paper has to be read again, and its walk goes with it.
  assert.deepEqual([...new Set(learning(key, change))], [expected, 'papers:contentChanged', 'walk:notWalked'], name)
}
const walked = complete()
walked.records = walked.records.filter(record => !(record.unitId === 'lk' && record.criterion === 'walk' && record.part === 'E1-Q1' && record.autoPilot))
assert.deepEqual(evaluate(walked, 'lk').learning.walk, [{ code: 'notWalked', autoPilot: true, items: ['E1-Q1'] }])
// A new block of a term asks for the changes into and out of that term again, and for the whole route.
const longer = complete()
longer.goals.unshift(goal('new'))
longer.goals.push(exam('task-N', ['new']))
longer.course.blocks.splice(3, 0, block('N', 'E1', 'E', ['new']))
longer.awarded.add('N')
assert.deepEqual(evaluate(longer, 'gk').learning.walk.map(point => point.items), [['route', 'E1-Q1'], ['route', 'E1-Q1']])
assert.deepEqual(evaluate(longer, 'seki').learning.walk, [])

// The level: M7 for the goals, then the map, then the learning.
for (const [maturity, mapStands, learningHolds, level] of [['M6', true, true, 'M6'], ['M7', false, true, 'M7'], ['M7', true, false, 'M8'], ['M7', true, true, 'M9']] as const) {
  assert.equal(wholeCourseLevel(maturity as string, { mapStands, learningHolds }), level)
}

// The recorder binds what the evaluation computes, part by part, and refuses what belongs to a block.
const data = complete()
const courses = wholeCourseKeys.map(key => evaluate(data, key))
const current = { landscapeId: 'chem', courseSha256: '', rootUnitId: '', buildingBlocks: [{ unitId: 'A', contentSha256: 'a', priorKnowledgeSha256: 'p', comicsSha256: null }],
  wholeCourses: courses }
const input = { unitId: 'gk', criterion: 'whole', file: 'gk.md', bytes: Buffer.from('Read.') as Buffer | null, result: 'confirmed', reader: 'an independent reader', date: '2026-12-26' }
const gk = courses[1].digests
assert.deepEqual(evidenceRecord(current, { ...input, criterion: 'walk', part: 'E1-Q1', autoPilot: true }), { unitId: 'gk', criterion: 'walk', part: 'E1-Q1',
  autoPilot: true, file: 'gk.md', sha256, contentSha256: gk.walk['E1-Q1'], result: 'confirmed', reader: 'an independent reader', date: '2026-12-26' })
assert.deepEqual([['requirements', undefined], ['readable', undefined], ['whole', undefined], ['paper', 'paper-gk']]
  .map(([criterion, part]) => evidenceRecord(current, { ...input, criterion: criterion!, part }).contentSha256), [gk.requirements, gk.map, gk.map, gk.papers['paper-gk']])
for (const [wrong, reason] of [[{ criterion: 'paper' }, /needs --part: paper-gk/], [{ criterion: 'walk', part: '9-10', autoPilot: false }, /needs --part: route, E1-Q1, exam/],
  [{ part: 'route' }, /takes no --part/], [{ criterion: 'path' }, /belongs to a building block/], [{ unitId: 'A' }, /whole belongs to a whole school course/],
  [{ unitId: 'A', criterion: 'walk', autoPilot: false }, /walk belongs to a whole school course/], [{ unitId: 'A', criterion: 'path', part: 'route' }, /--part belongs/]] as const) {
  assert.throws(() => evidenceRecord(current, { ...input, ...wrong }), reason)
}
const walk = (part: string, file: string) => evidenceRecord(current, { ...input, criterion: 'walk', part, file, autoPilot: false })
const register = [walk('route', 'route.json'), walk('E1-Q1', 'seam.json'), walk('route', 'route.json')]
  .reduce(upsertEvidence, { schemaVersion: 1 as const, landscapeId: 'chem', records: [] })
assert.deepEqual(register.records.map(record => record.part), ['E1-Q1', 'route'], 'each part keeps its own record')
assert.throws(() => upsertEvidence(register, walk('exam', 'route.json')), /already records walk route/)

console.log('Whole school courses: every condition of M8 and M9 can fail, and each names its reason.')
