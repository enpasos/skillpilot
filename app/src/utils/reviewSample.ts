import type { OpenAiMcpEligibilityRuntime } from '../coachVariants/openAiMcp/providerEligibility'
import type { Language } from '../uiTypes'
import type { CompositionView, CompositionViewNode } from './authoring/compositionViewAuthoring'
import { deriveLearnerCompositionScope, isLearnerViewCandidate, learnerCompositionMatchQuery } from './compositionViewRuntime'
import { LearnerDataApiError, requestLearnerDeletion } from './learnerDataManagement'
import { applyPersonalizationOption, requestPersonalizationPlan } from './personalCurriculumEditorApi'

type ReviewStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
const prefix = 'skillpilot_review_'
export const reviewTokenKey = prefix + 'token'
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i

export interface ReviewRecipe {
  curriculumId: string
  personalization: null | { jurisdiction: string; durationModel: string; stage: string; subjectId: string; course: string }
  preferences: { autoPilot: boolean; learningStrategy: string; followLearningPlans: boolean; showGoalVisualizationsInChat: boolean }
  scopeGoalIds: string[]
  activeGoalId: string | null
}

export interface ReviewCase {
  id: string
  title: string
  preparedState: string
  reviewPageDe: { title: string; preparedState: string }
  language: Language
  recipe: ReviewRecipe
}

export type ReviewEntrance = { status: 'signed-out' | 'unavailable' } | { status: 'signed-in'; entranceId: string; cases: ReviewCase[] }

export async function readReviewEntrance(storage: ReviewStorage, fetcher: typeof fetch = fetch): Promise<ReviewEntrance> {
  const token = storage.getItem(reviewTokenKey)
  const response = await fetcher('/api/ui/review/cases', {
    headers: token ? { Authorization: 'Bearer ' + token } : {},
    cache: 'no-store', credentials: 'omit', redirect: 'error',
  })
  if (response.status === 401 || response.status === 404) {
    if (storage.getItem(reviewTokenKey) === token) storage.removeItem(reviewTokenKey)
    return { status: response.status === 401 ? 'signed-out' : 'unavailable' }
  }
  if (!response.ok) throw new Error('cases')
  const { entranceId, cases } = await response.json() as { entranceId: string; cases: ReviewCase[] }
  if (typeof entranceId !== 'string' || !entranceId || !Array.isArray(cases) || cases.length === 0) throw new Error('cases')
  return { status: 'signed-in', entranceId, cases }
}

export async function reviewSignIn(storage: ReviewStorage, username: string, password: string, fetcher: typeof fetch = fetch) {
  const response = await fetcher('/api/ui/review/sign-in', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }), credentials: 'omit', cache: 'no-store', redirect: 'error',
  })
  if (response.status === 401) return 'refused'
  if (response.status === 429) return 'limited'
  if (response.status === 404) return 'unavailable'
  if (!response.ok) throw new Error('sign-in')
  const { token } = await response.json() as { token: string }
  if (!token) throw new Error('sign-in')
  storage.setItem(reviewTokenKey, token)
  return 'ok'
}

export type SampleStep = 'create' | 'curriculum' | 'preferences' | 'personalize' | 'focus' | 'active' | 'read' | 'delete' | 'storage'

export class SampleError extends Error {
  readonly step: SampleStep
  readonly cleanupFailed: boolean
  constructor(step: SampleStep, cleanupFailed = false) {
    super(step)
    this.step = step
    this.cleanupFailed = cleanupFailed
  }
}

interface StoredSample { id: string; ready: boolean; eligibilityConfirmed?: true }
export interface ReviewSampleState {
  subject: string
  course: string
  focus: string[]
  goal: string | null
  autoPilot: boolean
}

async function applyChoices(id: string, recipe: ReviewRecipe, fetchImpl: typeof fetch) {
  const spec = recipe.personalization
  if (!spec) return
  const options = { apiBase: '', fetchImpl }
  let plan = await requestPersonalizationPlan(id, options)
  // Each selection uses the opaque option published by the current plan.
  const choices = [
    { kind: 'VALUE', landscapeId: recipe.curriculumId, filterId: spec.jurisdiction },
    { kind: 'SCOPE_VALUE', scopeKey: 'durationModel', scopeValue: spec.durationModel },
    { kind: 'SCOPE_VALUE', scopeKey: 'stage', scopeValue: spec.stage },
    { kind: 'VALUE', landscapeId: spec.subjectId, filterId: null },
    { kind: 'COMPLETE_GROUP' },
    { kind: 'VALUE', landscapeId: spec.subjectId, filterId: spec.course },
  ] as const
  const applied = new Set<number>()
  for (let step = 0; step < 16 && plan.stage !== 'COMPLETE'; step++) {
    let selection
    for (const [index, choice] of choices.entries()) {
      if (applied.has(index) && choice.kind !== 'COMPLETE_GROUP') continue
      selection = plan.options.find(option => Object.entries(choice).every(([key, value]) => option[key as keyof typeof option] === value))
      if (selection) {
        applied.add(index)
        break
      }
    }
    if (!selection) throw new SampleError('personalize')
    plan = await applyPersonalizationOption(id, selection.optionId, options)
  }
  if (plan.stage !== 'COMPLETE' || choices.some((choice, index) => choice.kind !== 'COMPLETE_GROUP' && !applied.has(index))) {
    throw new SampleError('personalize')
  }
}

interface CatalogLandscape { landscapeId: string; title: string; goals: { id: string; title: string }[] }

async function readState(id: string, item: ReviewCase, fetcher: typeof fetch, verify: boolean): Promise<ReviewSampleState> {
  const learner = '/api/ui/learners/' + encodeURIComponent(id)
  async function get<T>(path: string): Promise<T> {
    const response = await fetcher(path, { cache: 'no-store' })
    if (!response.ok) throw new SampleError('read')
    return response.json()
  }
  const [profile, planned] = await Promise.all([
    get<{ selectedCurriculum: string; personalCurriculum: string; activeGoalId?: string; autoPilot: boolean; followLearningPlans?: boolean; showGoalVisualizationsInChat: boolean }>(learner),
    get<{ goals: string[] }>(learner + '/planned'),
  ])
  const { recipe } = item
  const subjectId = recipe.personalization?.subjectId ?? profile.selectedCurriculum
  const scope = deriveLearnerCompositionScope({
    scopeEnabled: Boolean(recipe.personalization), landscapeId: subjectId,
    rootLandscapeId: profile.selectedCurriculum, learnerPersonalCurriculum: profile.personalCurriculum,
  })
  if (!Array.isArray(planned.goals) || typeof profile.autoPilot !== 'boolean'
    || profile.selectedCurriculum !== recipe.curriculumId
    || (recipe.personalization && !isLearnerViewCandidate(profile.personalCurriculum, subjectId, profile.selectedCurriculum))) {
    throw new SampleError('read')
  }
  if (verify && (profile.autoPilot !== recipe.preferences.autoPilot
    || Boolean(profile.followLearningPlans) !== recipe.preferences.followLearningPlans
    || profile.showGoalVisualizationsInChat !== recipe.preferences.showGoalVisualizationsInChat
    || (profile.activeGoalId ?? null) !== recipe.activeGoalId
    || scope?.courseProfile !== recipe.personalization?.course
    || (recipe.scopeGoalIds.length > 0 && (planned.goals.length !== recipe.scopeGoalIds.length
      || recipe.scopeGoalIds.some(goal => !planned.goals.includes(goal)))))) throw new SampleError('read')

  // Read labels in the case language so the same titles appear in the first chat.
  // The Cockpit's /state read would eagerly activate P1's first goal.
  const closure = await get<CatalogLandscape[]>(learner + '/landscapes/' + encodeURIComponent(profile.selectedCurriculum) + '/closure?lang=' + item.language)
  const subject = closure.find(landscape => landscape.landscapeId === subjectId)?.title
  if (!subject) throw new SampleError('read')
  const labels = new Map(closure.flatMap(landscape => landscape.goals.map(goal => [goal.id, goal.title] as const)))
  if (scope && planned.goals.some(goal => goal.startsWith('composition:'))) {
    const query = new URLSearchParams(learnerCompositionMatchQuery(scope))
    const view = await get<CompositionView>('/api/ui/composition-views/match?' + query)
    function addStructureLabels(nodes: CompositionViewNode[]) {
      for (const node of nodes) {
        if (node.kind !== 'structure') continue
        labels.set('composition:' + view.viewId + ':structure:' + node.id, node.label)
        addStructureLabels(node.children)
      }
    }
    addStructureLabels(view.rootNodes)
  }
  function title(goalId: string) {
    const label = labels.get(goalId)
    if (!label) throw new SampleError('read')
    return label
  }
  return {
    subject, course: scope?.courseProfile ?? '', focus: planned.goals.map(title),
    goal: profile.activeGoalId ? title(profile.activeGoalId) : null, autoPilot: profile.autoPilot,
  }
}

export function reviewSamples(storage: ReviewStorage, entranceId: string, fetcher: typeof fetch = fetch) {
  // A tab can retain one current sample for each case. Each key originates in
  // the authenticated list, and only the create response supplies its learner ID.
  const key = (caseId: string) => prefix + 'sample:' + encodeURIComponent(entranceId) + ':' + caseId
  let closed = false
  function stored(caseId: string): StoredSample | null {
    const raw = storage.getItem(key(caseId))
    if (!raw) return null
    const saved = JSON.parse(raw) as StoredSample
    if (!uuid.test(saved.id) || typeof saved.ready !== 'boolean') throw new SampleError('storage')
    return saved
  }
  async function remove(caseId: string, saved: StoredSample) {
    try {
      await requestLearnerDeletion(fetcher, '', saved.id)
    } catch (error) {
      if (!(error instanceof LearnerDataApiError && error.status === 404)) throw new SampleError('delete')
    }
    if (stored(caseId)?.id === saved.id) storage.removeItem(key(caseId))
  }
  const pending = new Map<string, Promise<ReviewSampleState | null>>()
  type Action = 'restore' | 'prepare' | 'reset' | 'delete'
  async function run(action: Action, item: ReviewCase): Promise<ReviewSampleState | null> {
    const saved = stored(item.id)
    if (saved && (action === 'delete' || action === 'reset' || !saved.ready)) await remove(item.id, saved)
    if (action === 'delete') return null
    if (saved?.ready && action !== 'reset') {
      try { return await readState(saved.id, item, fetcher, false) }
      catch { throw new SampleError('read') }
    }
    if (action === 'restore') return null

    let step: SampleStep = 'create'
    let created: StoredSample | undefined
    try {
      const response = await fetcher('/api/ui/learners', { method: 'POST' })
      if (!response.ok) throw new SampleError(step)
      const { state: newLearner } = await response.json() as { state: { skillpilotId: string } }
      if (!uuid.test(newLearner.skillpilotId)) throw new SampleError(step)
      created = { id: newLearner.skillpilotId, ready: false }
      step = 'storage'
      if (closed) throw new SampleError(step)
      storage.setItem(key(item.id), JSON.stringify(created))
      const id = created.id
      async function write(method: string, suffix: string, body: unknown) {
        const response = await fetcher('/api/ui/learners/' + encodeURIComponent(id) + suffix, {
          method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
        })
        if (!response.ok) throw new SampleError(step)
      }
      step = 'curriculum'
      await write('PUT', '/curriculum', { curriculumId: item.recipe.curriculumId })
      step = 'preferences'
      await write('PUT', '/preferences', item.recipe.preferences)
      step = 'personalize'
      await applyChoices(id, item.recipe, fetcher)
      if (item.recipe.scopeGoalIds.length) {
        step = 'focus'
        await write('POST', '/scope', { goalIds: item.recipe.scopeGoalIds })
      }
      if (item.recipe.activeGoalId) {
        step = 'active'
        await write('POST', '/active-goal', { goalId: item.recipe.activeGoalId })
      }
      step = 'read'
      const state = await readState(id, item, fetcher, true)
      step = 'storage'
      if (closed) throw new SampleError(step)
      storage.setItem(key(item.id), JSON.stringify({ ...created, ready: true }))
      return state
    } catch {
      if (created) {
        try { await remove(item.id, created) }
        catch { throw new SampleError(step, true) }
      }
      throw new SampleError(step)
    }
  }
  return {
    stored,
    eligibility(caseId: string, confirm: (question: string) => boolean): OpenAiMcpEligibilityRuntime {
      // The ordinary eligibility check remembers the confirmed ID. Keep that
      // confirmation on this tab's sample so deletion also clears it.
      return {
        confirm,
        sessionStorage: {
          getItem: () => {
            const sample = stored(caseId)
            return sample?.eligibilityConfirmed ? sample.id : null
          },
          setItem: (_key, id) => {
            const sample = stored(caseId)
            if (sample?.ready && sample.id === id) {
              storage.setItem(key(caseId), JSON.stringify({ ...sample, eligibilityConfirmed: true }))
            }
          },
        },
      }
    },
    async forget(caseIds: string[]) {
      closed = true
      for (const id of caseIds) storage.removeItem(key(id))
      await Promise.allSettled([...pending.values()])
    },
    run(action: Action, item: ReviewCase) {
      if (closed) return Promise.reject(new SampleError('storage'))
      const running = pending.get(item.id)
      if (running) return running
      const operation = run(action, item).finally(() => pending.delete(item.id))
      pending.set(item.id, operation)
      return operation
    },
  }
}
