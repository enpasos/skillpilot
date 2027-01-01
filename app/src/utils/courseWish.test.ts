import assert from 'node:assert/strict'
import { afterStep, changeableQuestions, courseFromMap, courseQuestion, isSameWish, isWishSettled, levelAnswers, nextWishStep, onStored, openWish, pageQuestion, questionOptions, wishOf, withAnswer, type CourseWish, type StoredCourse } from './courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID as ROOT } from './curriculumDisplay'
import { BIOLOGY, CourseBackend as Backend, durations, ECONOMICS, follow, MATHS, PHYSICS } from '../../scripts/fixtures/courseBackend'

const maths = { id: MATHS }, physics = { id: PHYSICS }, biology = { id: BIOLOGY }
/** The stored course in the words of a wish. It carries itself along as what the learner has seen. */
const storedIn = (backend: Backend): CourseWish => {
  const { seen, ...wish } = wishOf(backend.plan(), ROOT)
  assert.deepEqual(seen, wish)
  return wish
}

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
  assert.deepEqual(storedIn(backend), wish, 'the stored course reads back as the wish')
  assert.equal(nextWishStep(backend.plan(), wish), null)

  // Looking back at an earlier question finds its answers in the finished course. Nothing is reopened for it.
  const answersOf = (question: 'jurisdiction' | 'durationModel' | 'subject') => questionOptions(backend.plan(), question).map(({ filterId, scopeValue, landscapeLabel }) => filterId ?? scopeValue ?? landscapeLabel)
  assert.deepEqual(answersOf('jurisdiction'), Object.keys(durations))
  assert.deepEqual(answersOf('durationModel'), ['G8', 'G9'])
  assert.deepEqual(answersOf('subject'), ['Mathematik', 'Physik', 'Biologie', 'Wirtschaftswissenschaften'])
  assert.deepEqual(questionOptions(backend.plan(), 'subjectProfile', MATHS).map(({ filterId }) => filterId), ['GK', 'LK', 'GK+LK'])
  assert.deepEqual(questionOptions(backend.plan(), 'subjectProfile', PHYSICS), [])

  // A change keeps everything else. Going back to the wish of before restores the course of before.
  const before = wish
  backend.calls = []
  follow(backend, { ...wish, jurisdiction: undefined, durationModel: undefined })
  assert.deepEqual(backend.calls, [], 'what the wish does not say contradicts nothing, so looking for another Land changes nothing')
  wish = follow(backend, { ...wish, jurisdiction: 'DE-NW', durationModel: undefined })
  assert.equal(storedIn(backend).durationModel, 'G9', 'a question with one answer is answered, never asked')
  assert.deepEqual(backend.calls, ['reopen jurisdiction', 'jurisdiction=DE-NW', 'durationModel=G9', 'subject=Mathematik', 'finish', 'subjectProfile=LK'])
  assert.deepEqual(storedIn(backend), { ...wish, durationModel: 'G9' })
  follow(backend, before)
  assert.deepEqual(storedIn(backend), before, 'the way back in the browser restores the course')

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
  assert.deepEqual(storedIn(backend), before)
}

{ // Mathematics as an advanced and physics as a basic course are chosen at once. Everything is said before the first call.
  const backend = new Backend()
  const both: CourseWish = { curriculumId: ROOT, subjects: [{ ...maths, profile: 'LK' }, { ...physics, profile: 'GK' }], stage: 'SekII', jurisdiction: 'DE-NW' }
  assert.equal(pageQuestion(both), null)
  follow(backend, both)
  assert.deepEqual(backend.calls, ['jurisdiction=DE-NW', 'durationModel=G9', 'stage=SekII', 'subject=Mathematik', 'subject=Physik', 'finish', 'subjectProfile=LK', 'subjectProfile=GK'])
  assert.deepEqual(storedIn(backend), { ...both, durationModel: 'G9' })
  // The levels change places.
  follow(backend, { ...both, subjects: [{ ...maths, profile: 'GK' }, { ...physics, profile: 'LK' }] })
  assert.deepEqual(storedIn(backend).subjects, [{ ...maths, profile: 'GK' }, { ...physics, profile: 'LK' }])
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
  assert.deepEqual(storedIn(backend).subjects, [maths, biology])
  assert.equal(nextWishStep(backend.plan(), { ...wish, moreSubjects: true }), null, 'looking for more subjects takes none away')
}

{ // Another level of the same subject also changes the stage.
  const backend = new Backend()
  const upper: CourseWish = { curriculumId: ROOT, subjects: [{ ...maths, profile: 'GK' }], stage: 'SekII', jurisdiction: 'DE-NW' }
  const lower = { ...follow(backend, upper), subjects: [maths], stage: 'SekI' }
  assert.deepEqual(storedIn(backend), { ...upper, durationModel: 'G9' })
  follow(backend, lower)
  assert.deepEqual(storedIn(backend), { ...lower, durationModel: 'G9' })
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
  assert.deepEqual(storedIn(backend).subjects, [{ ...biology, profile: 'GK' }])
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

/** A learner's school as the server holds it. */
const stored = (wish: CourseWish, { legacy = false } = {}): StoredCourse => {
  const backend = new Backend()
  follow(backend, wish)
  const plan = { ...backend.plan(), canReopenMigratedPersonalization: legacy }
  return { plan, wish: wishOf(plan, ROOT) }
}
const LINEAR_ALGEBRA: CourseWish = { curriculumId: '3bdc6a37-9468-50ab-aee4-0a6180db477b' }
const university: StoredCourse = { wish: { ...LINEAR_ALGEBRA, seen: LINEAR_ALGEBRA }, plan: { ...new Backend().plan(), stage: 'COMPLETE', groupId: null, options: [], navigationOptions: [] } }
const plain = (wish: CourseWish | undefined) => wish && Object.fromEntries(Object.entries(wish).filter(([key, value]) => key !== 'seen' && value !== undefined))

// A learner who comes from the map of a further subject can take it along. The own school and the levels stay.
{
  const wish: CourseWish = { curriculumId: ROOT, subjects: [{ id: MATHS, profile: 'LK' }], stage: 'SekII', jurisdiction: 'DE-HE', durationModel: 'G9' }, own = stored(wish)
  const map = (id: string, profile?: string): CourseWish => ({ curriculumId: ROOT, subjects: [{ id, profile }], stage: profile ? 'SekII' : 'SekI' })
  const both = courseFromMap([own], map(PHYSICS, 'GK'))
  assert.deepEqual(plain(both), { ...wish, subjects: [{ id: MATHS, profile: 'LK' }, { id: PHYSICS, profile: 'GK' }] })
  assert.deepEqual(both?.seen, wish, 'it stands on the course that the learner saw')
  assert.equal(pageQuestion(both!), null, 'one click is enough')
  assert.equal(pageQuestion(courseFromMap([own], map(PHYSICS))!), 'levels', 'the map of the lower grades leaves the level open')
  const lower: CourseWish = { ...wish, stage: 'SekI', subjects: [{ id: MATHS }] }
  assert.deepEqual(plain(courseFromMap([stored(lower)], map(PHYSICS, 'LK'))), { ...lower, subjects: [{ id: MATHS }, { id: PHYSICS }] })
  assert.equal(courseFromMap([own], map(MATHS, 'GK')), undefined, 'a subject that the learner has keeps its level')
  assert.equal(courseFromMap([own], LINEAR_ALGEBRA), LINEAR_ALGEBRA)
  assert.equal(courseFromMap([university], LINEAR_ALGEBRA), undefined)
  assert.equal(pageQuestion(courseFromMap([university], map(PHYSICS, 'GK'))!), 'jurisdiction')
  assert.equal(courseFromMap([own], undefined), undefined)
  assert.equal(courseFromMap([], LINEAR_ALGEBRA), undefined, 'nothing is added before the own course is known')
  // While another curriculum is selected the school of the learner is kept. A further subject joins it there.
  assert.deepEqual(courseFromMap([university, own], map(PHYSICS, 'GK')), both)
  assert.equal(courseFromMap([university, own], map(MATHS, 'GK')), own.wish, 'a kept school that has the subject comes back as it is')
  assert.equal(courseFromMap([own, university], LINEAR_ALGEBRA), university.wish)
  const begun = stored({ curriculumId: ROOT, jurisdiction: 'DE-HE' })
  assert.deepEqual(plain(courseFromMap([university, begun], map(PHYSICS, 'GK'))),
    { curriculumId: ROOT, jurisdiction: 'DE-HE', stage: 'SekII', subjects: [{ id: PHYSICS, profile: 'GK' }] }, 'an unfinished setup keeps its answers')
  // What the own school cannot take is not offered.
  const saarland = stored({ ...wish, jurisdiction: 'DE-SL' })
  for (const courses of [[saarland], [university, saarland]]) assert.equal(courseFromMap(courses, map(BIOLOGY, 'LK')), undefined, 'the subject does not exist there')
  for (const courses of [[stored(wish, { legacy: true })], [university, stored(wish, { legacy: true })]]) assert.equal(courseFromMap(courses, map(PHYSICS, 'GK')), undefined, 'only the general editor changes a setup of an earlier version')
  assert.deepEqual(plain(courseFromMap([university, stored(wish, { legacy: true })], map(MATHS, 'LK'))), wish, 'and it still comes back')
}

// The server may hold another course than the one that the learner knew. Only what the learner has answered goes on top of it.
{
  const M = { id: MATHS, profile: 'LK' }, P = { id: PHYSICS, profile: 'GK' }, B = { id: BIOLOGY, profile: 'LK' }
  const school = (subjects: CourseWish['subjects'], more: Partial<CourseWish> = {}): CourseWish => ({ curriculumId: ROOT, subjects, stage: 'SekII', jurisdiction: 'DE-HE', durationModel: 'G9', ...more })
  /** The learner knew `seen`, said `wish`, and the server holds `now`. */
  const applied = (seen: CourseWish | undefined, wish: CourseWish, now: StoredCourse) => plain(onStored({ ...wish, seen }, now))
  const seen = school([M, P]), now = stored(school([M, P, B]))
  assert.deepEqual(applied(seen, seen, now), school([M, P, B]), 'who only goes back gets the course as it is now')
  assert.deepEqual(applied(seen, school([M, P, { id: ECONOMICS, profile: 'GK' }]), now), school([M, P, B, { id: ECONOMICS, profile: 'GK' }]), 'a further subject joins')
  assert.deepEqual(applied(seen, school([M]), now), school([M, B]), 'a subject that was taken away leaves, and no other one')
  assert.deepEqual(applied(seen, school([{ ...M, profile: 'GK' }, P]), now), school([{ ...M, profile: 'GK' }, P, B]), 'a level changes for its own subject')
  assert.deepEqual(applied(seen, school([M, P]), stored(school([{ ...M, profile: 'GK' }]))), school([{ ...M, profile: 'GK' }]), 'what has been changed elsewhere stays changed')
  assert.deepEqual(applied(seen, withAnswer(seen, 'stage', 'SekI'), now), school([maths, physics, biology], { stage: 'SekI' }), 'up to grade 10 there are no levels')
  assert.deepEqual(applied(seen, { ...seen, jurisdiction: 'DE-NW', durationModel: undefined }, now), { curriculumId: ROOT, subjects: [M, P, B], stage: 'SekII', jurisdiction: 'DE-NW' }, 'G8 and G9 belong to the Land')
  assert.deepEqual(applied(seen, { ...seen, durationModel: 'G8' }, now), school([M, P, B], { durationModel: 'G8' }))
  assert.equal(applied(seen, { ...seen, durationModel: 'G8' }, stored(school([M, P], { jurisdiction: 'DE-NW' })))?.durationModel, 'G8', 'the backend says that this Land has none, and asks')
  assert.equal(applied(seen, { ...seen, jurisdiction: 'DE-BW' }, stored(school([M, P], { durationModel: 'G8' })))?.durationModel, 'G9', 'G9 was said for the new Land, and the G8 of now belongs to the old one')
  assert.deepEqual(applied(seen, school([M, P, B]), stored(school([M, P], { jurisdiction: 'DE-NW' }))), school([M, P, B], { jurisdiction: 'DE-NW' }), 'the learner has moved elsewhere')
  assert.deepEqual(applied(seen, school([M, { ...P, profile: 'LK' }]), stored(school([M]))), school([M, { ...P, profile: 'LK' }]), 'a new level is an answer, so it brings back a subject that has been taken out elsewhere')
  // Who did not know of the course has said everything anew. Every answer counts, and no subject can have been taken away.
  assert.deepEqual(applied(undefined, school([B], { jurisdiction: 'DE-NW', stage: 'SekI' }), stored(school([M, P]))), school([maths, physics, biology], { jurisdiction: 'DE-NW', stage: 'SekI' }))
  assert.deepEqual(applied(undefined, school([{ ...M, profile: 'GK' }]), stored(school([M, P]))), school([{ ...M, profile: 'GK' }, P]))
  assert.deepEqual(applied(undefined, { curriculumId: ROOT, subjects: [maths] }, stored(school([M, P]))), school([M, P]), 'what was not said stays as it is')
  assert.deepEqual(applied(undefined, school([B]), stored({ curriculumId: ROOT })), school([B]), 'a new learner gets what was said')
  // An answer that has waited is older than what another device has decided.
  const waited = (wish: CourseWish, now: StoredCourse) => plain(onStored({ ...wish, seen }, now, true))
  assert.deepEqual(waited(school([M, P, { id: ECONOMICS, profile: 'GK' }]), now), school([M, P, B, { id: ECONOMICS, profile: 'GK' }]), 'a further subject joins here and there')
  assert.deepEqual(waited(school([M, P, { ...B, profile: 'GK' }]), now), school([M, P, B]), 'the later level stays')
  assert.deepEqual(waited(school([{ ...M, profile: 'GK' }, { ...P, profile: 'LK' }]), stored(school([{ ...M, profile: 'GK+LK' }, P]))), school([{ ...M, profile: 'GK+LK' }, { ...P, profile: 'LK' }]), 'only the level that nobody has touched changes')
  assert.deepEqual(waited(school([M, { ...P, profile: 'LK' }]), stored(school([M]))), school([M]), 'a subject that was taken out later stays out')
  assert.deepEqual([applied(seen, school([M]), stored(school([P]))), waited(school([M]), stored(school([P])))], [school([M]), school([P])], 'of two choices that leave nothing the later one counts')
  // A page that knew of no stored course cannot say what was decided since. So the answer counts as it was said, and what was not said stays.
  assert.deepEqual(plain(onStored(school([B], { jurisdiction: 'DE-NW' }), stored(school([M, P])), true)), school([M, P, B], { jurisdiction: 'DE-NW' }))
  assert.deepEqual(plain(onStored({ curriculumId: ROOT, subjects: [{ ...M, profile: 'GK' }] }, stored(school([M, P])), true)), school([{ ...M, profile: 'GK' }, P]))
  // A call has taken the subjects back and the next ones have not come: they are filled in again.
  const backend = new Backend()
  follow(backend, seen)
  backend.reopen(backend.plan().completedDecisions.find(({ groupId }) => groupId === 'subject')!.rewindId)
  const half = { plan: backend.plan(), wish: wishOf(backend.plan(), ROOT) }
  assert.equal(half.wish.subjects, undefined)
  assert.deepEqual(applied(seen, school([M, P, B]), half), school([M, P, B]))
  assert.deepEqual(applied(seen, school([M]), half), school([M]))
  assert.deepEqual(onStored({ ...school([M, P, B]), seen }, now).seen, now.wish.seen, 'the next answer stands on the course of now')
  // Half of the answers are stored, and then the learner corrects one of them.
  const begun = stored({ curriculumId: ROOT, jurisdiction: 'DE-HE' })
  assert.deepEqual(applied(begun.wish.seen, school([M], { jurisdiction: 'DE-NW' }), begun), school([M], { jurisdiction: 'DE-NW' }))

  // Two devices, whatever they change: no subject is lost that its learner has not taken away, and applying it twice changes nothing.
  let random = 7
  const pick = (count: number) => { random = (random * 1103515245 + 12345) % 2147483648; return Math.floor(random / 65536) % count }
  const LEVELS = ['GK', 'LK', 'GK+LK'], LANDS = ['DE-HE', 'DE-NW', 'DE-BW']
  const changed = (wish: CourseWish): CourseWish => {
    const subjects = [...wish.subjects ?? []], at = pick(subjects.length)
    switch (pick(5)) {
      case 0: return { ...wish, subjects: [...subjects, ...[M, P, B].filter(({ id }) => !subjects.some(subject => subject.id === id)).slice(0, 1)] }
      case 1: return subjects.length > 1 ? { ...wish, subjects: subjects.filter((_, index) => index !== at) } : wish
      case 2: return { ...wish, subjects: subjects.map((subject, index) => index === at ? { ...subject, profile: LEVELS[pick(3)] } : subject) }
      case 3: { const jurisdiction = LANDS[pick(3)]; return jurisdiction === wish.jurisdiction ? wish : { ...wish, jurisdiction, durationModel: undefined } }
      default: return wish
    }
  }
  for (let round = 0; round < 400; round++) {
    const before = stored(school([M, P])), here = changed(before.wish)
    const elsewhere = stored({ ...changed(changed(before.wish)), seen: undefined })
    const result = onStored(here, elsewhere), ids = (course: CourseWish) => course.subjects?.map(({ id }) => id) ?? []
    const text = JSON.stringify({ here, elsewhere: elsewhere.wish, result })
    for (const id of ids(elsewhere.wish)) assert.equal(ids(result).includes(id), ids(here).includes(id) || !ids(before.wish).includes(id), text)
    for (const id of ids(here)) if (!ids(before.wish).includes(id)) assert.ok(ids(result).includes(id), text)
    assert.deepEqual(onStored(result, elsewhere), result, text)
    if (isSameWish(here, before.wish)) assert.ok(isSameWish(result, elsewhere.wish), text)
    // Every answer of this device counts.
    if (here.jurisdiction !== before.wish.jurisdiction) assert.equal(result.jurisdiction, here.jurisdiction, text)
    for (const { id, profile } of here.subjects ?? []) if (profile !== before.wish.subjects?.find(subject => subject.id === id)?.profile) assert.equal(result.subjects?.find(subject => subject.id === id)?.profile, profile, text)
    const after = new Backend()
    follow(after, elsewhere.wish)
    follow(after, result)
    for (const id of ids(result)) assert.ok(ids(storedIn(after)).includes(id) || after.plan().stage !== 'COMPLETE', text)
  }

  // The page is closed on the way, or a call fails, and the server may have taken the last call all the same. The answer then waits.
  const carry = (backend: Backend, wish: CourseWish, calls = Infinity, isLastTaken = true): CourseWish => {
    for (let call = 1, step = nextWishStep(backend.plan(), wish); step && call <= calls; call++, step = nextWishStep(backend.plan(), wish)) {
      wish = { ...wish, seen: afterStep(backend.plan(), ROOT, step) }
      if (call === calls && !isLastTaken) return wish
      if (step.kind === 'reopen') backend.reopen(step.rewindId)
      else backend.answer(step.optionId)
    }
    return wish
  }
  const began = (course: CourseWish) => { const backend = new Backend(); follow(backend, course); return backend }
  const storedNow = (backend: Backend): StoredCourse => ({ plan: backend.plan(), wish: wishOf(backend.plan(), ROOT) })
  /** Another course with an answer to every question. */
  const said = (wish: CourseWish): CourseWish => {
    const next = changed(changed(wish)), { durationModel = 'G9', ...course } = pick(4) ? next : withAnswer(next, 'stage', ['SekI', 'CrossStage'][pick(2)])
    return { ...course, ...(course.jurisdiction === 'DE-BW' ? {} : { durationModel }), subjects: course.subjects?.map(({ id, profile = 'GK' }) => course.stage === 'SekI' ? { id } : { id, profile }) }
  }
  let breaks = 0
  for (let round = 0; round < 120; round++) {
    const before = school([M, P]), wish: CourseWish = { ...said(before), seen: before }, whole = began(before)
    carry(whole, wish)
    const calls = whole.calls.length - began(before).calls.length
    for (let stop = 1; stop <= calls; stop++) for (const isTaken of [false, true]) {
      breaks++
      const text = JSON.stringify({ wish, stop, isTaken })
      const broken = () => { const backend = began(before); return { backend, waiting: carry(backend, wish, stop, isTaken) } }
      const alone = broken()
      carry(alone.backend, onStored(alone.waiting, storedNow(alone.backend), true))
      assert.deepEqual(storedIn(alone.backend), storedIn(whole), `as if nothing had happened: ${text}`)
      // The learner has corrected the answer while the call was running.
      const corrected = broken(), correction = said(corrected.waiting), straight = began(before)
      carry(straight, { ...correction, seen: before })
      carry(corrected.backend, onStored(correction, storedNow(corrected.backend), true))
      assert.deepEqual(storedIn(corrected.backend), storedIn(straight), `with the correction: ${JSON.stringify(correction)} ${text}`)
      // The learner goes on with another device first. Whatever is settled there stays.
      const { waiting } = broken(), elsewhere = began(said(before)), there = storedIn(elsewhere), known = waiting.seen!
      carry(elsewhere, onStored(waiting, storedNow(elsewhere), true))
      const result = storedIn(elsewhere), both = JSON.stringify({ known, there, result })
      const has = (course: CourseWish, id: string) => course.subjects?.some(subject => subject.id === id), level = (course: CourseWish, id: string) => course.subjects?.find(subject => subject.id === id)?.profile
      if (there.jurisdiction !== known.jurisdiction) assert.equal(result.jurisdiction, there.jurisdiction, `${both} ${text}`)
      if (there.stage !== known.stage) assert.equal(result.stage, there.stage, `${both} ${text}`)
      for (const { id } of [M, P, B]) {
        if (has(there, id) !== has(known, id)) assert.equal(has(result, id), has(there, id), `${both} ${text}`)
        if (level(there, id) && level(there, id) !== level(known, id) && result.stage !== 'SekI') assert.equal(level(result, id), level(there, id), `${both} ${text}`)
      }
      if (!known.subjects) assert.deepEqual(result.subjects?.map(({ id }) => id), there.subjects?.map(({ id }) => id), `${both} ${text}`)
    }
  }
  assert.ok(breaks > 1000, `${breaks} breaks`)
}

// A subject that the stored course cannot take leaves the course as it is, and the learner is asked.
{
  const school: CourseWish = { curriculumId: ROOT, subjects: [{ ...maths, profile: 'LK' }], stage: 'SekII', jurisdiction: 'DE-SL', durationModel: 'G9' }
  const backend = new Backend()
  follow(backend, school)
  backend.calls = []
  const wish = { ...school, subjects: [...school.subjects!, { ...biology, profile: 'LK' }] }
  follow(backend, wish)
  assert.deepEqual(backend.calls, [], 'nothing is taken back for it')
  assert.equal(openWish(backend.plan(), wish), 'subject')
  assert.equal(isWishSettled(backend.plan(), wish), false, 'so the last page is not shown yet')
  assert.equal(openWish(backend.plan(), school), null)
  assert.equal(openWish(backend.plan(), { ...school, moreSubjects: true }), 'subject', '„Weitere Fächer“ asks for them')
  // A setup of an earlier version comes back as it is. Whatever the learner wants to change about it leads to the general editor.
  const earlier = { ...backend.plan(), canReopenMigratedPersonalization: true }
  for (const same of [school, { ...school, seen: school }, { curriculumId: ROOT, subjects: [maths] }]) assert.equal(openWish(earlier, same), null)
  for (const change of [{ subjects: wish.subjects }, { subjects: [{ ...maths, profile: 'GK' }] }, { stage: 'SekI' }, { jurisdiction: 'DE-NW' }, { moreSubjects: true as const }]) {
    assert.equal(openWish(earlier, { ...school, ...change, seen: school }), 'editor', JSON.stringify(change))
  }
  const both = new Backend()
  follow(both, { ...school, subjects: [...school.subjects!, { ...physics, profile: 'GK' }] })
  const earlierBoth = { ...both.plan(), canReopenMigratedPersonalization: true }, known = wishOf(earlierBoth, ROOT)
  assert.equal(openWish(earlierBoth, { ...known, subjects: known.subjects?.slice(0, 1) }), 'editor', 'a subject that leaves is a change, too')
  assert.equal(openWish(earlierBoth, { ...known, subjects: [...known.subjects ?? []].reverse() }), null, 'the order of the subjects says nothing')
  assert.equal(openWish({ ...backend.plan(), navigationOptions: [] }, wish), null, 'without any subjects there is nothing to ask')
  assert.equal(openWish(new Backend().plan(), wish), null, 'an unfinished course asks by itself')
  assert.equal(openWish(university.plan, LINEAR_ALGEBRA), null)
  assert.equal(openWish(null, wish), null)
  // Another Land has it. The learner says so, and only then something is taken back.
  follow(backend, { ...wish, jurisdiction: 'DE-NW' })
  assert.deepEqual(storedIn(backend), { ...wish, jurisdiction: 'DE-NW' })
}

// What the last page offers to change is what the course and the server leave open.
{
  const changeable = (wish: CourseWish) => {
    const backend = new Backend()
    follow(backend, wish)
    assert.equal(backend.plan().stage, 'COMPLETE')
    return changeableQuestions(backend.plan(), storedIn(backend))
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
