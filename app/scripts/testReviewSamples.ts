import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { reviewSamples, readReviewEntrance, reviewSignIn, reviewTokenKey, SampleError, type ReviewCase } from '../src/utils/reviewSample'
import { withVerifiedSampleDeletion } from './lib/reviewSampleCleanup'
import { orientationFindings } from './lib/reviewOrientation'

const recipes = JSON.parse(readFileSync(new URL('../../ai/openai plugin/skillpilot-coach/submission/review-recipes.json', import.meta.url), 'utf8'))
const exam: ReviewCase = { id: 'P4', title: 'Exam', preparedState: '', reviewPageDe: { title: 'Prüfung', preparedState: '' }, language: recipes.P4.language, recipe: recipes.P4 }
const { recipe } = exam
const spec = recipe.personalization!
const existing = randomUUID()
const ordinary = {
  skillpilot_id: existing,
  skillpilot_openai_mcp_eligibility_confirmed: existing,
  skillpilot_learner_landscape: 'ordinary-curriculum',
}

function fixture() {
  const values = new Map(Object.entries(ordinary))
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
    removeItem: (key: string) => { values.delete(key) },
  }
  const calls: string[] = []
  const choices = [
    { kind: 'VALUE', landscapeId: recipe.curriculumId, filterId: spec.jurisdiction },
    { kind: 'SCOPE_VALUE', scopeKey: 'durationModel', scopeValue: spec.durationModel },
    { kind: 'SCOPE_VALUE', scopeKey: 'stage', scopeValue: spec.stage },
    { kind: 'VALUE', landscapeId: spec.subjectId, filterId: null },
    { kind: 'COMPLETE_GROUP' },
    { kind: 'VALUE', landscapeId: spec.subjectId, filterId: spec.course },
  ]
  let next = 0
  let sample = ''
  let active: string | null = null
  let focus: string[] = []
  let fail = ''
  let failDeletion = false
  let off = false
  const token = randomUUID()
  const plan = () => ({
    stage: next >= choices.length ? 'COMPLETE' : 'SELECTION',
    options: next >= choices.length ? [] : [{ ...choices[next], optionId: 'opaque-' + next }],
    stageId: 'group', stageLabel: 'group', groupId: 'group', groupLabel: 'group', groupInstanceId: 'group',
    minSelections: 0, selectedCount: 0, maxSelections: 1, navigationOptions: [], pendingDecisions: [],
  })
  const fetcher: typeof fetch = async (input, init = {}) => {
    const path = String(input)
    const method = init.method ?? 'GET'
    const body = init.body && JSON.parse(String(init.body))
    const json = (data: unknown) => Response.json(data)
    if (path === '/api/ui/review/cases') {
      if (off) return new Response(null, { status: 404 })
      return new Headers(init.headers).get('Authorization') === 'Bearer ' + token
        ? json({ entranceId: 'example', cases: [exam] }) : new Response(null, { status: 401 })
    }
    if (path === '/api/ui/review/sign-in') return json({ token })
    if (path === '/api/ui/learners') {
      assert.equal(method, 'POST')
      assert.equal(body, undefined)
      calls.push('create')
      sample = randomUUID()
      next = 0
      active = null
      focus = []
      return json({ state: { skillpilotId: sample } })
    }
    assert(path.startsWith('/api/ui/learners/' + sample), 'only the newly returned id can be used')
    const suffix = path.slice(('/api/ui/learners/' + sample).length)
    calls.push(method + ' ' + suffix)
    if (suffix === fail && fail !== '') return new Response(null, { status: 500 })
    if (method === 'DELETE') {
      assert.deepEqual(body, { confirmationSkillpilotId: sample })
      return new Response(null, { status: failDeletion ? 500 : 204 })
    }
    if (suffix === '/curriculum') assert.deepEqual(body, { curriculumId: recipe.curriculumId })
    else if (suffix === '/preferences') assert.deepEqual(body, recipe.preferences)
    else if (suffix === '/personalization-plan') return json(plan())
    else if (suffix === '/personalization-options') {
      assert.equal(body.optionId, 'opaque-' + next++)
      return json(plan())
    } else if (suffix === '/scope') focus = body.goalIds
    else if (suffix === '/active-goal') active = body.goalId
    else if (suffix === '') return json({
      selectedCurriculum: recipe.curriculumId, activeGoalId: active, ...recipe.preferences,
      personalCurriculum: JSON.stringify({
        [recipe.curriculumId]: { filterId: spec.jurisdiction, durationModel: spec.durationModel, stage: spec.stage },
        [spec.subjectId]: { selected: true, filterId: spec.course },
      }),
    })
    else if (suffix === '/planned') return json({ goals: focus })
    else if (suffix === '/landscapes/' + recipe.curriculumId + '/closure?lang=de') return json([{
      landscapeId: spec.subjectId, title: 'Mathematik', goals: [
        { id: recipe.scopeGoalIds[0], title: 'Abiturprüfung Mathematik (GK)' },
        { id: recipe.activeGoalId, title: 'Das Algenwachstum' },
      ],
    }])
    else assert.fail('Unexpected request: ' + method + ' ' + suffix)
    return new Response(null, { status: 204 })
  }
  return { calls, storage, fetcher, failAt: (path: string) => { fail = path }, failDelete: (value: boolean) => { failDeletion = value }, disable: () => { off = true } }
}

{
  const { storage, fetcher, disable } = fixture()
  assert.deepEqual(await readReviewEntrance(storage, fetcher), { status: 'signed-out' })
  const result = await reviewSignIn(storage, randomUUID(), randomUUID(), fetcher)
  assert.equal(result, 'ok')
  assert.deepEqual(await readReviewEntrance(storage, fetcher), { status: 'signed-in', entranceId: 'example', cases: [exam] })
  disable()
  assert.deepEqual(await readReviewEntrance(storage, fetcher), { status: 'unavailable' })
  assert.equal(storage.getItem(reviewTokenKey), null)
}

{
  const { storage, fetcher, calls, failAt, failDelete } = fixture()
  const api = reviewSamples(storage, 'example', fetcher)
  const first = api.run('prepare', exam)
  assert.equal(api.run('prepare', exam), first)
  const readback = await first
  assert.deepEqual(readback, {
    subject: 'Mathematik', course: 'GK', focus: ['Abiturprüfung Mathematik (GK)'],
    goal: 'Das Algenwachstum', autoPilot: true,
  })
  const reads = ['GET ', 'GET /planned', 'GET /landscapes/' + recipe.curriculumId + '/closure?lang=de']
  assert.deepEqual(calls, ['create', 'PUT /curriculum', 'PUT /preferences', 'GET /personalization-plan',
    ...Array(6).fill('POST /personalization-options'), 'POST /scope', 'POST /active-goal', ...reads])

  assert.equal(reviewSamples(storage, 'another', fetcher).stored('P4'), null)
  const initialId = api.stored('P4')?.id
  calls.length = 0
  const reloaded = reviewSamples(storage, 'example', fetcher)
  assert.deepEqual(await reloaded.run('restore', exam), readback)
  assert.deepEqual(calls, reads)
  assert.equal(reloaded.stored('P4')?.id, initialId)
  calls.length = 0
  await reloaded.run('reset', exam)
  assert.deepEqual(calls.slice(0, 2), ['DELETE ', 'create'])
  assert.notEqual(reloaded.stored('P4')?.id, initialId)
  failAt('/preferences')
  await assert.rejects(reloaded.run('reset', exam), (error: unknown) => error instanceof SampleError && error.step === 'preferences' && !error.cleanupFailed)
  assert.equal(calls.at(-1), 'DELETE ')
  assert.equal(reloaded.stored('P4'), null)
  failDelete(true)
  await assert.rejects(reloaded.run('prepare', exam), (error: unknown) => error instanceof SampleError && error.cleanupFailed)
  assert.equal(reloaded.stored('P4')?.ready, false)
  failDelete(false)
  calls.length = 0
  assert.equal(await reviewSamples(storage, 'example', fetcher).run('restore', exam), null)
  assert.deepEqual(calls, ['DELETE '])
  for (const [key, value] of Object.entries(ordinary)) assert.equal(storage.getItem(key), value)
}

{
  const { storage, fetcher, calls } = fixture()
  const api = reviewSamples(storage, 'example', fetcher)
  const preparation = api.run('prepare', exam)
  await api.forget(['P4'])
  await assert.rejects(preparation, SampleError)
  assert.equal(calls.at(-1), 'DELETE ')
  assert.equal(reviewSamples(storage, 'example', fetcher).stored('P4'), null)
  for (const [key, value] of Object.entries(ordinary)) assert.equal(storage.getItem(key), value)
}
{
  const path = '/api/ui/learners/' + randomUUID()
  const calls: string[] = []
  const statuses = [502, 0, 204, 503, 404]
  const fetcher = withVerifiedSampleDeletion(async (input, init) => {
    assert.equal(input, path)
    calls.push(init?.method ?? 'GET')
    const status = statuses.shift()
    if (!status) throw new Error('interrupted')
    return new Response(null, { status })
  }, [0, 0, 0])
  assert.equal((await fetcher(path, { method: 'DELETE' })).status, 204)
  assert.deepEqual(calls, ['DELETE', 'DELETE', 'DELETE', 'GET', 'GET'])

  const missing = withVerifiedSampleDeletion(async () => new Response(null, { status: 404 }), [])
  assert.equal((await missing(path, { method: 'DELETE' })).status, 404)
  const retained = withVerifiedSampleDeletion(async (_, init) =>
    new Response(null, { status: init?.method === 'DELETE' ? 204 : 200 }), [0])
  await assert.rejects(retained(path, { method: 'DELETE' }), /verify sample deletion/)
  await assert.rejects(retained('/api/ui/learners', { method: 'DELETE' }), /Unexpected/)
  let attempts = 0
  const unavailable = withVerifiedSampleDeletion(async () => {
    attempts++
    return new Response(null, { status: 502 })
  }, [0])
  assert.equal((await unavailable('/api/ui/learners', { method: 'POST' })).status, 502)
  assert.equal(attempts, 1)
  await assert.rejects(unavailable(path, { method: 'DELETE' }), /verify sample deletion/)
  assert.equal(attempts, 3)
}
{
  const save = { tool: 'set_skillpilot_mastery' }
  const image = { tool: 'render_skillpilot_goal_visualization' }
  const closure = { turn: 'closure', calls: [save, image] }
  const early = { turn: 'continue', calls: [save, image] }
  assert.deepEqual(orientationFindings('P1', [closure]), [])
  assert.deepEqual(orientationFindings('P2', [{ turn: 'start', calls: [image] }, closure]), [])
  assert.match(orientationFindings('P1', [early])[0], /separate closure reply/)
  assert.match(orientationFindings('P2', [early, closure])[0], /separate closure reply/)
  assert.match(orientationFindings('P1', [{ turn: 'closure', calls: [image, save] }])[0], /before saving/)
  assert.match(orientationFindings('P1', [closure, closure])[0], /more than once/)
  assert.match(orientationFindings('P2', [closure])[0], /opening image/)
  assert.match(orientationFindings('P2', [{ turn: 'start', calls: [image] }, { turn: 'closure', calls: [save] }])[0], /successor image/)
  assert.deepEqual(orientationFindings('P4', [{ turn: 'submission', calls: [save] }]), [])
}
console.log('Review entrance, preparation, readback, retries, verified deletion, orientation, reload and storage isolation passed.')
