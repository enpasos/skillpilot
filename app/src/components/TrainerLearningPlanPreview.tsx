import * as React from 'react'
import { LoaderCircle, RotateCw } from 'lucide-react'

import type { PreviewLearnerLearningPlansResponse } from '../learnerLearningPlanTypes'
import { previewLearnerLearningPlans } from '../utils/learnerLearningPlanApi'
import { berlinDateKey, formatLearnerLearningPlanDate, formatLearnerLearningPlanPeriod, millisecondsUntilNextBerlinDateBoundary } from '../utils/learnerLearningPlanReadModel'
import {
  loadTeacherLearningPlanActivation,
  teacherLearningPlanActivationRequest,
  teacherLearningPlanDraftsMatch,
  teacherLearningPlanSubjectsBlocked,
  type TeacherLearningPlanActivationSubject,
  type TeacherLearningPlanContext,
} from '../utils/teacherLearningPlanActivation'
import { getTrainerActivationCopy } from '../utils/trainerActivationCopy'

export const TrainerLearningPlanPreviewSummary = ({
  preview,
  language,
  compact = false,
}: {
  preview: PreviewLearnerLearningPlansResponse
  subjects: readonly TeacherLearningPlanActivationSubject[]
  language: 'de' | 'en'
  compact?: boolean
}) => {
  const de = language === 'de'
  const today = preview.days[0]
  const periodKey = (day: typeof today) => `${day.status.periodStart}/${day.status.periodEnd}`
  const seenPeriods = new Set([periodKey(today)])
  const upcomingPeriods = preview.days.filter((day) => {
    const key = periodKey(day)
    if (seenPeriods.has(key)) return false
    seenPeriods.add(key)
    return true
  })
  return <div className="tr-preview-summary" data-testid="trainer-learning-plan-preview-summary">
    {!compact && <p>{de
      ? 'Das steht im Lernplan, sobald der gespeicherte Entwurf gilt, berechnet wie im Cockpit. Die Vorschau aktiviert noch nichts.'
      : 'This is what the learning plan says once the saved draft applies, calculated as in the cockpit. The preview activates nothing yet.'}</p>}
    <h4>{de ? 'Heute' : 'Today'} · {formatLearnerLearningPlanDate(preview.asOf, language)}</h4>
    <p className="tr-preview-status" data-testid="trainer-learning-plan-status">{today.status.statusText}</p>
    {!compact && upcomingPeriods.length > 0 && <>
      <h4>{de ? 'Ausblick für die nächsten 7 Tage' : 'Outlook for the next 7 days'}</h4>
      <div className="tr-preview-table" tabIndex={0} role="region" aria-label={de ? 'Planvorschau' : 'Plan preview'}>
        <table>
          <thead><tr><th scope="col">{de ? 'Zeitraum' : 'Period'}</th><th scope="col">{de ? 'Planstatus nach Fach' : 'Plan status by subject'}</th></tr></thead>
          <tbody>
            {upcomingPeriods.map((day) => <tr key={day.date}>
              <th scope="row">{day.status.periodBasis === 'WEEK'
                ? formatLearnerLearningPlanPeriod(day.status.periodStart, day.status.periodEnd, language)
                : formatLearnerLearningPlanDate(day.date, language)}</th>
              <td>{day.status.statusText}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </>}
    {!compact && <p className="ls-note">{de
      ? 'Auch für die kommenden Tage zählt der heutige Lernstand. Was bis dahin geschafft wird und wie lange das Lernen dauert, sagt die Vorschau nicht voraus.'
      : 'Today’s learning state also counts for the coming days. The preview does not predict what will be achieved by then or how long learning takes.'}</p>}
  </div>
}

export interface TrainerLearningPlanPreviewProps extends TeacherLearningPlanContext {
  refreshToken: number
  hasUnsavedActiveDraft: boolean
}

export const TrainerLearningPlanPreview = ({
  classSession, learnerId, landscapeEntries, runtimeCatalogState, language,
  refreshToken, hasUnsavedActiveDraft,
}: TrainerLearningPlanPreviewProps) => {
  const [reloadToken, setReloadToken] = React.useState(0)
  const [result, setResult] = React.useState<{
    scope: unknown
    context: TeacherLearningPlanContext
    refreshToken: number
    reloadToken: number
    preview: PreviewLearnerLearningPlansResponse
    subjects: TeacherLearningPlanActivationSubject[]
  } | null>(null)
  const [failure, setFailure] = React.useState<{ scope: unknown; message: string } | null>(null)
  const context = React.useMemo(() => ({ classSession, learnerId, landscapeEntries, runtimeCatalogState, language }),
    [classSession, learnerId, landscapeEntries, runtimeCatalogState, language])
  const requestScope = React.useMemo(() => ({ context, refreshToken, reloadToken, hasUnsavedActiveDraft }),
    [context, refreshToken, reloadToken, hasUnsavedActiveDraft])
  React.useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => setReloadToken((value) => value + 1), millisecondsUntilNextBerlinDateBoundary())
    if (!hasUnsavedActiveDraft) {
      const asOf = berlinDateKey()
      void (async () => {
        const snapshot = await loadTeacherLearningPlanActivation(context, asOf, controller.signal)
        if (teacherLearningPlanSubjectsBlocked(snapshot.subjects)) throw new Error('blocked')
        const subjects = snapshot.subjects.filter((subject) => subject.copy !== null)
        if (!subjects.length) throw new Error('empty')
        const preview = await previewLearnerLearningPlans(learnerId,
          teacherLearningPlanActivationRequest(asOf, subjects), { signal: controller.signal, language })
        if (controller.signal.aborted) return
        if (asOf !== berlinDateKey() || !teacherLearningPlanDraftsMatch(snapshot.subjects)) throw new Error('changed')
        setResult({ scope: requestScope, context, refreshToken, reloadToken, preview, subjects })
      })().catch((cause) => {
        if (controller.signal.aborted) return
        setFailure({ scope: requestScope, message: cause instanceof Error ? cause.message : 'unavailable' })
      })
    }
    return () => { controller.abort(); window.clearTimeout(timer) }
  }, [context, hasUnsavedActiveDraft, language, learnerId, refreshToken, reloadToken, requestScope])
  const current = result?.scope === requestScope && result.context === context && result.refreshToken === refreshToken
    && result.reloadToken === reloadToken && !hasUnsavedActiveDraft && result.preview.asOf === berlinDateKey()
    ? result : null
  const error = failure?.scope === requestScope ? failure.message : ''
  const words = getTrainerActivationCopy(language, classSession.students[0]?.name || classSession.name)
  const failureText = error === 'empty' ? words.previewEmpty : error === 'blocked' ? words.previewBlocked : error === 'learning-plan-subject-scope-changed' ? words.previewScope : words.previewFailed
  return <section className="tr-preview ls-card" aria-labelledby="trainer-plan-preview-title" data-testid="trainer-learning-plan-preview">
    <header>
      <div><h3 id="trainer-plan-preview-title">{words.previewTitle}</h3><p>{words.previewOf}</p></div>
      <button type="button" className="ls-pill" disabled={hasUnsavedActiveDraft || (!current && !error)} onClick={() => setReloadToken((value) => value + 1)}><RotateCw size={16} aria-hidden="true" />{words.retry}</button>
    </header>
    {hasUnsavedActiveDraft ? <p role="status">{words.previewUnsaved}</p>
      : error ? <p role="alert">{failureText}</p>
      : current ? <TrainerLearningPlanPreviewSummary preview={current.preview} subjects={current.subjects} language={language} />
      : <><p role="status"><LoaderCircle size={17} className="inline animate-spin" aria-hidden="true" /> {words.previewLoading}</p><p className="ls-note tr-late">{words.takesLong}</p></>}
  </section>
}
