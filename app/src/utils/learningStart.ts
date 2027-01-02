import type { PersonalizationPlan } from './personalCurriculumEditorApi'
import { courseQuestion, pageQuestion, questionOptions, type CourseQuestionId, type CourseWish, type PageQuestion } from './courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID } from './curriculumDisplay'

/** A screen of the way into learning. Each one asks one question. */
export type LearningStartView = 'terms' | 'opening' | 'unopened' | 'closed' | 'id' | 'courses' | PageQuestion | CourseQuestionId | 'working' | 'editor' | 'key' | 'start'

/**
 * What an entry of the browser history says. Every answer adds an entry, so the back button of the browser leads to the
 * question before. Going back only shows: nothing is created or stored until the learner answers again.
 */
export interface LearningStartEntry {
  /** What the learner has said before this screen. */
  wish?: CourseWish
  /** What the learner has answered here. It is marked when the way leads back. */
  given?: CourseWish
  /** Whose answers these are, see `answersOf`. Without it nobody had an ID yet. */
  of?: string
  /** The screen, as far as it does not follow from the state of the setup. */
  view?: LearningStartView
  /** The subject whose course is asked for. */
  subjectId?: string
  /** The learner has asked for a new ID. So it comes first, and the course after it. */
  idFirst?: true
  /** How many screens of SkillPilot lie behind this one. */
  depth?: number
}

/**
 * The mark of a learner's answers. It tells them from the answers of another learner, and from those that the same learner gave
 * before the stored course has changed. The ID itself does not belong into the history of the browser.
 */
export function answersOf(skillpilotId: string, storedCourse?: CourseWish): string {
  let hash = 0x811c9dc5
  for (const character of `${skillpilotId} ${JSON.stringify(storedCourse ?? null)}`) hash = Math.imul(hash ^ character.charCodeAt(0), 0x01000193)
  return (hash >>> 0).toString(36)
}

const STATE_KEY = 'learningStart'
export const toHistoryState = (entry: LearningStartEntry) => ({ [STATE_KEY]: entry })
export const readHistoryState = (state: unknown): LearningStartEntry =>
  (state as { [STATE_KEY]?: LearningStartEntry } | null)?.[STATE_KEY] ?? {}

/** The last answer until the server has taken it. */
export interface WaitingAnswer {
  /** With `seen` it says how the last call has left the stored course. What differs from that later was decided elsewhere. */
  wish: CourseWish
  /** Whose answer it is, see `answersOf`. Somebody without an ID gets one first. */
  of?: string
  /** The curriculum that was selected at the last call. */
  selected?: string
  /** It had waited before its curriculum was selected. So it is still an older one when the page reads the stored course. */
  hasWaited?: boolean
}

const WAITING_KEY = 'skillpilot_waiting_answer'
/** The answer that waits in this tab. The history cannot hold it: an entry that somebody has left would be given again one day. */
export function readWaitingAnswer(): WaitingAnswer | undefined {
  try {
    const answer = JSON.parse(sessionStorage.getItem(WAITING_KEY) ?? 'null') as WaitingAnswer | null
    return answer?.of && answer.wish.curriculumId ? answer : undefined
  } catch {
    return undefined
  }
}
export function keepWaitingAnswer(answer: WaitingAnswer | undefined) {
  try {
    if (answer?.of) sessionStorage.setItem(WAITING_KEY, JSON.stringify(answer))
    else sessionStorage.removeItem(WAITING_KEY)
  } catch {
    // Without browser storage it waits as long as the page.
  }
}

export interface LearningStartSituation {
  entry: LearningStartEntry
  /** The answers of the entry belong to this learner and to the course that is stored now. */
  counts: boolean
  /** The questions that change the stored course. They are shown again even when the answers of the entry do not count. */
  changeable: readonly LearningStartView[]
  /** The answers of the entry, or the course that the address brings along. */
  wish: CourseWish | undefined
  termsAccepted: boolean
  /** A known access is being opened without a click. */
  opening: boolean
  /** The server could not say whether it knows the ID, so it has to be asked again. */
  unopened: boolean
  /** An ID stands in the field. */
  hasId: boolean
  /** There is an ID that the screen with the key can show. */
  hasKey: boolean
  /** The server knows this ID. */
  confirmed: boolean
  /** It is new, and the learner has not gone on from the screen that shows it. */
  unseen: boolean
  /** The stored curriculum of the confirmed learner. */
  curriculumId: string
  plan: PersonalizationPlan | null
  planFailed: boolean
  /** The server has not said yet what else the learner has set up. */
  othersOpen: boolean
  /** The server keeps this ID for reading only, because its curriculum belongs to an earlier version. */
  closed: boolean
  /** Calls are running that bring the stored course to the learner's answers. */
  working: boolean
  /** … and no question can follow them. */
  settled: boolean
}

/** Questions whose answers only the backend knows. */
const isPlanQuestion = (view: LearningStartView): view is 'durationModel' | 'subject' | 'subjectProfile' => ['durationModel', 'subject', 'subjectProfile'].includes(view)

/** The stored curriculum has left the catalogue, so the learner chooses again. */
export const isCurriculumGone = (plan: PersonalizationPlan | null) => plan?.problemCode === 'personalization-root-unknown'

export function learningStartView(situation: LearningStartSituation): LearningStartView {
  const view = nextView(situation)
  // The first page shows what the learner has at the Gymnasium, also while another curriculum is selected.
  return view === 'courses' && situation.othersOpen ? 'opening' : view
}

function nextView({
  entry, counts, changeable, wish, termsAccepted, opening, unopened, hasId, hasKey, confirmed, unseen, curriculumId, plan, planFailed, closed, working, settled,
}: LearningStartSituation): LearningStartView {
  if (!termsAccepted) return 'terms'
  if (opening) return 'opening'
  const { view } = entry
  // A new ID is the way out of an ID that can only be read, so its key is shown there, too.
  if (view === 'key' && hasKey) return view
  if (closed && view !== 'id') return 'closed'
  // Nothing is asked as long as it is open whose answer it would be. The first page has the field for the ID itself.
  if (unopened && view !== 'id') return view === 'courses' || (!view && !wish) ? 'courses' : 'unopened'
  if (view && view !== 'key') {
    // The stored course is known before a question about it is shown, so nobody changes a setup unseen.
    if (view !== 'id' && confirmed && curriculumId && !plan && !planFailed && !working) return 'opening'
    // An earlier question is shown again only with its answers.
    if (isPlanQuestion(view) ? questionOptions(plan, view, entry.subjectId).length : view === 'id' || counts || changeable.includes(view)) return view
  }
  const ready = unseen ? 'key' : 'start'
  if (working) return settled ? ready : 'working'
  if (!confirmed || !curriculumId) {
    // The first page has a field for an ID, too.
    if (!wish) return 'courses'
    if (!confirmed && hasId) return 'id'
    // Everything is answered, but nothing has been created: the last answer creates it.
    return pageQuestion(wish) ?? (wish.curriculumId === CANONICAL_GYMNASIUM_ROOT_ID ? 'jurisdiction' : 'courses')
  }
  if (planFailed) return 'editor'
  if (!plan) return 'opening'
  if (isCurriculumGone(plan)) return 'courses'
  return plan.stage === 'COMPLETE' ? ready : courseQuestion(plan) ?? 'editor'
}

/** Screens that the way back finds again. The others follow from the state of the setup. */
export const isQuestionView = (view: LearningStartView) => ['id', 'courses', 'level', 'stage', 'levels', 'jurisdiction', 'editor', 'key'].includes(view) || isPlanQuestion(view)
