import assert from 'node:assert/strict'
import { FORMER_SECTION, type UiGoal } from '../goalTypes'
import { prepareLandscapeEntries, type LandscapeEntry } from '../hooks/useLandscapes'
import type { SkillLandscape } from '../landscapeTypes'
import type { CompositionView } from './authoring/compositionViewAuthoring'
import { applyCompositionViewProjection } from './compositionViewRuntime'
import { buildCoursePlanTopicTree, coursePlanTopicNames, resolveCoursePlanTopicSelection } from './coursePlanTopicSelection'
import { goalCounter } from './goalCount'
import { nameTasksOfFormerSections } from './learnerCoursePlanPublication'
import { goalsOfCourse, placeCourseTasks } from './trainerTree'

const goal = (id: string, title: string, extra: Record<string, unknown> = {}) => ({ id, title, description: title, contains: [], requires: [], ...extra })
const task = (id: string, title: string, requires: string[]) => goal(id, title, { requires, nodeKind: 'exam', examData: { taskContent: title, solutionContent: title } })
const landscape = { landscapeId: 'physics', title: 'Physik', subject: 'Physik', filters: [], goals: [
  goal('root', 'Physik', { tags: ['root'], contains: ['fields', 'currents', 'waves', 'tasks'] }),
  goal('fields', 'Felder', { contains: ['f1', 'f2'] }), goal('f1', 'Feldlinien zeichnen'), goal('f2', 'Feldstärke berechnen', { requires: ['f1'] }),
  goal('currents', 'Ströme', { contains: ['c1'] }), goal('c1', 'Stromstärke messen'),
  goal('waves', 'Wellen', { contains: ['w1'] }), goal('w1', 'Wellenlänge bestimmen'),
  goal('tasks', 'Aufgaben', { contains: ['t-field', 't-current', 't-both', 't-wave', 't-wave-2'] }),
  task('t-field', 'Ein Feld untersuchen', ['f1', 'f2']), task('t-current', 'Einen Strom messen', ['c1']), task('t-both', 'Feld und Strom', ['f2', 'c1']), task('t-wave', 'Eine Welle', ['w1']), task('t-wave-2', 'Noch eine Welle', ['w1']),
] } as unknown as SkillLandscape
const section = (id: string, label: string, children: unknown[]) => ({ kind: 'structure', id, label, children })
const whole = (goalId: string) => ({ kind: 'canonicalSubtree', goalId }), one = (goalId: string) => ({ kind: 'goalEntry', goalId })
const view = { viewId: 'physics-lk', landscapeId: 'physics', scope: {}, rootNodes: [section('all', 'Physik LK', [
  section('q1', 'Q1: Felder und Ströme', [section('q1-fields', 'Felder', [whole('fields')]), section('q1-currents', 'Ströme', [whole('currents')]), section('q1-tasks', 'Übungs- und Prüfungsaufgaben', [one('t-field'), one('t-current'), one('t-both')])]),
  section('q2', 'Q2: Wellen', [section('q2-waves', 'Wellen', [whole('waves')]), section('q2-tasks', 'Übungs- und Prüfungsaufgaben', [one('t-wave'), one('t-wave-2')])]),
])] } as unknown as CompositionView

const sources: LandscapeEntry[] = prepareLandscapeEntries([structuredClone(landscape)]), authored = applyCompositionViewProjection(sources, view)
const inView = (nodeId: string) => `composition:physics-lk:structure:${nodeId}`
const indexOf = (goals: readonly UiGoal[]) => new Map(goals.map(entry => [entry.id, entry]))
const before = indexOf(authored.flatMap(({ goals }) => goals))
const { entries, shownSectionAbove, formerSections } = placeCourseTasks(authored, sources), goals = indexOf(entries.flatMap(entry => entry.goals))
const below = (id: string): string[] => [...new Set(goals.get(id)?.contains.flatMap(child => goals.get(child)?.contains.length ? below(child) : [child]) ?? [])].sort()

{ // A task stands at the topic that it examines. One that needs two topics stays in the section that closes their part of the course.
  assert.deepEqual(before.get(inView('q1-tasks'))!.contains, ['t-field', 't-current', 't-both'], 'the view itself puts all of them into a section of their own')
  assert.deepEqual(below(inView('q1-fields')), ['f1', 'f2', 't-field'])
  assert.deepEqual(below(inView('q1-currents')), ['c1', 't-current'])
  assert.deepEqual(below(inView('q1-tasks')), ['t-both'])
  assert.deepEqual(below(inView('q2-waves')), ['t-wave', 't-wave-2', 'w1'])
  // The section that is empty now stands in no tree, and nothing is lost or counted twice.
  assert.equal(goals.has(inView('q2-tasks')), false)
  const count = goalCounter(goals), all = [...goals.values()].find(({ tags }) => tags?.includes('root'))!.id
  assert.deepEqual(count(all, id => id.startsWith('f')), { completed: 2, total: 9 })
  assert.deepEqual(count(inView('q1'), () => true), { completed: 6, total: 6 })
  assert.deepEqual([...shownSectionAbove], [[inView('q2-tasks'), inView('q2')]])
}

{ // An older plan can name such a section. It keeps the tasks that the section held, and the server gets them by themselves.
  assert.deepEqual(formerSections.map(({ id, [FORMER_SECTION]: isFormer }) => [id, isFormer]), [[inView('q2-tasks'), true]])
  const planned = indexOf([...goals.values(), ...formerSections])
  assert.deepEqual(resolveCoursePlanTopicSelection([inView('q2-tasks')], planned), { atomicGoalIds: ['t-wave', 't-wave-2'], invalidGoalIds: [] })
  const offered = (nodes: ReturnType<typeof buildCoursePlanTopicTree>): string[] => nodes.flatMap(({ goalId, children }) => [goalId, ...offered(children)])
  assert.equal(offered(buildCoursePlanTopicTree(planned)).includes(inView('q2-tasks')), false, 'it is not offered again')
  assert(offered(buildCoursePlanTopicTree(planned)).includes('t-wave'))

  const blocks = [
    { id: 'a', kind: 'learning', goalId: inView('q1-fields'), startDate: '2027-01-04', endDate: '2027-01-15' },
    { id: 'b', kind: 'learning', goalId: inView('q2-tasks'), startDate: '2027-01-18', endDate: '2027-01-29' },
    { id: 'c', kind: 'milestone', title: 'Klausur', goalIds: ['f1', inView('q2-tasks')], date: '2027-02-01' },
    { id: 'd', kind: 'buffer', title: 'Ferien', startDate: '2027-02-08', endDate: '2027-02-12' },
  ]
  const named = nameTasksOfFormerSections(blocks, planned)
  assert.equal(named[0], blocks[0])
  assert.deepEqual(named[1], { ...blocks[1], goalId: 't-wave', goalIds: ['t-wave', 't-wave-2'], title: 'Übungs- und Prüfungsaufgaben' }, 'the section keeps its name')
  assert.deepEqual(named[2], { ...blocks[2], goalIds: ['f1', 't-wave', 't-wave-2'] })
  assert.equal(named[3], blocks[3])
  // A task outside the learner's course is not handed over. When nothing is left, the section stays as it is and is reported.
  assert.deepEqual(nameTasksOfFormerSections(blocks, planned, undefined, ['t-wave-2'])[1].goalIds, ['t-wave-2'])
  assert.equal(nameTasksOfFormerSections(blocks, planned, undefined, ['f1'])[1], blocks[1])
  assert.equal(nameTasksOfFormerSections([{ ...blocks[1], title: 'Üben' }], planned)[0].title, 'Üben')
}

{ // Two sections with the same name are told apart by their part of the course. A topic that is gone is named as such.
  const nameOf = coursePlanTopicNames(before, undefined, () => 'Ein Thema, das dieser Kurs nicht hat')
  assert.equal(nameOf(inView('q1-tasks')), 'Q1: Übungs- und Prüfungsaufgaben')
  assert.equal(nameOf(inView('q2-tasks')), 'Q2: Übungs- und Prüfungsaufgaben')
  assert.equal(nameOf('f1'), 'Feldlinien zeichnen')
  assert.equal(nameOf('gone'), 'Ein Thema, das dieser Kurs nicht hat')
  assert.equal(coursePlanTopicNames(before)('gone'), 'gone')
}

{ // A goal that only prepares is no goal of the course, unless it is asked for by itself. One that is placed twice counts once.
  const plain = (id: string, contains: string[] = [], extra: Partial<UiGoal> = {}) => ({ id, title: id, contains, type: contains.length ? 'cluster' : 'atomic', ...extra }) as UiGoal
  const count = goalCounter(indexOf([plain('top', ['left', 'right', 'gone']), plain('left', ['a', 'b']), plain('right', ['b', 'c', 'top']), plain('a'), plain('b'), plain('c', [], { preparationSource: {} as UiGoal['preparationSource'] }), plain('empty', [], { type: 'cluster' })]))
  assert.deepEqual(count('top', id => id === 'b'), { completed: 1, total: 2 })
  assert.deepEqual(count('c', () => true), { completed: 1, total: 1 })
  assert.deepEqual(count('empty', () => true), { completed: 0, total: 0 })
  assert.deepEqual(count('unknown', () => true), { completed: 0, total: 0 })
}

{ // A subject without a view has nothing to place.
  const { entries: same, formerSections: none } = placeCourseTasks(sources, sources)
  assert.deepEqual(same, sources)
  assert.deepEqual(none, [])
}

{ // The view of a Land also names goals of the other course and of other Länder. Only those of the course are shown and counted.
  const lk = { tags: ['LK'] }, only = (...jurisdiction: string[]) => ({ applicability: { jurisdiction } }), everywhere = only('DE-HE', 'DE-NW', 'DE-BY')
  const school = { ...landscape, frameworkId: 'canonical-gymnasium-physics-v1', goals: [
    goal('root', 'Physik', { tags: ['root'], contains: ['fields', 'relativity', 'tasks', 'exam', 'heat'] }),
    goal('fields', 'Felder', { contains: ['both', 'advanced', 'needed', 'below', 'builds', 'north', 'here', 'silent'] }),
    goal('both', 'Feldlinien zeichnen', everywhere), goal('advanced', 'Felder integrieren', { ...everywhere, ...lk }), goal('here', 'Messen in Hessen', only('DE-HE')), goal('north', 'Messen in Nordrhein-Westfalen', only('DE-NW')),
    goal('silent', 'Messen ohne Land'),
    goal('below', 'Mit Vektoren rechnen', lk), goal('needed', 'Feldstärken addieren', { ...everywhere, ...lk, requires: ['below'] }),
    goal('builds', 'Zwei Ladungen', { ...everywhere, tags: ['GK'], requires: ['physics:needed', 't-advanced'] }),
    goal('relativity', 'Relativität', { contains: ['time'] }), goal('time', 'Zeit dehnt sich', { ...everywhere, ...lk }),
    goal('tasks', 'Aufgaben', { contains: ['t-both', 't-advanced', 't-after', 't-nowhere'] }),
    { ...task('t-both', 'Ein Feld zeichnen', ['both']), ...everywhere }, { ...task('t-advanced', 'Ein Feld integrieren', ['advanced']), ...everywhere }, { ...task('t-after', 'Noch ein Feld', ['t-advanced']), ...everywhere },
    { ...task('t-nowhere', 'Zwei Länder auf einmal', ['both']), extendedData: { applicabilityFromRequires: true } },
    goal('exam', 'Abiturprüfung', { ...everywhere, type: 'cluster' }),
    goal('heat', 'Wärme aus der Chemie', { contains: ['warm'] }),
  ] } as unknown as SkillLandscape
  // A whole block of another subject. It names neither this course nor this Land.
  const chemistry = { ...landscape, landscapeId: 'chemistry', frameworkId: 'canonical-gymnasium-chemistry-v1', goals: [goal('warm', 'Wärme messen', { ...lk, ...only('DE-BY') })] } as unknown as SkillLandscape
  const all = prepareLandscapeEntries([structuredClone(school), structuredClone(chemistry)])
  const ofCourse = (...chosen: string[]) => {
    const own = goalsOfCourse(all, all, 'physics', chosen), left = indexOf(own.flatMap(entry => entry.goals))
    assert(own[0].goals.every(({ contains }) => contains.every(id => left.has(id))), 'no section names a goal that has left')
    return all[0].goals.map(({ id }) => id).filter(id => !left.has(id))
  }
  // „needed“ and „below“ belong to the advanced course, but a goal of the basic course builds on them, so the learner gets them as well.
  // A task that the course does not offer does not come back that way. A section without a single goal leaves.
  assert.deepEqual(ofCourse('DE-HE', 'GK', 'G9'), ['advanced', 'north', 'silent', 'relativity', 'time', 't-advanced', 't-after', 't-nowhere', 'exam'])
  assert.deepEqual(ofCourse('DE-NW', 'LK'), ['here', 'silent', 'builds', 't-nowhere', 'exam'])
  assert.deepEqual(ofCourse('GK'), ['advanced', 'relativity', 'time', 't-advanced', 't-after', 'exam'], 'without a Land the goals of every Land stay, and those that name none')
  assert.deepEqual(ofCourse('DE-HE', 'GK+LK'), ['north', 'silent', 't-nowhere', 'exam'])
  const full = prepareLandscapeEntries([structuredClone({ ...school, goals: school.goals.filter(({ id }) => id !== 'exam').map(entry => entry.id === 'root' ? { ...entry, contains: ['fields', 'relativity', 'tasks', 'heat'] } : entry) }), structuredClone(chemistry)])
  assert.equal(goalsOfCourse(full, full, 'physics', ['GK+LK']), full, 'nothing to leave out, nothing to draw again')
  // The view of Bavaria decides by itself which goals belong to its courses in mathematics. Another curriculum knows neither courses nor Länder.
  const MATHS = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', as = (landscapeId: string, frameworkId: string) => prepareLandscapeEntries([structuredClone({ ...school, landscapeId, frameworkId }), structuredClone(chemistry)])
  const bavarian = as(MATHS, 'canonical-gymnasium-math-v1'), elsewhere = as('physics', 'university')
  assert.deepEqual(goalsOfCourse(bavarian, bavarian, MATHS, ['DE-BY', 'GK'])[0].goals.filter(({ tags }) => tags?.includes('LK')).map(({ id }) => id), ['advanced', 'below', 'needed', 'time'])
  assert.equal(goalsOfCourse(elsewhere, elsewhere, 'physics', ['DE-HE', 'GK']), elsewhere)
}

console.log('trainerTree tests passed')
