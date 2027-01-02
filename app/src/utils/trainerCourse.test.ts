import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { BIOLOGY, CourseBackend, MATHS, PHYSICS } from '../../scripts/fixtures/courseBackend'
import { courseFor, learnerApi, type TestLearner } from '../../scripts/fixtures/learnerApi'
import { GYMNASIUM_CONTENT_OFFERINGS } from '../generated/gymnasiumDurationOfferings'
import type { ClassSession } from '../trainerTypes'
import { wishOf, type CourseWish } from './courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID as ROOT } from './curriculumDisplay'
import { KNOWN_JURISDICTIONS } from './jurisdictionMetadata'
import { changeableQuestions, courseScope, createLearnerId, levelOfCourse, missingSetup, offeredDurations, offeredLands, offeredLevels, openQuestion, settledWish, setUpLearner, splitNames, type SetupChange, wishOfCourse, withLevel, type CourseLevelId } from './trainerCourse'

const GERMAN = '67bd301b-e11a-582d-94ba-4f4b1a4cefff', HISTORY = '92406d94-e3c1-58ec-b7c6-12122278d25a', LATIN = '668cf206-941e-51f8-8704-3e8938631235', INFORMATICS = '7d51b38c-a149-5407-bddc-d2ce7878b020'
const repository = { mode: 'repository' } as const
const school = (subjectId: string, wish: Partial<CourseWish> = {}): CourseWish => ({ curriculumId: ROOT, subjects: [{ id: subjectId }], ...wish })
const stored = (wish: CourseWish): ClassSession => ({ id: 'course', name: 'Kurs', students: [], ...courseScope(wish) })
const LEVELS: readonly CourseLevelId[] = ['seki', 'gk', 'lk', 'both', 'all', 'allgk', 'alllk']

{ // A course is stored as the questions were answered, and it reads back as the same answers.
  const advanced = withLevel(school(PHYSICS, { jurisdiction: 'DE-HE', durationModel: 'G9' }), 'lk')
  const { personalConfig, ...rest } = courseScope(advanced)
  assert.deepEqual(rest, { landscapeId: PHYSICS, rootLandscapeId: ROOT, activeFilter: 'DE-HE' })
  assert.deepEqual(personalConfig![ROOT], { selected: true, filterId: 'DE-HE', stage: 'SekII' })
  assert.deepEqual(personalConfig![PHYSICS], { selected: true, filterId: 'LK', durationModel: 'G9' })
  for (const land of ['DE-HE', 'DE-NW', 'ALL']) for (const level of LEVELS.slice(0, 5)) {
    const wish = { ...withLevel(school(MATHS, { jurisdiction: land }), level), durationModel: land === 'DE-HE' ? 'G8' : undefined }
    assert.deepEqual(wishOfCourse(stored(wish)), wish, `${level} in ${land}`)
    assert.equal(levelOfCourse(wishOfCourse(stored(wish))), level)
  }
  // Up to grade 10 no subject has a basic and an advanced course, whatever an answer of before says.
  assert.equal(courseScope(school(MATHS, { jurisdiction: 'DE-HE', stage: 'SekI', subjects: [{ id: MATHS, profile: 'LK' }] })).personalConfig![MATHS].filterId, undefined)
  // Without a Land the course itself is the filter of the trees.
  assert.equal(courseScope(withLevel(school(MATHS, { jurisdiction: 'ALL' }), 'gk')).activeFilter, 'GK')
  assert.equal(courseScope(withLevel(school(MATHS, { jurisdiction: 'ALL' }), 'seki')).activeFilter, 'all')
  // A subject that has one course over all grades is not asked for two of them.
  assert.deepEqual(withLevel(school(LATIN), 'all').subjects, [{ id: LATIN, profile: 'GK' }])
  assert.deepEqual(withLevel(school(MATHS), 'all').subjects, [{ id: MATHS, profile: 'GK+LK' }])
}

{ // Another curriculum is one course, or one of its parts. It is asked for nothing else.
  for (const wish of [{ curriculumId: 'course-a' }, { curriculumId: 'university', subjects: [{ id: 'economics' }] }] satisfies CourseWish[]) {
    assert.deepEqual(wishOfCourse(stored(wish)), wish)
    assert.equal(openQuestion(wish, repository), null)
    assert.deepEqual(changeableQuestions(wish, repository), 'subjects' in wish ? ['part'] : [])
    assert.equal(settledWish(wish, repository), wish)
  }
  assert.deepEqual(Object.keys(courseScope({ curriculumId: 'university', subjects: [{ id: 'economics' }] }).personalConfig!), ['university', 'economics'])
  // Somebody with an own ID may have several parts of it.
  const own: ClassSession = { ...stored({ curriculumId: 'university', subjects: [{ id: 'economics' }] }), source: 'existing-learner', students: [{ id: 'own-id', name: 'Mia', accessMode: 'learner-id' }] }
  assert.deepEqual(wishOfCourse({ ...own, personalConfig: { ...own.personalConfig, law: { selected: true }, history: { selected: false } } }), { curriculumId: 'university', subjects: [{ id: 'economics' }, { id: 'law' }] })
}

{ // Courses of earlier versions say less. What is missing is asked, and nothing is invented.
  const older: ClassSession = { id: 'old', name: 'Mathe', students: [], landscapeId: MATHS, rootLandscapeId: ROOT, activeFilter: 'LK', personalConfig: { [ROOT]: { selected: true, filterId: 'DE-HE', stage: 'SekII' }, [MATHS]: { selected: true } } }
  assert.deepEqual(wishOfCourse(older).subjects, [{ id: MATHS, profile: 'LK' }], 'the level once stood in the filter only')
  const bare = wishOfCourse({ id: 'old', name: 'Mathe', students: [], landscapeId: MATHS, rootLandscapeId: ROOT, activeFilter: 'all' })
  assert.equal(bare.jurisdiction, undefined)
  assert.equal(openQuestion(bare, repository), 'land')
  // Somebody with an own ID may have several subjects, and the course shows all of them.
  const own: ClassSession = { ...older, source: 'existing-learner', students: [{ id: 'own-id', name: 'Mia', accessMode: 'learner-id' }], personalConfig: { ...older.personalConfig, [PHYSICS]: { selected: true, filterId: 'GK' } } }
  assert.deepEqual(wishOfCourse(own).subjects, [{ id: MATHS, profile: 'LK' }, { id: PHYSICS, profile: 'GK' }])
}

{ // One question after another, and only where there is a choice.
  const ask = (wish: CourseWish) => openQuestion(settledWish(wish, repository), repository)
  assert.equal(ask({ curriculumId: ROOT }), 'subject')
  assert.equal(ask(school(MATHS)), 'land')
  assert.equal(ask(school(MATHS, { jurisdiction: 'DE-HE' })), 'level')
  assert.equal(ask(withLevel(school(MATHS, { jurisdiction: 'DE-HE' }), 'lk')), 'duration', 'Hessen has both')
  assert.equal(ask({ ...withLevel(school(MATHS, { jurisdiction: 'DE-HE' }), 'lk'), durationModel: 'G8' }), null)
  const northRhine = settledWish(withLevel(school(MATHS, { jurisdiction: 'DE-NW' }), 'lk'), repository)
  assert.equal(northRhine.durationModel, 'G9', 'a question with one answer is answered, never asked')
  assert.equal(ask(northRhine), null)
  assert.equal(ask(withLevel(school(MATHS, { jurisdiction: 'DE-BW' }), 'gk')), null, 'one course for both')
  // A change keeps what still counts. What the new Land does not have is asked again.
  const moved = settledWish({ ...northRhine, jurisdiction: 'DE-SN' }, repository)
  assert.deepEqual([levelOfCourse(moved), moved.durationModel], ['lk', 'G8'])
  const inSaarland = settledWish({ ...withLevel(school(BIOLOGY, { jurisdiction: 'DE-SL' }), 'lk') }, repository)
  assert.equal(levelOfCourse(inSaarland), undefined)
  assert.equal(openQuestion(inSaarland, repository), 'level')
  assert.deepEqual(changeableQuestions({ ...withLevel(school(MATHS, { jurisdiction: 'DE-HE' }), 'lk'), durationModel: 'G8' }, repository), ['subject', 'land', 'level', 'duration'])
  assert.deepEqual(changeableQuestions(northRhine, repository), ['subject', 'land', 'level'])
}

{ // Over every grade a subject has one course for both levels, a single course, or two of them. The course says it, so no learner is asked (every offered course was tried on the server on 2 January 2027).
  const all = (subjectId: string, land: string) => offeredLevels(subjectId, land, repository).filter(level => level.startsWith('all'))
  for (const land of KNOWN_JURISDICTIONS) assert.deepEqual(all(INFORMATICS, land), ['DE-BB', 'DE-BE', 'DE-BW', 'DE-BY'].includes(land) ? ['all'] : ['allgk', 'alllk'], land)
  for (const [subjectId, land] of [[INFORMATICS, 'ALL'], [MATHS, 'DE-HE'], [LATIN, 'DE-HE'], [BIOLOGY, 'DE-SL']]) assert.deepEqual(all(subjectId, land), ['all'])
  for (const level of ['allgk', 'alllk'] as const) {
    const wish = { ...withLevel(school(INFORMATICS, { jurisdiction: 'DE-HE' }), level), durationModel: 'G9' }
    assert.deepEqual([wish.stage, wish.subjects], ['CrossStage', [{ id: INFORMATICS, profile: level === 'allgk' ? 'GK' : 'LK' }]])
    assert.deepEqual([wishOfCourse(stored(wish)), levelOfCourse(wishOfCourse(stored(wish))), openQuestion(wish, repository)], [wish, level, null])
  }
  // German has a course for everybody in four Länder. There the server stores neither a basic nor an advanced course.
  const german = (land: string) => withLevel(school(GERMAN, { jurisdiction: land }), 'all')
  assert.deepEqual(['DE-BB', 'DE-BE', 'DE-BW', 'DE-BY', 'DE-HE', 'ALL'].map(land => german(land).subjects![0].profile), [undefined, undefined, undefined, undefined, 'GK', 'GK'])
  assert.deepEqual([wishOfCourse(stored(german('DE-BW'))).subjects, levelOfCourse(wishOfCourse(stored(german('DE-BW'))))], [[{ id: GERMAN }], 'all'])
  // Another Land may have other courses. What is the same course there is taken over, otherwise the page asks.
  const moved = (subjectId: string, from: string, level: CourseLevelId, to: string) => settledWish({ ...withLevel(school(subjectId, { jurisdiction: from }), level), jurisdiction: to }, repository)
  assert.deepEqual(moved(BIOLOGY, 'DE-BW', 'all', 'DE-SL').subjects, [{ id: BIOLOGY, profile: 'GK' }])
  assert.deepEqual(moved(BIOLOGY, 'DE-SL', 'all', 'DE-BW').subjects, [{ id: BIOLOGY, profile: 'GK+LK' }])
  assert.deepEqual([moved(GERMAN, 'DE-HE', 'all', 'DE-BW').subjects, moved(GERMAN, 'DE-BW', 'all', 'DE-HE').subjects], [[{ id: GERMAN }], [{ id: GERMAN, profile: 'GK' }]])
  assert.equal(openQuestion(moved(INFORMATICS, 'DE-BW', 'all', 'DE-HE'), repository), 'level')
}

{ // What the page offers are the courses that exist. The views say so, which the server reads as well (`CompositionViewService`).
  type View = { viewId: string; landscapeId: string; scope: Partial<Record<'jurisdiction' | 'stage' | 'courseProfile' | 'durationModel', string>> }
  const folder = fileURLToPath(new URL('../../../curricula/DE/Gymnasium/composition-views', import.meta.url))
  const views: View[] = readdirSync(folder, { withFileTypes: true }).filter(entry => entry.isDirectory() && entry.name !== 'overview')
    .flatMap(({ name }) => readdirSync(`${folder}/${name}`).filter(file => file.endsWith('.json')).map(file => JSON.parse(readFileSync(`${folder}/${name}/${file}`, 'utf8')) as View))
  // Three courses are for a learner without a Land only (`COURSES_ONLY_WITHOUT_A_LAND` there).
  const withoutLandOnly = ['de-de-gym-biology-lk', 'de-de-gym-sekii-biology-gk', 'de-de-gym-sekii-biology-lk']
  const STAGE_OF = { seki: 'SekI', gk: 'SekII', lk: 'SekII', both: 'SekII', all: 'CrossStage', allgk: 'CrossStage', alllk: 'CrossStage' } as const
  const PROFILES_OF: Record<CourseLevelId, readonly string[]> = { seki: [], gk: ['GK'], lk: ['LK'], both: ['GK', 'LK', 'GK+LK'], all: ['GK', 'LK', 'GK+LK'], allgk: ['GK'], alllk: ['LK'] }
  /** A view serves a course when nothing that it says about itself contradicts the course. */
  const serves = ({ viewId, landscapeId, scope }: View, subjectId: string, land: string, level: CourseLevelId, durationModel?: string) => landscapeId === subjectId
    && (scope.jurisdiction ? scope.jurisdiction === land : land === 'ALL' || !withoutLandOnly.includes(viewId))
    && (scope.stage === STAGE_OF[level] || (level.startsWith('all') && (scope.stage === 'SekI' || scope.stage === 'SekII')) || (level === 'seki' && scope.stage === 'CrossStage' && land !== 'ALL' && !scope.courseProfile))
    && (!scope.courseProfile || PROFILES_OF[level].includes(scope.courseProfile))
    && (!scope.durationModel || scope.durationModel === durationModel)
  const subjects = Object.keys(GYMNASIUM_CONTENT_OFFERINGS), everywhere = [...KNOWN_JURISDICTIONS, 'ALL'], used = new Set<View>()
  assert.equal(subjects.length, 10)
  for (const subjectId of subjects) for (const land of everywhere) {
    const levels = offeredLevels(subjectId, land, repository)
    assert.equal(offeredLands(subjectId, repository).includes(land), levels.length > 0)
    for (const level of LEVELS) {
      const wish = withLevel(school(subjectId, { jurisdiction: land }), level), durations = offeredDurations(wish, repository)
      for (const durationModel of durations.length ? durations : [undefined]) {
        const serving = views.filter(view => serves(view, subjectId, land, level, durationModel))
        if (levels.includes(level)) {
          assert(serving.length, `${subjectId} ${land} ${level} ${durationModel ?? ''} is offered, so it needs its learning goals`)
          serving.forEach(view => used.add(view))
        }
      }
    }
  }
  // The other way round: no course that exists is missing from the page.
  assert.deepEqual(views.filter(view => !used.has(view)).map(({ viewId }) => viewId), [])
  // A learner is asked for G8 or G9 as soon as the Land has both in any subject, so the course says it as well.
  for (const land of KNOWN_JURISDICTIONS) {
    const models = [...new Set(views.flatMap(({ scope }) => scope.jurisdiction === land && scope.durationModel ? [scope.durationModel] : []))].sort()
    assert.deepEqual(offeredDurations(withLevel(school(MATHS, { jurisdiction: land }), 'lk'), repository), models, land)
  }
  assert.deepEqual(offeredDurations(withLevel(school(GERMAN, { jurisdiction: 'DE-HE' }), 'seki'), repository), ['G9'])
  assert.deepEqual(offeredDurations(withLevel(school(HISTORY, { jurisdiction: 'DE-HE' }), 'lk'), repository), ['G8', 'G9'])
}

assert.deepEqual(splitNames(' Ada \n\nMüller, Bela\r\n'), ['Ada', 'Müller, Bela'], 'a list of a school has the surname first')
assert.deepEqual(splitNames('Ada, Bela ,\n'), ['Ada', 'Bela'])
assert.deepEqual(splitNames('Lovelace, Ada; Müller, Bela'), ['Lovelace, Ada', 'Müller, Bela'])
assert.deepEqual([splitNames(' \n , '), splitNames('')], [[], []])

const api = learnerApi()
globalThis.fetch = api.fetch
/** What the server holds now, without the copy that a wish carries along. */
const heldBy = (course: CourseBackend) => { const { seen, ...wish } = wishOf(course.plan(), ROOT); return seen ? wish : undefined }

{ // A new SkillPilot ID gets the whole course, so its learner only enters the ID and begins.
  const course = { ...withLevel(school(PHYSICS, { jurisdiction: 'DE-HE' }), 'lk'), durationModel: 'G9' }
  const id = await createLearnerId(), learner = api.learners.get(id)!
  assert.deepEqual(api.calls, [{ call: 'POST', id: '' }], 'the server learns neither the name nor the course')
  assert.equal(await setUpLearner(id, { wish: course }), 'ready')
  assert.equal(learner.curriculum, ROOT)
  assert.deepEqual(learner.course.calls, ['jurisdiction=DE-HE', 'durationModel=G9', 'stage=SekII', 'subject=Physik', 'finish', 'subjectProfile=LK'])
  assert.deepEqual(heldBy(learner.course), course)
  // Once more changes nothing.
  learner.course.calls = []
  assert.equal(await setUpLearner(id, { wish: course }), 'ready')
  assert.deepEqual(learner.course.calls, [])

  // The teacher changes the course, and the ID follows.
  const basic = withLevel(course, 'gk')
  assert.equal(await setUpLearner(id, { wish: basic, before: course }), 'ready')
  assert.deepEqual(heldBy(learner.course), basic)
  // Then the learner takes a second subject and another level. When the teacher moves the course to another Land, only the Land changes.
  const own = [{ id: MATHS, profile: 'LK' }, { id: PHYSICS, profile: 'LK' }]
  assert.equal(await setUpLearner(id, { wish: { ...basic, subjects: own }, before: basic }), 'ready')
  assert.equal(await setUpLearner(id, { wish: { ...basic, jurisdiction: 'DE-NW' }, before: basic }), 'ready')
  assert.deepEqual(heldBy(learner.course), { ...basic, jurisdiction: 'DE-NW', subjects: own })
}

{ // What a learner has chosen stays. An ID with another curriculum is left alone, and a complete course only gets the missing subject.
  const course = { ...withLevel(school(PHYSICS, { jurisdiction: 'DE-HE' }), 'lk'), durationModel: 'G9' }
  const other = api.add('elsewhere', { curriculum: 'radiation-law' })
  api.calls.length = 0
  assert.equal(await setUpLearner('elsewhere', { wish: course }), 'own')
  assert.deepEqual([api.calls.map(({ call }) => call), other.curriculum, other.course.calls], [['GET'], 'radiation-law', []])
  const own = { ...withLevel(school(MATHS, { jurisdiction: 'DE-NW' }), 'gk'), durationModel: 'G9' }, { course: held } = api.add('maths-only', courseFor(own))
  assert.equal(await setUpLearner('maths-only', { wish: course }), 'ready')
  assert.deepEqual(heldBy(held), { ...own, subjects: [{ id: MATHS, profile: 'GK' }, { id: PHYSICS, profile: 'LK' }] })
  held.calls = []
  assert.equal(await setUpLearner('maths-only', { wish: { ...course, subjects: [{ id: PHYSICS, profile: 'GK' }] } }), 'ready')
  assert.deepEqual(held.calls, [], 'another level is the choice of the learner')
  // A learner who has taken the subject out keeps it out when the teacher changes something else.
  api.add('left', courseFor(own))
  assert.equal(await setUpLearner('left', { wish: { ...course, jurisdiction: 'DE-SL' }, before: course }), 'own')
  // A setup of an earlier version can only be changed by its learner.
  const older = api.add('older', courseFor(own))
  older.course.legacy = true
  assert.equal(await setUpLearner('older', { wish: course }), 'own')
  assert.deepEqual(heldBy(older.course), own)
  // A question that only the learner can answer stays open.
  api.add('asked-more', { course: new CourseBackend(true) })
  assert.equal(await setUpLearner('asked-more', { wish: course }), 'asked')

  // Another curriculum asks for nothing. Its parts are known to the teacher's course only, so an ID is ready with the curriculum itself.
  const part = { curriculumId: 'university', subjects: [{ id: 'economics' }] }
  api.add('student')
  assert.equal(await setUpLearner('student', { wish: part }), 'ready')
  assert.equal(api.learners.get('student')?.curriculum, 'university')
  api.calls.length = 0
  assert.equal(await setUpLearner('student', { wish: { ...part, subjects: [{ id: 'law' }] }, before: part }), 'ready')
  assert.deepEqual(api.calls.map(({ call }) => call), ['GET', 'GET /personalization-plan'], 'another part changes nothing for the learner')

  // The page says the same when it finds such an ID later.
  api.add('new')
  api.add('without-physics', courseFor(own))
  for (const [id, missing] of [['new', 'open'], ['without-physics', 'open'], ['elsewhere', 'own'], ['asked-more', 'asked']]) assert.equal(await missingSetup(id, course), missing, id)
}

{ // The learning focus of a learner outlives a change of the course, as long as its subject stays. The server alone would take it away.
  const course = { ...withLevel(school(PHYSICS, { jurisdiction: 'DE-HE' }), 'gk'), durationModel: 'G9' }, focus = ['springs', 'waves']
  const change = async (id: string, wish: CourseWish, learner: Partial<TestLearner> = {}) => {
    const added = api.add(id, { ...courseFor(course), focus, ...learner })
    api.calls.length = 0
    assert.equal(await setUpLearner(id, { wish, before: course }), 'ready')
    return [added.focus, api.calls.filter(({ call }) => call === 'PUT /planned').length]
  }
  assert.deepEqual(await change('focused', withLevel(course, 'lk')), [focus, 1])
  assert.deepEqual(await change('whole-course', withLevel(course, 'lk'), { focus: undefined }), [undefined, 0], 'the whole course needs no call')
  assert.deepEqual(await change('renamed', course), [focus, 0])
  assert.deepEqual(await change('not-there', withLevel(course, 'lk'), { outside: ['waves'] }), [undefined, 1], 'a goal that the new course does not have is no failure')
  assert.deepEqual(await change('other-subject', { ...course, subjects: [{ id: BIOLOGY, profile: 'GK' }] }), [undefined, 0], 'a goal of the old subject is no focus for the new one')
  // A second subject that a course brings along takes the focus away from nobody.
  const both = api.add('second-subject', { ...courseFor(course), focus })
  assert.equal(await setUpLearner('second-subject', { wish: { ...course, subjects: [{ id: MATHS, profile: 'GK' }] } }), 'ready')
  assert.deepEqual([both.focus, heldBy(both.course)?.subjects?.length], [focus, 2])
}

{ // A failed call is an error for this ID only. What the server has taken stays, and the next try goes on from there.
  const course = { ...withLevel(school(MATHS, { jurisdiction: 'DE-HE' }), 'lk'), durationModel: 'G8' }, { course: held } = api.add('interrupted')
  api.failAfter(5)
  await assert.rejects(setUpLearner('interrupted', { wish: course }))
  const before = [...held.calls]
  assert(before.length > 0 && before.length < 6, before.join())
  api.failAfter(Infinity)
  assert.equal(await setUpLearner('interrupted', { wish: course }), 'ready')
  assert.deepEqual(held.calls.slice(0, before.length), before)
  assert.equal(new Set(held.calls).size, held.calls.length, 'no question is answered twice')
  assert.deepEqual(heldBy(held), course)
}

{ // A change that stops after any number of calls loses nothing that the learner had chosen, and the next try ends it.
  const before = { ...withLevel(school(PHYSICS, { jurisdiction: 'DE-HE' }), 'lk'), durationModel: 'G9' }, maths = { id: MATHS, profile: 'LK' }
  for (const [name, physics, change, wanted] of [
    // The learner has added mathematics and taken the basic course in physics.
    ['land', 'GK', { ...before, jurisdiction: 'DE-NW' }, { ...before, jurisdiction: 'DE-NW', subjects: [maths, { id: PHYSICS, profile: 'GK' }] }],
    ['subject', 'LK', { ...before, subjects: [{ id: BIOLOGY, profile: 'LK' }] }, { ...before, subjects: [maths, { id: BIOLOGY, profile: 'LK' }] }],
  ] as [string, string, CourseWish, CourseWish][]) for (let calls = 0; calls < 20; calls++) {
    const id = `${name}-${calls}`, changed = api.add(id, { ...courseFor({ ...before, subjects: [maths, { id: PHYSICS, profile: physics }] }), focus: ['derivatives'] })
    // What is left to do is kept as text, as the browser does it, because the page may be gone when the server answers again.
    let rest = JSON.stringify({ wish: change, before } satisfies SetupChange)
    api.failAfter(calls)
    const stopped: unknown = await setUpLearner(id, { wish: change, before }, next => { rest = JSON.stringify(next) }).catch((error: unknown) => error), left = JSON.parse(rest) as SetupChange
    api.failAfter(Infinity)
    if (calls < 4) assert(stopped instanceof Error)
    assert.equal(await setUpLearner(id, left), 'ready')
    assert.deepEqual([heldBy(changed.course), changed.focus], [wanted, name === 'land' ? ['derivatives'] : undefined], `${name} after ${calls} calls`)
  }
}

console.log('trainerCourse tests passed')
