import assert from 'node:assert/strict'
import { courseCard, initials, suggestedName, type CourseNames } from '../components/trainer/courseCard'
import { readSetupEntry, setupState } from '../components/trainer/setupEntry'
import type { UiGoal } from '../goalTypes'
import type { LandscapeEntry } from '../hooks/useLandscapes'
import type { ClassSession } from '../trainerTypes'
import type { CourseWish } from './courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID as ROOT } from './curriculumDisplay'
import { curriculumParts } from './curriculumParts'
import { goalBookPath } from './goalBookPath'
import { inParallel } from './inParallel'
import { subjectName } from './subjectName'
import { courseAddress, trainerPage } from './trainerAddress'
import { courseScope, withLevel } from './trainerCourse'

const MATHS = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', PHYSICS = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a', ENGLISH_ONLY = 'f620c251-c1e1-41c1-b4e1-b10950b43608'

{ // Every page has an address. Links of earlier versions still lead to the page that they meant.
  const page = (search: string, goalId = '') => trainerPage(new URLSearchParams(search), goalId)
  assert.equal(page(''), 'courses')
  assert.equal(page('new=1'), 'new')
  for (const view of ['learners', 'keys', 'plan', 'edit'] as const) assert.equal(page(`view=${view}`), view)
  assert.equal(page('l=physics&f=DE-HE', 'goal-1'), 'goals', 'an older link to a goal')
  assert.equal(page('l=physics&view=plan', 'goal-1'), 'plan')
  assert.equal(page('view=something'), 'courses')
  // A page that needs no curriculum names it only while it is loaded anyway.
  const address = (search: string) => courseAddress('learners', new URLSearchParams(search), 'physics')
  assert.equal(address('l=physics&f=DE-HE&view=plan'), '/trainer?l=physics&f=DE-HE&view=learners')
  assert.equal(address('l=maths&f=DE-HE&view=plan'), '/trainer?view=learners')
  assert.equal(address(''), '/trainer?view=learners')
}

{ // What the history of the browser holds about a new course. Something else there is no step of it.
  const wish: CourseWish = { curriculumId: 'university', subjects: [{ id: 'economics' }] }
  assert.deepEqual(readSetupEntry(setupState({ step: 'who', wish, part: 'Bachelor BWL', depth: 2 })), { step: 'who', wish, part: 'Bachelor BWL', depth: 2 })
  assert.equal(readSetupEntry(null), undefined)
  assert.equal(readSetupEntry({ backOrigin: 'cockpit' }), undefined)
  assert.equal(readSetupEntry({ trainerSetup: { step: 'password', depth: 0 } }), undefined)
}

{ // The box of a course tells what its name leaves open.
  const names: Record<string, string> = { [ROOT]: 'Gymnasium (DE)', [MATHS]: 'Mathematik', [PHYSICS]: 'Physik', university: 'Wirtschaft an der Universität', economics: 'Bachelor BWL' }
  const de: CourseNames = { language: 'de', nameOf: id => names[id] ?? '' }, en: CourseNames = { language: 'en', nameOf: id => names[id] ?? '' }
  const school = (id: string, land = 'DE-HE') => withLevel({ curriculumId: ROOT, subjects: [{ id }], jurisdiction: land, durationModel: 'G9' }, 'lk')
  const session = (name: string, wish: CourseWish, extra: Partial<ClassSession> = {}): ClassSession => ({ id: 'course', name, students: [], ...courseScope(wish), ...extra })
  const named = courseCard(session('Physik LK Q1', school(PHYSICS)), de)
  assert.equal(named.name, 'Physik LK Q1')
  assert(!named.place.includes('Physik') && named.place.includes('Hessen'), named.place)
  assert(courseCard(session('Meine Dienstagsgruppe', school(PHYSICS)), de).place.startsWith('Physik · '))
  assert.notEqual(named.look, courseCard(session('Mathe', school(MATHS)), de).look, 'the subject gives the colour')
  assert.doesNotMatch(JSON.stringify(named, (key, value) => key === 'id' || key === 'landscapeId' ? undefined : value), /[0-9a-f]{8}-[0-9a-f]{4}/u, 'no technical name')
  // Somebody with an own ID may have several subjects. The level stands there only when all of them share it.
  const own = session('Nachhilfe Mia', school(PHYSICS), { source: 'existing-learner', students: [{ id: 'own', name: 'Mia', accessMode: 'learner-id' }] })
  const both = courseCard({ ...own, personalConfig: { ...own.personalConfig, [MATHS]: { selected: true, filterId: 'LK' } } }, de)
  assert(both.place.startsWith('Physik und Mathematik · ') || both.place.startsWith('Mathematik und Physik · '), both.place)
  assert.notEqual(both.level, '')
  assert.equal(courseCard({ ...own, personalConfig: { ...own.personalConfig, [MATHS]: { selected: true, filterId: 'GK' } } }, de).level, '')
  // A part of another curriculum goes by its own name.
  const part = courseCard(session('Gruppe A', { curriculumId: 'university', subjects: [{ id: 'economics' }] }), de)
  assert(part.place.includes('Bachelor BWL') && part.place.includes('Wirtschaft an der Universität'), part.place)

  assert.equal(suggestedName(school(PHYSICS), de, []), 'Physik LK')
  assert.equal(suggestedName(school(PHYSICS), de, ['Physik LK', 'Physik LK 2']), 'Physik LK 3')
  assert.equal(suggestedName(withLevel(school(PHYSICS), 'seki'), de, []), 'Physik bis Klasse 10')
  assert.equal(suggestedName(withLevel(school(PHYSICS), 'all'), de, []), 'Physik')
  assert.match(suggestedName(school(PHYSICS), en, []), / advanced course$/u)
  assert.equal(suggestedName({ curriculumId: 'university', subjects: [{ id: 'economics' }] }, de, []), 'Bachelor BWL')
  assert.equal(suggestedName({ curriculumId: 'whole' }, { ...de, nameOf: () => 'Bachelor Informatik (DE, HE, TU Darmstadt)' }, []), 'Bachelor Informatik')
  assert.deepEqual(['Ada', 'Ada Lovelace', 'AL', 'ada maria lovelace', '  Élodie ', '𝒜da'].map(initials), ['A', 'AL', 'AL', 'AL', 'É', '𝒜'])
}

{ // Outside the Gymnasium the subject is often a code or the same word for every part. Then the title tells them apart.
  const name = (meta: Partial<LandscapeEntry['meta']>, language: 'de' | 'en' = 'de') => subjectName({ landscapeId: 'part', frameworkId: 'other', ...meta } as LandscapeEntry['meta'], language)
  assert.equal(name({ subject: 'Englisch', title: 'Englisch A1 (Einstieg)' }), 'Englisch A1')
  assert.equal(name({ subject: 'TUM-Module', title: 'Theoretische Physik 1 (Mechanik) (TUM, Modul PH0005)' }), 'Theoretische Physik 1 (Mechanik)')
  assert.equal(name({ subject: 'Management' }), 'Management')
  assert.equal(name({ landscapeId: 'latin', frameworkId: 'canonical-gymnasium-latin', subject: 'Latein', title: 'Latein (Gymnasium, DE)' }), 'Latein')
  // What the start page offers has its name from there, in both languages.
  const algebra = { landscapeId: '3bdc6a37-9468-50ab-aee4-0a6180db477b', subject: 'Mathematics', title: 'Lineare Algebra · angelehnt an MIT 18.06 (MIT OpenCourseWare)' }
  assert.deepEqual([name(algebra), name(algebra, 'en'), name({ landscapeId: MATHS, subject: 'Mathematik' }, 'en')], ['Lineare Algebra', 'Linear Algebra', 'Mathematics'])
}

{ // The parts that a curriculum names itself. What only comes along as a preparation is no part.
  const entry = (landscapeId: string, goals: { id: string; contains?: string[]; tags?: string[] }[]) => ({ meta: { landscapeId }, goals }) as unknown as LandscapeEntry
  const closure = [entry('university', [{ id: 'intro' }, { id: 'top', tags: ['root'], contains: ['economics:e-root', 'law-root', 'intro', 'gone'] }]), entry('economics', [{ id: 'e-root' }]), entry('law', [{ id: 'law-root' }]), entry('maths', [{ id: 'm-root' }])]
  assert.deepEqual(curriculumParts('university', closure).map(({ meta }) => meta.landscapeId), ['economics', 'law'])
  assert.deepEqual(curriculumParts('maths', closure), [])
  assert.deepEqual(curriculumParts('unknown', closure), [])
}

{ // Where a goal stands in the book of its subject. Sections, tasks and card decks have no page there.
  const goal = (extra: Partial<UiGoal> = {}) => ({ id: 'goal-1', landscapeId: PHYSICS, type: 'atomic', nodeKind: 'tutor', contains: [], tags: [], ...extra }) as unknown as UiGoal
  assert.match(goalBookPath(goal(), 'de') ?? '', /#goal-goal-1$/u)
  assert.equal(goalBookPath(goal({ type: 'cluster' }), 'de'), undefined)
  assert.equal(goalBookPath(goal({ examData: { taskContent: 'x' } as UiGoal['examData'] }), 'de'), undefined)
  assert.equal(goalBookPath(goal({ tags: ['srs-deck:physics'] }), 'de'), undefined)
  assert.equal(goalBookPath(goal({ landscapeId: ENGLISH_ONLY }), 'de'), undefined, 'not every subject has a book')
  assert.equal(goalBookPath(goal({ id: 'goal 1"><script>' }), 'de'), undefined)
}

{ // A few calls at a time, each item once, and a failure is not swallowed.
  const seen: number[] = []
  let running = 0, most = 0
  await inParallel(Array.from({ length: 11 }, (_, index) => index), async item => {
    most = Math.max(most, ++running)
    await new Promise(resolve => setTimeout(resolve, 2))
    seen.push(item)
    running--
  })
  assert.deepEqual([...seen].sort((one, other) => one - other), Array.from({ length: 11 }, (_, index) => index))
  assert.equal(most, 4)
  await inParallel([], async () => assert.fail('there is nothing to do'))
  // After a failure nothing new begins, and what is on its way ends before the error arrives.
  const begun: number[] = [], ended: number[] = []
  await assert.rejects(inParallel([1, 2, 3, 4, 5, 6], async item => {
    begun.push(item)
    if (item === 2) throw new Error('no')
    await new Promise(resolve => setTimeout(resolve, 2 * item))
    ended.push(item)
  }), /no/u)
  assert.deepEqual([begun, ended], [[1, 2, 3, 4], [1, 3, 4]])
}

console.log('trainerPages tests passed')
