import assert from 'node:assert/strict'
import { nextWishStep, type CourseWish } from '../../src/utils/courseWish'
import { CANONICAL_GYMNASIUM_ROOT_ID as ROOT } from '../../src/utils/curriculumDisplay'
import type { PersonalizationOption, PersonalizationPlan } from '../../src/utils/personalCurriculumEditorApi'

type Given = { groupId: string; selectedOptions: PersonalizationOption[] }
export const MATHS = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', PHYSICS = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a', BIOLOGY = '08a43a1b-d97e-522c-9dfa-c950a493364e', ECONOMICS = '605bdaf6-32d5-56fd-8d92-5a80c2fd2901'
/** The subjects of this backend in its order. */
const SUBJECTS = [MATHS, PHYSICS, BIOLOGY, ECONOMICS]
const NAMES: Record<string, string> = { [MATHS]: 'Mathematik', [PHYSICS]: 'Physik', [BIOLOGY]: 'Biologie', [ECONOMICS]: 'Wirtschaftswissenschaften' }
const option = (groupId: string, answer: string, extra: Partial<PersonalizationOption> = {}): PersonalizationOption => ({
  optionId: `${groupId}:${extra.landscapeId ?? ''}:${answer}`, stageId: groupId, groupId, groupInstanceId: groupId, landscapeId: ROOT, landscapeLabel: 'Gymnasium (Deutschland)',
  filterId: null, filterLabel: null, scopeKey: null, scopeValue: null, scopeLabel: null, kind: 'VALUE', ...extra })
const scope = (groupId: string, answer: string) => option(groupId, answer, { kind: 'SCOPE_VALUE', scopeKey: groupId, scopeValue: answer, scopeLabel: answer })
const place = ({ landscapeId }: PersonalizationOption) => SUBJECTS.indexOf(landscapeId ?? '')
const named = ({ groupId, selectedOptions }: Given) => ({ stageId: groupId, stageLabel: groupId, groupId, groupLabel: groupId, groupInstanceId: groupId, selectedOptions })
/** The Länder of this backend and the ways to the Abitur that they have. */
export const durations: Record<string, string[]> = { 'DE-HE': ['G8', 'G9'], 'DE-NW': ['G9'], 'DE-SL': ['G9'], 'DE-BW': [] }

/** The plan of a curriculum that asks for nothing, as the real server answers it for everything but the Gymnasium. */
export const completePlan = (): PersonalizationPlan => ({ stage: 'COMPLETE', stageId: null, stageLabel: null, groupId: null, groupLabel: null, groupInstanceId: null, minSelections: 0, maxSelections: 0, selectedCount: 0,
  options: [], displayOptions: [], navigationOptions: [], currentSelectedOptions: [], currentRewindId: null, completedDecisions: [], preservedDecisions: [], pendingDecisions: [],
  canReopenMigratedPersonalization: false, problemCode: null })

/**
 * A backend in small: it asks the questions of the Gymnasium in its own order and reopens one with everything that depends on it. So
 * the stage stays when an earlier answer changes, and a level stays when that of another subject does, as in the real one.
 */
export class CourseBackend {
  /** With `asksMore` the last question is one that only the general editor knows. */
  private readonly asksMore: boolean
  constructor(asksMore = false) { this.asksMore = asksMore }
  /** A setup of an earlier version: it counts as complete, and only the general editor can open it. */
  legacy = false
  given: Given[] = []; selected: PersonalizationOption[] = []; keptStage: Given | null = null; calls: string[] = []
  private answerOf(groupId: string) { return this.given.find(entry => entry.groupId === groupId)?.selectedOptions[0] }
  private open(): { groupId: string; options: PersonalizationOption[] } | null {
    const land = this.answerOf('jurisdiction')?.filterId
    if (!land) return { groupId: 'jurisdiction', options: Object.keys(durations).map(id => option('jurisdiction', id, { filterId: id, filterLabel: id })) }
    if (durations[land].length && !this.answerOf('durationModel')) return { groupId: 'durationModel', options: durations[land].map(value => scope('durationModel', value)) }
    if (!this.answerOf('stage') && this.keptStage) { this.given.push(this.keptStage); this.keptStage = null }
    if (!this.answerOf('stage')) return { groupId: 'stage', options: ['SekI', 'SekII', 'CrossStage'].map(value => scope('stage', value)) }
    const upper = this.answerOf('stage')?.scopeValue !== 'SekI'
    if (!this.answerOf('subject')) {
      const offered = SUBJECTS.filter(id => !(id === BIOLOGY && land === 'DE-SL' && upper) && !this.selected.some(entry => entry.landscapeId === id))
      return { groupId: 'subject', options: [...offered.map(id => option('subject', id, { landscapeId: id, landscapeLabel: NAMES[id] })),
        ...(this.selected.length ? [option('subject', 'finish', { kind: 'COMPLETE_GROUP', landscapeId: null, landscapeLabel: null })] : [])] }
    }
    const subjects = this.given.find(({ groupId }) => groupId === 'subject')?.selectedOptions ?? []
    const next = upper ? subjects.find(({ landscapeId }) => !this.given.some(({ groupId, selectedOptions }) => groupId === 'subjectProfile' && selectedOptions[0].landscapeId === landscapeId)) : undefined
    return next ? { groupId: 'subjectProfile', options: ['GK', 'LK', 'GK+LK'].map(id => option('subjectProfile', id, { landscapeId: next.landscapeId, landscapeLabel: next.landscapeLabel, filterId: id, filterLabel: id })) }
      : this.asksMore && !this.answerOf('extensionScope') ? { groupId: 'extensionScope', options: ['Ohne Erweiterung', 'Mit Erweiterung'].map(value => scope('extensionScope', value)) } : null
  }
  /** Every question that was asked with all its answers, as the real plan carries them. */
  private asked: PersonalizationOption[] = []
  plan(): PersonalizationPlan {
    const open = this.open()
    const given = new Set([...this.given.map(({ groupId }) => groupId), open?.groupId])
    // The levels behind the one that is asked wait for their turn.
    const isWaiting = ({ groupId, selectedOptions }: Given) => groupId === 'subjectProfile' && open?.groupId === groupId && place(selectedOptions[0]) > place(open.options[0])
    const preserved = [...this.keptStage ? [this.keptStage] : [], ...this.given.filter(isWaiting)]
    this.asked = [...this.asked.filter(({ groupId }) => given.has(groupId ?? '')), ...open?.options.filter(({ kind }) => kind !== 'COMPLETE_GROUP') ?? []]
    return { stage: open ? 'SELECTION' : 'COMPLETE', stageId: open?.groupId ?? null, stageLabel: open?.groupId ?? null, groupId: open?.groupId ?? null, groupLabel: open?.groupId ?? null,
      groupInstanceId: open?.groupId ?? null, minSelections: open ? 1 : 0, maxSelections: open?.groupId === 'subject' ? 20 : open ? 1 : 0, selectedCount: this.selected.length,
      options: open?.options ?? [], displayOptions: open?.options ?? [], navigationOptions: this.asked, currentSelectedOptions: this.selected, currentRewindId: open ? `rewind-${open.groupId}` : null,
      completedDecisions: this.given.flatMap((entry, index) => isWaiting(entry) ? [] : { rewindId: `${entry.groupId}#${index}`, ...named(entry) }),
      preservedDecisions: preserved.map(named),
      pendingDecisions: [], canReopenMigratedPersonalization: this.legacy, problemCode: null }
  }
  answer(optionId: string) {
    const open = this.open(), chosen = open?.options.find(entry => entry.optionId === optionId)
    assert(open && chosen, `the page may only send an offered answer: ${optionId}`)
    this.calls.push(chosen.kind === 'COMPLETE_GROUP' ? 'finish' : `${open.groupId}=${chosen.scopeValue ?? chosen.filterId ?? NAMES[chosen.landscapeId ?? '']}`)
    if (open.groupId === 'subject' && chosen.kind !== 'COMPLETE_GROUP') { this.selected = [...this.selected, chosen].sort((one, other) => place(one) - place(other)); return }
    this.given.push({ groupId: open.groupId, selectedOptions: open.groupId === 'subject' ? this.selected : [chosen] }); this.selected = []
    const levels = this.given.filter(({ groupId }) => groupId === 'subjectProfile').sort((one, other) => place(one.selectedOptions[0]) - place(other.selectedOptions[0]))
    this.given = this.given.map(entry => entry.groupId === 'subjectProfile' ? levels.shift()! : entry)
  }
  reopen(rewindId: string) {
    this.calls.push(`reopen ${rewindId.replace(/#.*/u, '')}`); this.selected = []
    if (rewindId.startsWith('rewind-')) return
    const index = Number(rewindId.split('#')[1])
    if (this.given[index].groupId === 'subjectProfile') {
      // Only the last question depends on a level.
      this.given = this.given.filter((entry, at) => at !== index && entry.groupId !== 'extensionScope')
      return
    }
    const removed = this.given.splice(index)
    const stage = removed.find(({ groupId }) => groupId === 'stage')
    if (stage && removed[0] !== stage) this.keptStage = stage
  }
}

/** Follows the wish until the page would ask the learner. */
export function follow(backend: CourseBackend, wish: CourseWish, seen: () => void = () => undefined): CourseWish {
  for (let round = 0; round < 30; round++) {
    const step = nextWishStep(backend.plan(), wish)
    if (!step) return wish
    if (step.kind === 'reopen') backend.reopen(step.rewindId)
    else backend.answer(step.optionId)
    seen()
  }
  throw new Error(`the page and the backend never agree: ${backend.calls.join(', ')}`)
}
