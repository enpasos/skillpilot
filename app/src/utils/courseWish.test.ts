import assert from 'node:assert/strict'
import { changeableQuestions, courseFromMap, courseQuestion, isWishSettled, levelAnswers, nextWishStep, pageQuestion, questionOptions, wishOf, withAnswer, type CourseWish } from './courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID as ROOT } from './curriculumDisplay'
import { BIOLOGY, CourseBackend as Backend, durations, follow, MATHS, PHYSICS } from '../../scripts/fixtures/courseBackend'

const maths = { id: MATHS }, physics = { id: PHYSICS }, biology = { id: BIOLOGY }

{ // A new learner says the subject and the level. Only the Land and, where it has both, G8 or G9 are asked.
  const backend = new Backend()
  let wish = follow(backend, { curriculumId: ROOT, subjects: [{ ...maths, profile: 'LK' }], stage: 'SekII' })
  assert.deepEqual(backend.calls, [], 'nothing is sent before the learner has named the Land')
  assert.equal(courseQuestion(backend.plan()), 'jurisdiction')
  wish = follow(backend, { ...wish, jurisdiction: 'DE-HE' })
  assert.equal(courseQuestion(backend.plan()), 'durationModel', 'Hessen has both, so the learner decides')
  assert.equal(isWishSettled(backend.plan(), wish), false)
  wish = { ...wish, durationModel: 'G8' }
  const settled = [isWishSettled(backend.plan(), wish)]
  wish = follow(backend, wish, () => settled.push(isWishSettled(backend.plan(), wish)))
  assert.deepEqual(settled, [false, false, true, true, true, true], 'as soon as no question can follow, the next step is shown while the calls run')
  assert.deepEqual(backend.calls, ['jurisdiction=DE-HE', 'durationModel=G8', 'stage=SekII', 'subject=Mathematik', 'finish', 'subjectProfile=LK'])
  assert.equal(backend.plan().stage, 'COMPLETE')
  assert.deepEqual(wishOf(backend.plan(), ROOT), wish, 'the stored course reads back as the wish')
  assert.equal(nextWishStep(backend.plan(), wish), null)

  // Looking back at an earlier question finds its answers in the finished course. Nothing is reopened for it.
  const answersOf = (question: 'jurisdiction' | 'durationModel' | 'subject') => questionOptions(backend.plan(), question).map(({ filterId, scopeValue, landscapeLabel }) => filterId ?? scopeValue ?? landscapeLabel)
  assert.deepEqual(answersOf('jurisdiction'), Object.keys(durations))
  assert.deepEqual(answersOf('durationModel'), ['G8', 'G9'])
  assert.deepEqual(answersOf('subject'), ['Mathematik', 'Physik', 'Biologie'])
  assert.deepEqual(questionOptions(backend.plan(), 'subjectProfile', MATHS).map(({ filterId }) => filterId), ['GK', 'LK', 'GK+LK'])
  assert.deepEqual(questionOptions(backend.plan(), 'subjectProfile', PHYSICS), [])

  // A change keeps everything else. Going back to the wish of before restores the course of before.
  const before = wish
  backend.calls = []
  follow(backend, { ...wish, jurisdiction: undefined, durationModel: undefined })
  assert.deepEqual(backend.calls, [], 'what the wish does not say contradicts nothing, so looking for another Land changes nothing')
  wish = follow(backend, { ...wish, jurisdiction: 'DE-NW', durationModel: undefined })
  assert.equal(wishOf(backend.plan(), ROOT).durationModel, 'G9', 'a question with one answer is answered, never asked')
  assert.deepEqual(backend.calls, ['reopen jurisdiction', 'jurisdiction=DE-NW', 'durationModel=G9', 'subject=Mathematik', 'finish', 'subjectProfile=LK'])
  assert.deepEqual(wishOf(backend.plan(), ROOT), { ...wish, durationModel: 'G9' })
  follow(backend, before)
  assert.deepEqual(wishOf(backend.plan(), ROOT), before, 'the way back in the browser restores the course')

  // A second subject: the first one keeps its level, only the level of the new one is asked.
  backend.calls = []
  wish = follow(backend, { ...before, subjects: [...before.subjects!, physics] })
  assert.equal(courseQuestion(backend.plan()), 'subjectProfile')
  assert.equal(backend.plan().options[0].landscapeId, PHYSICS)
  wish = follow(backend, { ...wish, subjects: [before.subjects![0], { ...physics, profile: 'GK' }] })
  assert.deepEqual(backend.calls, ['reopen subject', 'subject=Mathematik', 'subject=Physik', 'finish', 'subjectProfile=LK', 'subjectProfile=GK'])
  assert.equal(backend.plan().stage, 'COMPLETE')
  // … and it leaves again.
  follow(backend, before)
  assert.deepEqual(wishOf(backend.plan(), ROOT), before)
}

{ // Mathematics as an advanced and physics as a basic course are chosen at once. Everything is said before the first call.
  const backend = new Backend()
  const both: CourseWish = { curriculumId: ROOT, subjects: [{ ...maths, profile: 'LK' }, { ...physics, profile: 'GK' }], stage: 'SekII', jurisdiction: 'DE-NW' }
  assert.equal(pageQuestion(both), null)
  follow(backend, both)
  assert.deepEqual(backend.calls, ['jurisdiction=DE-NW', 'durationModel=G9', 'stage=SekII', 'subject=Mathematik', 'subject=Physik', 'finish', 'subjectProfile=LK', 'subjectProfile=GK'])
  assert.deepEqual(wishOf(backend.plan(), ROOT), { ...both, durationModel: 'G9' })
  // The levels change places.
  follow(backend, { ...both, subjects: [{ ...maths, profile: 'GK' }, { ...physics, profile: 'LK' }] })
  assert.deepEqual(wishOf(backend.plan(), ROOT).subjects, [{ ...maths, profile: 'GK' }, { ...physics, profile: 'LK' }])
}

{ // „Weitere Fächer“ takes the chosen ones along. Which others there are is known after the Land and the stage.
  const backend = new Backend()
  const more: CourseWish = { curriculumId: ROOT, subjects: [maths], moreSubjects: true, jurisdiction: 'DE-BW' }
  const wish = { ...follow(backend, more), stage: 'SekI' }
  follow(backend, wish)
  assert.equal(courseQuestion(backend.plan()), 'subject', 'the learner sees the list although one subject is chosen already')
  assert.equal(isWishSettled(backend.plan(), wish), false)
  follow(backend, { ...wish, subjects: [maths, biology], moreSubjects: undefined })
  assert.equal(backend.plan().stage, 'COMPLETE')
  assert.deepEqual(wishOf(backend.plan(), ROOT).subjects, [maths, biology])
  assert.equal(nextWishStep(backend.plan(), { ...wish, moreSubjects: true }), null, 'looking for more subjects takes none away')
}

{ // Another level of the same subject also changes the stage.
  const backend = new Backend()
  const upper: CourseWish = { curriculumId: ROOT, subjects: [{ ...maths, profile: 'GK' }], stage: 'SekII', jurisdiction: 'DE-NW' }
  const lower = { ...follow(backend, upper), subjects: [maths], stage: 'SekI' }
  assert.deepEqual(wishOf(backend.plan(), ROOT), { ...upper, durationModel: 'G9' })
  assert.deepEqual(wishOf((follow(backend, lower), backend.plan()), ROOT), { ...lower, durationModel: 'G9' })
}

{ // A Land without the question G8 or G9.
  const backend = new Backend()
  const wish = follow(backend, { curriculumId: ROOT, subjects: [maths], stage: 'SekI', jurisdiction: 'DE-BW' })
  assert.deepEqual(backend.calls, ['jurisdiction=DE-BW', 'stage=SekI', 'subject=Mathematik', 'finish'])
  assert.equal(wish.durationModel, undefined)
  assert.equal(isWishSettled(backend.plan(), wish), true)
}

{ // A subject that is not offered is asked instead of being replaced or dropped. Another Land or subject goes on from there.
  const backend = new Backend()
  const wish = follow(backend, { curriculumId: ROOT, subjects: [{ ...biology, profile: 'GK' }], stage: 'SekII', jurisdiction: 'DE-SL' })
  assert.equal(courseQuestion(backend.plan()), 'subject')
  assert.equal(isWishSettled(backend.plan(), wish), false)
  const chemistry = follow(backend, { ...wish, subjects: [{ ...maths, profile: 'GK' }] })
  assert.equal(backend.plan().stage, 'COMPLETE')
  follow(backend, { ...chemistry, subjects: [{ ...biology, profile: 'GK' }], jurisdiction: 'DE-NW' })
  assert.deepEqual(wishOf(backend.plan(), ROOT).subjects, [{ ...biology, profile: 'GK' }])
}

{ // Somebody who wants several or other subjects is asked everything, in the order of the backend.
  const backend = new Backend(), asked: (string | null)[] = []
  let wish: CourseWish = { curriculumId: ROOT }
  for (const change of [{ jurisdiction: 'DE-HE' }, { durationModel: 'G9' }, { stage: 'SekI' }, { subjects: [maths, physics] }]) {
    wish = follow(backend, wish); asked.push(courseQuestion(backend.plan())); wish = { ...wish, ...change }
  }
  follow(backend, wish)
  assert.deepEqual(asked, ['jurisdiction', 'durationModel', 'stage', 'subject'])
  assert.equal(backend.plan().stage, 'COMPLETE')
}

// The page itself asks for the level and the Land. What follows from them only the backend knows.
const LATIN = { id: '668cf206-941e-51f8-8704-3e8938631235' }
const asks = (wish: Omit<CourseWish, 'curriculumId'>) => pageQuestion({ curriculumId: ROOT, ...wish })
assert.equal(asks({ subjects: [maths] }), 'level', 'a single subject is asked for stage and level at once')
assert.equal(asks({ subjects: [maths], stage: 'SekII' }), 'level')
assert.equal(asks({ subjects: [maths], stage: 'SekI' }), 'jurisdiction')
assert.equal(asks({ subjects: [maths], stage: 'CrossStage' }), 'levels', 'all grades do not say which course')
assert.equal(asks({ subjects: [maths, physics] }), 'stage')
assert.equal(asks({ subjects: [maths, physics], stage: 'SekI' }), 'jurisdiction')
assert.equal(asks({ subjects: [{ ...maths, profile: 'LK' }, physics], stage: 'SekII' }), 'levels', 'a new subject is asked for its level')
assert.equal(asks({ subjects: [{ ...maths, profile: 'LK' }, { ...physics, profile: 'GK' }], stage: 'SekII' }), 'jurisdiction')
assert.equal(asks({ subjects: [LATIN] }), 'stage')
assert.equal(asks({ subjects: [LATIN], stage: 'SekII', jurisdiction: 'DE-HE' }), null, 'only the backend knows the levels of a subject without a course of its own')
assert.equal(asks({ subjects: [maths], moreSubjects: true }), 'jurisdiction', 'other subjects depend on the Land')
assert.equal(asks({}), 'jurisdiction')
assert.equal(pageQuestion({ curriculumId: '3bdc6a37-9468-50ab-aee4-0a6180db477b' }), null)

// A level belongs to one subject, and up to grade 10 there is none.
const upper: CourseWish = { curriculumId: ROOT, subjects: [{ ...maths, profile: 'LK' }, { ...physics, profile: 'GK' }], stage: 'SekII' }
assert.deepEqual(withAnswer(upper, 'stage', 'SekI'), { ...upper, subjects: [maths, physics], stage: 'SekI' })
assert.deepEqual(withAnswer(upper, 'stage', 'CrossStage'), { ...upper, stage: 'CrossStage' })
assert.deepEqual(levelAnswers(null, upper, maths), ['GK', 'LK'])
assert.deepEqual(levelAnswers(null, { ...upper, stage: 'CrossStage' }, maths), ['GK', 'LK', 'GK+LK'])
assert.deepEqual(levelAnswers(null, upper, { ...maths, profile: 'GK+LK' }), ['GK', 'LK', 'GK+LK'], 'a stored level stays among the answers')
assert.deepEqual(levelAnswers(null, upper, LATIN), [])

// A learner who comes from the map of a further subject can take it along. The own school and the levels stay.
{
  const own: CourseWish = { curriculumId: ROOT, subjects: [{ id: MATHS, profile: 'LK' }], stage: 'SekII', jurisdiction: 'DE-HE', durationModel: 'G9' }
  const map = (id: string, profile?: string): CourseWish => ({ curriculumId: ROOT, subjects: [{ id, profile }], stage: profile ? 'SekII' : 'SekI' })
  assert.deepEqual(courseFromMap(own, map(PHYSICS, 'GK')), { ...own, subjects: [{ id: MATHS, profile: 'LK' }, { id: PHYSICS, profile: 'GK' }] })
  assert.equal(pageQuestion(courseFromMap(own, map(PHYSICS, 'GK'))!), null, 'one click is enough')
  assert.equal(pageQuestion(courseFromMap(own, map(PHYSICS))!), 'levels', 'the map of the lower grades leaves the level open')
  const lower = { ...own, stage: 'SekI', subjects: [{ id: MATHS }] }
  assert.deepEqual(courseFromMap(lower, map(PHYSICS, 'LK')), { ...lower, subjects: [{ id: MATHS }, { id: PHYSICS }] })
  assert.equal(courseFromMap(own, map(MATHS, 'GK')), undefined, 'a subject that the learner has keeps its level')
  const university: CourseWish = { curriculumId: '3bdc6a37-9468-50ab-aee4-0a6180db477b' }
  assert.equal(courseFromMap(own, university), university)
  assert.equal(courseFromMap(university, university), undefined)
  assert.equal(pageQuestion(courseFromMap(university, map(PHYSICS, 'GK'))!), 'jurisdiction')
  assert.equal(courseFromMap(own, undefined), undefined)
}

// What the last page offers to change is what the course and the server leave open.
{
  const changeable = (wish: CourseWish) => {
    const backend = new Backend()
    follow(backend, wish)
    assert.equal(backend.plan().stage, 'COMPLETE')
    return changeableQuestions(backend.plan(), wishOf(backend.plan(), ROOT))
  }
  const own: CourseWish = { curriculumId: ROOT, stage: 'SekII', jurisdiction: 'DE-HE', durationModel: 'G9' }
  assert.deepEqual(changeable({ ...own, subjects: [{ ...maths, profile: 'LK' }] }), ['subject', 'level', 'jurisdiction'], 'the level of a single subject says the stage too')
  assert.deepEqual(changeable({ ...own, subjects: [{ ...maths, profile: 'LK' }, { ...physics, profile: 'GK' }] }), ['subject', 'levels', 'stage', 'jurisdiction'])
  assert.deepEqual(changeable({ ...own, stage: 'SekI', subjects: [maths, physics] }), ['subject', 'stage', 'jurisdiction'], 'the lower grades have no level')
  assert.deepEqual(changeableQuestions(null, { curriculumId: ROOT, subjects: [maths] }), ['level'], 'without the plan nothing of the server is offered')
  assert.deepEqual(changeableQuestions(null, undefined), [])
}

// Another curriculum and a course from an earlier version keep the general editor.
assert.equal(nextWishStep(new Backend().plan(), { curriculumId: '3bdc6a37-9468-50ab-aee4-0a6180db477b', jurisdiction: 'DE-HE' }), null)
assert.equal(nextWishStep({ ...new Backend().plan(), canReopenMigratedPersonalization: true }, { curriculumId: ROOT, jurisdiction: 'DE-HE' }), null)
assert.equal(nextWishStep(new Backend().plan(), undefined), null)

console.log('course wish tests passed')
