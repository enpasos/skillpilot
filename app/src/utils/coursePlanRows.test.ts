import assert from 'node:assert/strict'
import type { UiGoal } from '../goalTypes'
import type { TeacherCoursePlanBlock } from '../coursePlanTypes'
import { getCoursePlanCopy } from './coursePlanCopy'
import { openPlanTopics } from './coursePlanOpenTopics'
import { formatPlanDates, inPlanOrder, planBlockDates, planBlockGoalIds, planBlockKind, planScale, proposePlanDates } from './coursePlanRows'

const learning = (id: string, startDate: string, endDate: string, extra: Partial<TeacherCoursePlanBlock> = {}) => ({ id, kind: 'learning', goalId: `${id}-topic`, startDate, endDate, ...extra }) as TeacherCoursePlanBlock
const buffer = (id: string, startDate: string, endDate: string) => ({ id, kind: 'buffer', title: 'Ferien', startDate, endDate }) as TeacherCoursePlanBlock
const milestone = (id: string, date: string, goalIds?: string[]) => ({ id, kind: 'milestone', title: 'Klausur', date, ...(goalIds ? { goalIds } : {}) }) as TeacherCoursePlanBlock

{ // What a section is for the teacher, whether it names one topic, several or none.
  assert.deepEqual([learning('a', '2027-01-04', '2027-01-08'), buffer('b', '2027-01-11', '2027-01-15'), milestone('c', '2027-01-18', ['x']), milestone('d', '2027-01-19')].map(planBlockKind), ['learning', 'buffer', 'focus', 'date'])
  assert.deepEqual(planBlockGoalIds(learning('a', '2027-01-04', '2027-01-08')), ['a-topic'])
  assert.deepEqual(planBlockGoalIds(learning('a', '2027-01-04', '2027-01-08', { goalIds: ['x', 'y'] })), ['x', 'y'], 'an explicit list counts instead of the single topic')
  assert.deepEqual(planBlockGoalIds(buffer('b', '2027-01-11', '2027-01-15')), [])
  assert.deepEqual(planBlockDates(milestone('d', '2027-01-19')), { start: '2027-01-19', end: '2027-01-19' })
  const mixed = [milestone('d', '2027-01-19'), buffer('b', '2027-01-04', '2027-01-08'), learning('a', '2027-01-04', '2027-01-08')]
  assert.deepEqual(inPlanOrder(mixed).map(({ id }) => id), ['a', 'b', 'd'])
  assert.deepEqual(mixed.map(({ id }) => id), ['d', 'b', 'a'], 'the plan itself keeps its order')
}

{ // Dates as a teacher would write them. Whoever reads the plan knows the year, unless it is another one.
  const dates = (start: string, end: string, language: 'de' | 'en' = 'de') => formatPlanDates(start, end, '2027-01-02', language).replace(/\s+/gu, ' ')
  assert.equal(dates('2027-01-11', '2027-02-10'), '11. Jan. – 10. Feb.')
  assert.equal(dates('2027-01-11', '2027-01-22'), '11.–22. Jan.')
  assert.equal(dates('2027-01-19', '2027-01-19'), '19. Jan.')
  assert.match(dates('2026-12-14', '2027-01-15'), /2026.*2027/u)
  assert.match(dates('2028-01-10', '2028-01-14'), /2028/u)
  assert.match(dates('2027-01-11', '2027-02-10', 'en'), /^11 Jan – 10 Feb$/u)
  assert.equal(dates('2027-02-10', '2027-01-11'), '2027-02-10 – 2027-01-11', 'a period that runs backwards is shown as it is written')
}

{ // The axis: today is on it, the sections lie where their days are, and it stays readable.
  const rows = [{ start: '2027-01-11', end: '2027-01-22' }, { start: '2027-02-01', end: '2027-02-26' }]
  const scale = planScale(rows, '2027-01-15', 'de')!
  assert(scale.at('2027-01-11') > 0 && scale.at('2027-01-11') + scale.width('2027-01-11', '2027-01-22') < scale.at('2027-02-01'))
  assert(scale.at('2027-02-01') + scale.width('2027-02-01', '2027-02-26') < 100)
  assert(Math.abs(scale.width('2027-01-11', '2027-01-22') / scale.width('2027-02-01', '2027-02-26') - 12 / 26) < 1e-9, 'a day is as wide everywhere')
  assert(scale.today! > scale.at('2027-01-15') && scale.today! < scale.at('2027-01-16'))
  assert(scale.ticks.every(({ label }) => /^\d+\.\d+\.$/u.test(label)), 'a short plan has weeks')
  const year = planScale([{ start: '2026-08-17', end: '2027-07-16' }], '2027-01-15', 'de')!
  assert(year.ticks.length <= 7 && year.ticks.length > 3)
  assert(year.ticks.every(({ at }, index) => index === 0 || at > year.ticks[index - 1].at))
  assert.match(planScale([{ start: '2026-11-02', end: '2027-03-26' }], '2027-01-15', 'de')!.ticks.map(({ label }) => label).join(' '), /Jan 2027/u, 'the year stands where it begins')
  // A plan for next year does not shrink to a line because of today.
  const later = planScale([{ start: '2028-01-10', end: '2028-01-21' }], '2027-01-15', 'de')!
  assert.equal(later.today, undefined)
  assert(later.width('2028-01-10', '2028-01-21') > 50)
  assert.equal(planScale([], '2027-01-15', 'de'), null)
  assert.equal(planScale([{ start: 'soon', end: 'later' }], '2027-01-15', 'de'), null)
}

{ // A new section follows the last one and takes as long as this plan has needed for as many goals.
  const saturday = '2027-01-02', goals = (count: number, planned: Record<string, number>) => ({ count, of: (id: string) => planned[id] ?? 0 })
  assert.deepEqual(proposePlanDates([], saturday), { start: '2027-01-04', end: '2027-01-15' }, 'the first section begins on the next weekday and has two weeks')
  const plan = [learning('a', '2027-01-04', '2027-01-15')]
  assert.deepEqual(proposePlanDates(plan, saturday), { start: '2027-01-18', end: '2027-01-29' })
  // Ten goals in two weeks: fifteen need three.
  assert.deepEqual(proposePlanDates(plan, saturday, goals(15, { a: 10 })), { start: '2027-01-18', end: '2027-02-05' })
  assert.deepEqual(proposePlanDates(plan, saturday, goals(1, { a: 10 })), { start: '2027-01-18', end: '2027-01-22' }, 'never less than a week')
  assert.deepEqual(proposePlanDates(plan, saturday, goals(3, { a: 1 })), { start: '2027-01-18', end: '2027-01-29' }, 'a few goals tell no pace')
  assert.equal(proposePlanDates(plan, saturday, goals(400, { a: 10 })).end, '2027-04-09', 'and never more than twelve weeks')
  // A buffer moves the next section, a date and a paused section do not.
  const mixed = [...plan, buffer('b', '2027-01-18', '2027-01-22'), milestone('c', '2027-03-01'), learning('d', '2027-02-01', '2027-02-26', { active: false })]
  assert.equal(proposePlanDates(mixed, saturday).start, '2027-01-25')
  assert.equal(proposePlanDates(plan, '2027-02-10').start, '2027-02-10', 'nobody plans the past')
}

{ // What is not planned yet, by the parts of the course. Every topic can be planned as it stands there.
  const goal = (id: string, contains: string[] = [], title = id) => ({ id, title, contains, type: contains.length ? 'cluster' : 'atomic', requires: [] }) as unknown as UiGoal
  const goals = new Map([goal('course', ['q1', 'q2']), goal('q1', ['field', 'current'], 'Q1'), goal('q2', ['waves'], 'Q2'),
    goal('field', ['f1', 'f2']), goal('current', ['c1', 'c2']), goal('waves', ['w1', 'w2']), ...['f1', 'f2', 'c1', 'c2', 'w1', 'w2'].map(id => goal(id))].map(entry => [entry.id, entry]))
  const plannable = new Set(['f1', 'f2', 'c1', 'c2', 'w1', 'w2']), open = (...planned: string[]) => openPlanTopics(goals, undefined, plannable, new Set(planned)).map(({ title, topics }) => [title, ...topics.map(({ id, count }) => `${id} ${count}`)])
  assert.deepEqual(open(), [['Q1', 'field 2', 'current 2'], ['Q2', 'waves 2']])
  assert.deepEqual(open('f1', 'f2', 'w1'), [['Q1', 'current 2'], ['Q2', 'waves 1']])
  assert.deepEqual(open(...plannable), [])
  // A goal that the course only needs as a preparation is nothing to plan.
  assert.deepEqual(openPlanTopics(goals, undefined, new Set(['f1', 'f2']), new Set()).map(({ topics }) => topics.map(({ id, count }) => `${id} ${count}`)), [['field 2']])
  // A topic that is planned in part gives way to what is missing below it.
  const deeper = new Map([...goals, ['field', goal('field', ['static', 'moving'])], ['static', goal('static', ['f1'])], ['moving', goal('moving', ['f2'])]] as [string, UiGoal][])
  assert.deepEqual(openPlanTopics(deeper, undefined, plannable, new Set(['f1'])).map(({ topics }) => topics.map(({ id }) => id)), [['moving', 'current'], ['waves']])
}

{ // What a section says about its size, in both languages.
  const de = getCoursePlanCopy('de', 'Mia'), en = getCoursePlanCopy('en', 'Mia')
  assert.match(de.pace(10, 12), /^12 Lernziele in 10 Werktagen, also etwa 6 pro Woche/u)
  assert.match(de.pace(1, 1), /^1 Lernziel in 1 Werktag/u)
  assert.match(de.pace(30, 2), /weniger als eines pro Woche/u)
  assert.equal(de.pace(5, 0), '5 Werktage')
  assert.match(en.pace(10, 12), /^12 learning goals in 10 weekdays, about 6 a week/u)
  assert.equal(de.focusSize(3, 1), '3 Lernziele · 1 Aufgabe')
  assert.equal(de.focusSize(0, 2), '2 Aufgaben', 'a focus of tasks says nothing about goals')
  assert.equal(de.focusSize(0, 0), '0 Lernziele')
  assert.equal(en.focusSize(1, 0), '1 learning goal')
}

console.log('coursePlanRows tests passed')
