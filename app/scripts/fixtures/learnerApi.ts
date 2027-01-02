import type { TrainerClassCurriculumConfig } from '../../src/trainerTypes'
import type { CourseWish } from '../../src/utils/courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID as ROOT } from '../../src/utils/curriculumDisplay'
import { completePlan, CourseBackend, follow } from './courseBackend'

export interface TestLearner {
  course: CourseBackend
  curriculum?: string
  /** What the curriculum consists of, when it is not the Gymnasium. */
  parts?: readonly string[]
  /** Learning goals that are done and all that belong to the subject. */
  progress: [done: number, all: number]
  /** The subjects as a page reads them that only looks at an ID. */
  personalCurriculum?: TrainerClassCurriculumConfig
  /** The learning focus, as long as it is not the whole course. */
  focus?: string[]
  /** Learning goals that are not in the course of this learner. */
  outside?: readonly string[]
}
type Answer = { status: number; body: string }
type Body = { curriculumId?: string; optionId?: string; rewindId?: string; goals?: string[] }
const WHOLE_COURSE = ['whole-course']

/** The calls about SkillPilot IDs, answered in memory. Every course is set up as by the real server. */
export function learnerApi() {
  const calls: { call: string; id: string; body?: Body }[] = [], learners = new Map<string, TestLearner>()
  let callsLeft = Infinity, created = 0
  const add = (id: string, learner: Partial<TestLearner> = {}): TestLearner => {
    const added = { course: new CourseBackend(), progress: [0, 30] as TestLearner['progress'], ...learner }
    learners.set(id, added)
    return added
  }
  const answer = (id: string, action: string, method: string, body: Body | undefined, query: URLSearchParams): unknown => {
    if (!id) {
      const skillpilotId = `id-${++created}`
      add(skillpilotId)
      return { state: { skillpilotId } }
    }
    const learner = learners.get(id)
    if (!learner) return 404
    const { course, curriculum } = learner, plan = () => curriculum && curriculum !== ROOT ? completePlan() : course.plan()
    if (!action) return { skillpilotId: id, selectedCurriculum: learner.curriculum ?? null, ...(learner.personalCurriculum ? { personalCurriculum: JSON.stringify({ personalCurriculum: learner.personalCurriculum }) } : {}) }
    if (action === 'curriculum' && method === 'PUT') { learner.curriculum = body?.curriculumId; return {} }
    if (action === 'planning-scope') {
      // Without a complete course nobody knows which learning goals belong to it, and another curriculum holds none of this subject.
      const subjectId = query.get('landscapeId') ?? '', isElsewhere = curriculum !== ROOT && ![curriculum, ...learner.parts ?? []].includes(subjectId)
      if (!curriculum || plan().stage !== 'COMPLETE' || isElsewhere) return 409
      const [done, all] = learner.progress, goals = Array.from({ length: all }, (_, index) => `goal-${index}`)
      return { curriculumId: curriculum, landscapeId: subjectId, scopeAtomicGoalIds: goals, openAtomicGoalIds: goals.slice(done), totalAtomicGoalCount: all, masteredAtomicGoalCount: done, capturedAt: '2027-01-02T12:00:00Z' }
    }
    if (action === 'planned') {
      if (method === 'PUT' && body?.goals?.some(goal => learner.outside?.includes(goal))) return 409
      if (method === 'PUT') learner.focus = body?.goals
      return { goals: plan().stage === 'COMPLETE' ? learner.focus ?? WHOLE_COURSE : [] }
    }
    // With every answer the whole course is the learning focus again.
    if (action !== 'personalization-plan') learner.focus = undefined
    if (action === 'personalization-options') course.answer(body?.optionId ?? '')
    if (action === 'personalization-rewind') course.reopen(body?.rewindId ?? '')
    return plan()
  }
  const respond = (url: string, method = 'GET', sent?: string | null): Answer => {
    const { pathname, searchParams } = new URL(url, 'http://server'), [, , , , id = '', action = ''] = pathname.split('/').map(decodeURIComponent)
    const body = sent ? JSON.parse(sent) as Body : undefined
    calls.push({ call: `${method} ${action ? `/${action}` : ''}`.trim(), id, ...(body ? { body } : {}) })
    const found = callsLeft-- > 0 ? answer(id, action, method, body, searchParams) : 503
    return typeof found === 'number' ? { status: found, body: '' } : { status: 200, body: JSON.stringify(found) }
  }
  return {
    calls, learners, add, respond,
    /** From then on every call fails. */
    failAfter: (number: number) => { callsLeft = number },
    /** For a test without a browser. */
    fetch: (async (input, { method, body } = {}) => {
      const { status, body: text } = respond(String(input), method, body as string | undefined)
      return new Response(text, { status, headers: { 'Content-Type': 'application/json' } })
    }) as typeof fetch,
  }
}

/** A SkillPilot ID with this course, as far as `wish` says it. */
export function courseFor(wish: CourseWish): Pick<TestLearner, 'course' | 'curriculum'> {
  const course = new CourseBackend()
  follow(course, wish)
  return { course, curriculum: wish.curriculumId }
}
