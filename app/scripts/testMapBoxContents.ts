import assert from 'node:assert/strict'
import { boardBoxContents } from '../src/components/learningUnitMap/boxContents'
import { OVERVIEW_BOX_LIMIT } from '../src/components/learningUnitMap/layoutTypes'
import type { LearningMapEntry, LearningMapFixture } from '../src/components/learningUnitMap/types'
import { goalMapPicture } from '../src/utils/goalMapPicture'
import type { ResourceLink } from '../src/landscapeTypes'

const entry = (id: string, kind: LearningMapEntry['kind'], children: string[] = [], more: Partial<LearningMapEntry> = {}): LearningMapEntry =>
  ({ id, title: id, description: '', kind, children, requires: [], position: { x: 0, y: 0 }, ...more })
const fixture = (...entries: LearningMapEntry[]): LearningMapFixture =>
  ({ rootId: 'root', title: 'root', entries: Object.fromEntries(entries.map(item => [item.id, item])) }) as LearningMapFixture
const picture = (id: string) => /^goal/u.test(id) ? `/${id}.webp` : undefined

// A course: two half-years with building blocks, and an entry that keeps to its sign.
const course = fixture(
  entry('root', 'cluster', ['start', 'first', 'second']),
  entry('start', 'goal', [], { preparation: true } as Partial<LearningMapEntry>),
  entry('first', 'unit', ['question', 'block-a', 'block-b'], { orientationGoalId: 'question' } as Partial<LearningMapEntry>),
  entry('second', 'unit', ['block-c']),
  entry('question', 'goal'),
  entry('block-a', 'unit', ['goal-1', 'goal-2']), entry('block-b', 'unit', ['goal-3']), entry('block-c', 'unit', ['goal-1', 'goal-4']),
  ...['goal-1', 'goal-2', 'goal-3', 'goal-4'].map(id => entry(id, 'goal')),
)
const top = boardBoxContents(course, 'root', picture)
assert.deepEqual(top.get('first'), { picture: '/goal-1.webp', topics: ['block-a', 'block-b'] }, 'a half-year names its building blocks, not its question')
assert.deepEqual(top.get('second'), { picture: '/goal-4.webp', topics: ['block-c'] }, 'no two boxes of a board show the same picture while another one is there')
assert.deepEqual(top.get('start'), { picture: undefined, topics: [] }, 'an entry into the course keeps to its sign')

// One level below, the title of a building block already says what it is about.
const half = boardBoxContents(course, 'first', picture)
assert.deepEqual(half.get('block-a'), { picture: '/goal-1.webp', topics: [] })
assert.deepEqual(boardBoxContents(course, 'block-a', picture).get('goal-2'), { picture: '/goal-2.webp', topics: [] }, 'a goal shows its own picture')

const many = Array.from({ length: OVERVIEW_BOX_LIMIT + 1 }, (_, index) => `goal-${index}`)
assert.equal(boardBoxContents(fixture(entry('root', 'cluster', many), ...many.map(id => entry(id, 'goal'))), 'root', picture).size, 0,
  'a board that is not read at a glance stays plain')

const link = (more: Partial<ResourceLink>) => ({ type: 'goal-visualization', resourceType: 'image', role: 'primary',
  url: '/assets/goal-visualizations/physik/a/a.m9.png', ...more }) as ResourceLink
assert.equal(goalMapPicture([link({})], 'de'), '/assets/map-pictures/physik/a/a.m9.webp')
assert.equal(goalMapPicture([link({})], 'en'), undefined, 'the English map shows no German picture')
assert.equal(goalMapPicture([link({ urlEn: '/assets/goal-visualizations/physik/a/a.en.png' })], 'en'), undefined, 'nor an English one without its review')
assert.equal(goalMapPicture([link({ urlEn: '/assets/goal-visualizations/physik/a/a.en.png', reviewStatusEn: 'approved' })], 'en'), '/assets/map-pictures/physik/a/a.en.webp')
assert.equal(goalMapPicture([link({ url: '/assets/goal-visualizations/physik/a/a.svg' })], 'de'), undefined, 'a line drawing says too little at this size')
assert.equal(goalMapPicture(undefined, 'de'), undefined)
console.log('The boxes of a board show what they hold, each with a picture of its own.')
