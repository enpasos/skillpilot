import assert from 'node:assert/strict'
import { CANONICAL_GYMNASIUM_ROOT_ID as ROOT } from './curriculumDisplay'
import { answersOf, keepWaitingAnswer, learningStartView, readHistoryState, readWaitingAnswer, toHistoryState, type LearningStartSituation } from './learningStart'
import type { PersonalizationOption, PersonalizationPlan } from './personalCurriculumEditorApi'

const MATHS = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', LINEAR_ALGEBRA = '3bdc6a37-9468-50ab-aee4-0a6180db477b'
const option = (groupId: string, filterId: string, landscapeId = ROOT): PersonalizationOption => ({ optionId: `${groupId}:${filterId}`, stageId: groupId, groupId, groupInstanceId: groupId,
  landscapeId, landscapeLabel: null, filterId, filterLabel: null, scopeKey: null, scopeValue: null, scopeLabel: null, kind: 'VALUE' })
const plan = (groupId: string | null, navigationOptions: PersonalizationOption[] = []): PersonalizationPlan => ({ stage: groupId ? 'SELECTION' : 'COMPLETE', stageId: groupId, stageLabel: groupId, groupId,
  groupLabel: groupId, groupInstanceId: groupId, minSelections: 0, maxSelections: 1, selectedCount: 0, options: groupId ? [option(groupId, 'x')] : [], displayOptions: [], navigationOptions,
  currentSelectedOptions: [], currentRewindId: null, completedDecisions: [], preservedDecisions: [], pendingDecisions: [], canReopenMigratedPersonalization: false, problemCode: null })

const visitor: LearningStartSituation = { entry: {}, counts: true, changeable: ['courses', 'editor'], wish: undefined, termsAccepted: true, opening: false, unopened: false, hasId: false, hasKey: false, confirmed: false, unseen: false, curriculumId: '', plan: null,
  planFailed: false, othersOpen: false, closed: false, working: false, settled: false }
const learner: LearningStartSituation = { ...visitor, hasId: true, hasKey: true, confirmed: true, curriculumId: ROOT, plan: plan(null) }
const is = (situation: LearningStartSituation, expected: string, message?: string) => assert.equal(learningStartView(situation), expected, message)

is({ ...visitor, termsAccepted: false, opening: true }, 'terms', 'nothing happens before the terms')
is(visitor, 'courses')
is({ ...visitor, wish: { curriculumId: ROOT, subjects: [{ id: MATHS }] } }, 'level')
is({ ...visitor, wish: { curriculumId: ROOT, subjects: [{ id: MATHS, profile: 'GK' }], stage: 'SekII' } }, 'jurisdiction', 'a map brings its course along')
is({ ...visitor, wish: { curriculumId: LINEAR_ALGEBRA } }, 'courses', 'opening an address creates no ID')
is({ ...visitor, wish: { curriculumId: ROOT, subjects: [{ id: MATHS }], stage: 'SekI', jurisdiction: 'DE-HE' } }, 'jurisdiction', 'without an ID the last answer is given again')
is({ ...visitor, entry: { view: 'durationModel' } }, 'courses', 'a question without its answers is not shown')
is({ ...visitor, entry: { view: 'stage' } }, 'stage', 'the stages are known without a learner')

// The new learner: the calls, then the key, then the coach.
const created = { ...learner, unseen: true, plan: null }
is({ ...created, working: true }, 'working')
is({ ...created, working: true, settled: true }, 'key', 'the key does not wait for the last calls')
is({ ...created, plan: plan('durationModel') }, 'durationModel')
is({ ...created, plan: plan(null) }, 'key')
is({ ...created, plan: plan(null), unseen: false }, 'start')
is({ ...created, plan: plan(null), unseen: false, entry: { view: 'key' } }, 'key', 'the way back from the start leads to the key')

// „Neue ID erstellen“: the key comes first. The present ID stays open behind it until the learner goes on.
is({ ...learner, entry: { view: 'key', idFirst: true } }, 'key')
is({ ...visitor, entry: { view: 'key', idFirst: true }, hasKey: true }, 'key')
is({ ...visitor, entry: { view: 'key', idFirst: true } }, 'courses', 'there is no key without an ID')
is({ ...learner, curriculumId: '', plan: null, entry: { view: 'courses', idFirst: true } }, 'courses')
is({ ...learner, closed: true, entry: { view: 'key', idFirst: true } }, 'key', 'a new ID leads out of an ID that can only be read')

// Somebody who comes back.
is({ ...visitor, hasId: true }, 'courses', 'the first page has the field for an ID')
is({ ...visitor, hasId: true, wish: { curriculumId: ROOT, subjects: [{ id: MATHS }] } }, 'id', 'on the way from a map an ID that does not open is asked for')
is({ ...visitor, hasId: true, opening: true }, 'opening')
is({ ...learner, plan: null }, 'opening')
is(learner, 'start')
is({ ...learner, wish: { curriculumId: ROOT, subjects: [{ id: MATHS }] } }, 'start', 'the stored course wins over the course of a map')
is({ ...learner, curriculumId: '', plan: null }, 'courses')
is({ ...learner, plan: plan('subject') }, 'subject', 'an unfinished course goes on where it stopped')
is({ ...learner, plan: plan('extensionScope') }, 'editor', 'a question without a picture stays with the general editor')
is({ ...learner, plan: null, planFailed: true }, 'editor')

// Another curriculum is confirmed, and an old one is no dead end.
is({ ...learner, plan: { ...plan(null), stage: 'INVALID', problemCode: 'personalization-root-unknown' } }, 'courses')
is({ ...learner, plan: null, planFailed: true, closed: true }, 'closed')
// The first page shows the own school, so it waits until the server has named what is set up besides the selected curriculum.
for (const first of [{ entry: { view: 'courses' as const } }, { curriculumId: '', plan: null }, { plan: { ...plan(null), stage: 'INVALID' as const, problemCode: 'personalization-root-unknown' } }]) {
  is({ ...learner, ...first, othersOpen: true }, 'opening')
  is({ ...learner, ...first }, 'courses')
}
is({ ...learner, othersOpen: true }, 'start', 'no other page waits for it')
is({ ...learner, plan: null, planFailed: true, closed: true, entry: { view: 'id' } }, 'id', 'another ID is the way out')

// The way back shows the question again, with the answers that the stored plan still carries.
is({ ...learner, entry: { view: 'durationModel' }, plan: plan(null, [option('durationModel', 'G8')]) }, 'durationModel')
is({ ...learner, entry: { view: 'subjectProfile', subjectId: MATHS }, plan: plan(null, [option('subjectProfile', 'GK', MATHS)]) }, 'subjectProfile')
is({ ...learner, entry: { view: 'subjectProfile', subjectId: 'another' }, plan: plan(null, [option('subjectProfile', 'GK', MATHS)]) }, 'start')
is({ ...learner, entry: { view: 'courses' } }, 'courses')
is({ ...learner, entry: { view: 'jurisdiction' }, working: true }, 'jurisdiction')

is({ ...learner, entry: { view: 'level' }, plan: null }, 'opening', 'after a reload nothing is asked before the stored course is known')
is({ ...learner, entry: { view: 'level' }, plan: null, working: true }, 'level', 'the way back does not wait for the calls')

// Answers of another learner, or from before the last change, do not count. Only a question that changes the stored course is shown again.
const passed = { ...learner, counts: false }
is({ ...passed, entry: { view: 'level' } }, 'start', 'the question of another course is not shown')
is({ ...passed, entry: { view: 'level' }, changeable: ['level', 'courses'] }, 'level')
is({ ...passed, entry: { view: 'courses' } }, 'courses')
is({ ...passed, entry: { view: 'id' } }, 'id')

// An ID that the server could not open is asked for again before anything else. Nobody may answer a question for it.
const unopened = { ...visitor, hasId: true, unopened: true }
is({ ...unopened, entry: { view: 'level' } }, 'unopened')
is({ ...unopened, wish: { curriculumId: ROOT, subjects: [{ id: MATHS }] } }, 'unopened', 'also for a new learner whose first calls fail')
is(unopened, 'courses', 'the first page has the field for the ID itself')
is({ ...unopened, entry: { view: 'courses' } }, 'courses')
is({ ...unopened, entry: { view: 'id' } }, 'id', 'another ID is the way out')

// The mark of the answers
const course = { curriculumId: ROOT, subjects: [{ id: MATHS, profile: 'GK' }], stage: 'SekII', jurisdiction: 'DE-HE' }
assert.equal(answersOf('first', course), answersOf('first', { ...course }))
assert.equal(new Set([answersOf('first', course), answersOf('second', course), answersOf('first'), answersOf('first', { ...course, jurisdiction: 'DE-BY' })]).size, 4,
  'another learner, an unfinished setup and a changed course each have a mark of their own')
assert(!answersOf('11111111-1111-4111-8111-111111111111').includes('1111'), 'the mark does not show the ID')

assert.deepEqual(readHistoryState(toHistoryState({ depth: 2 })), { depth: 2 })
for (const foreign of [null, undefined, 'text', { from: '/curricula' }]) assert.deepEqual(readHistoryState(foreign), {}, 'the state of another page is not ours')

// The answer that waits in the tab
const tab = new Map<string, string>()
const storage = { getItem: (key: string) => tab.get(key) ?? null, setItem: (key: string, value: string) => { tab.set(key, value) }, removeItem: (key: string) => { tab.delete(key) } }
const answer = { wish: course, of: answersOf('first') }
assert.equal(readWaitingAnswer(), undefined, 'without storage the page still works')
keepWaitingAnswer(answer)
Object.assign(globalThis, { sessionStorage: storage })
keepWaitingAnswer(answer)
assert.deepEqual(readWaitingAnswer(), answer)
for (const broken of ['{', '5', '{"of":"x"}', '{"of":"x","wish":{}}']) {
  for (const key of tab.keys()) tab.set(key, broken)
  assert.equal(readWaitingAnswer(), undefined, `${broken} is no answer`)
}
keepWaitingAnswer({ wish: course })
assert.equal(tab.size, 0, 'an answer that belongs to nobody yet leaves with the page')

console.log('learning start tests passed')
